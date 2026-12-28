// <chint-code-guide> · «Cómo leer el código». Sin nodo en Figma (prototipo del 2026-12-15). Ver README.md.
// Panel con el código de un producto partido en segmentos y el significado de cada uno (src/data/nomenclatura.js).
// Con card: popover a un costado de la card (Desktop) u hoja inferior (Mobile). Sin card (card = null, la ficha): modal
// centrado con velo completo. API: show(sku, anchor, card) y close().
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import { explainCode } from '../../data/nomenclatura.js';
import css from './code-guide.css?inline';

const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...kids);
  return n;
};

export class ChintCodeGuide extends ChintElement {
  static styles = `${iconStyles}\n${css}`;

  render() {
    this._panel = el('div', { class: 'panel', popover: 'manual', role: 'dialog', 'aria-labelledby': 'title' });
    this.shadowRoot.append(this._panel);
    this._mobile = matchMedia('(max-width: 767px)');
    this._onKey = (e) => { if (e.key === 'Escape' && this.isOpen) { const a = this._anchor; this.close(); a?.focus?.(); } };
    this._onDown = (e) => {
      if (!this.isOpen) return;
      const path = e.composedPath();
      const r = this._panel.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      // El clic en el velo (::backdrop) llega con el panel en el path: se decide por las coordenadas.
      if (!(path.includes(this._panel) && inside) && !path.includes(this._anchor)) {
        this.close();
        // El velo es una sombra y no frena el clic: el clic que cierra no activa lo que hay debajo (por ejemplo otra card).
        const stop = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
        addEventListener('click', stop, { capture: true, once: true });
        setTimeout(() => removeEventListener('click', stop, { capture: true }), 600);
      }
    };
    // Desktop: el panel va pegado a la card, al desplazar se cierra. Mobile: la hoja queda y el hueco sigue a la card.
    this._onScroll = () => { if (!this.isOpen) return; if (!this._card) return; if (this._mobile.matches) this._hole(); else this.close(); };
    this._onResize = () => this.close();
  }

  get isOpen() { return this._panel?.matches(':popover-open') ?? false; }

  /** Abre el panel para `sku`. `anchor` es el botón que lo abre; `card` la card a la que se acomoda. */
  show(sku, anchor, card = anchor) {
    const info = explainCode(sku);
    if (!info) return false;
    this._anchor = anchor;
    this._card = card;
    card?.setAttribute('data-code-open', '');
    const close = el('button', { class: 'close', type: 'button', 'aria-label': 'Cerrar' });
    close.append(icon('x'));
    close.addEventListener('click', () => { const a = this._anchor; this.close(); a?.focus?.(); });
    const code = el('div', { class: 'code role-body-lg-strong', 'aria-hidden': 'true' },
      ...info.segs.map((s, i) => el('span', { class: 'part', 'data-i': i }, s[0])));
    const list = el('ul', { class: 'list' },
      ...info.segs.map((s, i) => el('li', { class: 'row', 'data-i': i },
        // La parte del código a la izquierda, en pastilla (como tag/feature); nombre y explicación a la derecha.
        el('span', { class: 'seg role-label', 'data-i': i }, s[0]),
        el('div', {}, el('b', { class: 'label role-label-strong' }, s[1]), el('span', { class: 'meaning role-body-sm' }, s[2])))));
    const body = el('div', {}, code, list);
    // Siempre hay un segmento elegido: el primero al abrir; después, el último que se tocó o sobre el que se pasó el mouse.
    const mark = (i) => body.querySelectorAll('[data-i]').forEach((n) => n.toggleAttribute('data-on', n.dataset.i === String(i)));
    mark(0);
    body.addEventListener('pointerover', (e) => { const n = e.target.closest('[data-i]'); if (n) mark(n.dataset.i); });
    body.addEventListener('click', (e) => { const n = e.target.closest('[data-i]'); if (n) mark(n.dataset.i); });
    this._panel.replaceChildren(
      el('div', { class: 'head' }, el('h3', { class: 'title role-body-sm-strong', id: 'title' }, 'Cómo leer este SKU'), close),
      body,
      el('p', { class: 'note role-label' }, info.sum));
    if (!this.isOpen) this._panel.showPopover();
    this._place();
    if (card) this._hole();
    document.addEventListener('pointerdown', this._onDown, true);
    document.addEventListener('keydown', this._onKey);
    addEventListener('scroll', this._onScroll, { passive: true, capture: true });
    addEventListener('resize', this._onResize);
    // El foco entra al panel en todos los tamaños (AP-09), sin desplazar la página (en Desktop, desplazar lo cierra).
    close.focus({ preventScroll: true });
    return true;
  }

  close() {
    if (this.isOpen) this._panel.hidePopover();
    this._card?.removeAttribute('data-code-open');
    this._panel.removeAttribute('data-hole');
    document.removeEventListener('pointerdown', this._onDown, true);
    document.removeEventListener('keydown', this._onKey);
    removeEventListener('scroll', this._onScroll, { capture: true });
    removeEventListener('resize', this._onResize);
    this._anchor = this._card = null;
  }

  disconnectedCallback() { super.disconnectedCallback(); this.close(); }

  /** Recorte del velo con la forma de la card (coordenadas de pantalla y su radio). No sube por encima del navbar fijo. */
  _hole() {
    const c = this._card?.getBoundingClientRect();
    if (!c) return;
    const cs = getComputedStyle(this._panel);
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const navbar = parseFloat(cs.getPropertyValue('--chint-layout-navbar-height')) * rem || 0;
    const top = Math.max(c.top, navbar);
    const set = (k, v) => this._panel.style.setProperty(`--hole-${k}`, v);
    set('left', `${c.left}px`);
    set('top', `${top}px`);
    set('width', `${c.width}px`);
    set('height', `${Math.max(0, c.bottom - top)}px`);
    set('radius', getComputedStyle(this._card).borderRadius);
    this._panel.setAttribute('data-hole', '');
  }


  _place() {
    const p = this._panel;
    if (!this._card) {
      // Modal de la ficha: centrado en la pantalla (en Mobile, la hoja inferior del CSS).
      if (!this._mobile.matches) {
        p.style.left = `${Math.max(0, (innerWidth - p.offsetWidth) / 2)}px`;
        p.style.top = `${Math.max(0, (innerHeight - p.offsetHeight) / 2)}px`;
      }
      return;
    }
    const c = this._card.getBoundingClientRect();
    if (this._mobile.matches) {
      // Hoja inferior: se sube la página para que la card quede justo arriba, a la vista.
      const delta = c.bottom - (innerHeight - p.offsetHeight - 12);
      if (delta > 0) scrollBy(0, delta);
      return;
    }
    // A un costado de la card (sin taparla): a la derecha si entra, si no a la izquierda; si no, debajo o arriba.
    const w = p.offsetWidth, h = p.offsetHeight, gap = 16, m = 8;
    let left, top = Math.min(Math.max(m, c.top), innerHeight - h - m);
    if (c.right + gap + w <= innerWidth - m) left = c.right + gap;
    else if (c.left - gap - w >= m) left = c.left - gap - w;
    else {
      left = Math.min(Math.max(m, c.left + c.width / 2 - w / 2), innerWidth - w - m);
      top = c.bottom + gap + h <= innerHeight ? c.bottom + gap : Math.max(m, c.top - gap - h);
    }
    p.style.left = `${left}px`;
    p.style.top = `${top}px`;
  }
}

ChintCodeGuide.define('chint-code-guide');
