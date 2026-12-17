// <chint-card-product> · Figma: card/product (1291:14651). Ver README.md.
// Card de producto: imagen, pills (hasta 4 <chint-tag-feature>), nombre/código con botón «Copiar código», descripción y
// acciones «Descargas» (button Secondary, opcional) y «Ver producto» (button Primary, link a la ficha).
// Layout (desktop · mobile-1-column · mobile-2-columns) es una prop de Figma, no un breakpoint: lo elige el listado.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../button/button.js';
import css from './card-product.css?inline';

const LAYOUTS = ['desktop', 'mobile-1-column', 'mobile-2-columns'];
// EXPLORACIÓN (rama explore/card-product-codigo, sin nodo en Figma): cómo se presenta «Cómo leer el código».
//   icon: ícono ⓘ junto a copiar (lo actual) · explicable: el código subrayado punteado abre la guía; al pasar el mouse,
//   cursor de ayuda y separadores entre las partes (data-segments)
//   link: link con texto debajo del código · segmented: el código partido en sus partes (data-segments)
//   icons: dos íconos con peso distinto: copiar gris (conocido) y «?» azul en un círculo (nuevo), con burbuja al pasar el mouse
const GUIDE_STYLES = ['icon', 'explicable', 'link', 'segmented', 'icons'];

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...children);
  return n;
};
const slot = (name, fallback) => {
  const s = el('slot', name ? { name } : {});
  if (fallback) s.textContent = fallback;
  return s;
};

export class ChintCardProduct extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['href', 'layout', 'show-downloads', 'show-copy-code', 'show-code-info', 'guide-style', 'data-segments'];

  render() {
    const media = el('div', { class: 'media', part: 'media' });
    this._imageSlot = slot('image');
    this._placeholder = icon('placeholder-image');
    this._placeholder.setAttribute('class', 'icon placeholder');
    media.append(this._imageSlot, this._placeholder);

    this._pillsSlot = slot('pills');
    const pills = (this._pills = el('div', { class: 'pills' }, this._pillsSlot));

    // Nombre (Código): el texto del HTML. El botón copia ese texto (descripción de icon/copy en Figma).
    this._nameSlot = slot();
    // El botón va dentro del bloque del nombre, en línea: queda pegado a la última palabra (Figma: Nombre HUG).
    const name = (this._name = el('div', { class: 'name' }, this._nameSlot));
    this._copy = el('button', { type: 'button', class: 'copy', 'aria-label': 'Copiar código' });
    const copyIcon = icon('copy');
    copyIcon.classList.add('icon-sm');
    const checkIcon = icon('check');
    checkIcon.classList.add('icon-sm', 'done');
    this._copy.append(copyIcon, checkIcon);
    this._copy.addEventListener('click', () => this._copyCode());
    // «Cómo leer el código» (opcional): la página lo muestra solo si el código tiene definición (src/data/nomenclatura.js).
    this._codeInfo = el('button', { type: 'button', class: 'copy code-info', 'aria-label': 'Cómo leer el código', 'aria-haspopup': 'dialog' });
    this._codeInfo.append(icon('info'));
    this._codeInfo.firstChild.classList.add('icon-sm');
    this._codeInfo.addEventListener('click', (e) => this._openGuide(e, this._codeInfo));
    // EXPLORACIÓN «icons»: «?» en azul de marca sobre un círculo; se distingue de copiar por color, forma e ícono.
    this._codeHelp = el('button', { type: 'button', class: 'code-help', 'aria-label': 'Cómo leer el código', 'aria-haspopup': 'dialog', 'data-tip': 'Qué significa' });
    const helpIcon = icon('question-mark');
    helpIcon.classList.add('icon-sm');
    this._codeHelp.append(helpIcon);
    this._codeHelp.addEventListener('click', (e) => this._openGuide(e, this._codeHelp));
    // EXPLORACIÓN: el texto del código puede ir suelto (span) o como disparador de la guía (button).
    this._codeText = el('span', { class: 'code-text' });
    // span con rol de botón (no <button>): así fluye como texto y «Copiar» queda pegado a la última palabra.
    this._codeTrigger = el('span', { role: 'button', tabindex: '0', class: 'code-trigger', 'aria-haspopup': 'dialog' });
    this._codeTrigger.addEventListener('click', (e) => {
      const seg = e.target.closest('[data-i]');
      this._openGuide(e, this._codeTrigger, seg ? Number(seg.dataset.i) : undefined);
    });
    this._codeTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this._openGuide(e, this._codeTrigger); }
    });
    this._segments = el('span', { class: 'segments', 'aria-hidden': 'true' });
    this._codeText.append(this._nameSlot);
    // Los íconos van juntos en un grupo que no se parte: si no entran en el renglón, bajan los dos.
    const tools = el('span', { class: 'tools' }, this._copy, this._codeInfo, this._codeHelp);
    // Burbuja del ícono (exploración «icons»): se abre hacia el lado de la card donde hay lugar.
    tools.addEventListener('pointerover', (e) => {
      const b = e.target.closest('[data-tip]');
      if (!b) return;
      const r = b.getBoundingClientRect();
      const c = this.getBoundingClientRect();
      b.dataset.tipSide = r.left + r.width / 2 > c.left + c.width / 2 ? 'end' : 'start';
    });
    name.append(this._codeText, this._codeTrigger, tools);
    this._codeLink = el('button', { type: 'button', class: 'code-link role-label-lg', 'aria-haspopup': 'dialog' }, '¿Qué significa este código?');
    this._codeLink.addEventListener('click', (e) => this._openGuide(e, this._codeLink));
    const code = el('div', { class: 'code' }, name, this._codeLink);

    this._descSlot = slot('description');
    const desc = (this._desc = el('div', { class: 'description' }, this._descSlot));
    const texts = el('div', { class: 'texts' }, code, desc);
    const info = el('div', { class: 'info' }, pills, texts);
    const content = el('div', { class: 'content' }, media, info);

    this._downloads = el('chint-button', { type: 'secondary', class: 'downloads' }, slot('downloads-label', 'Descargas'));
    this._downloads.addEventListener('click', () => {
      // La página escucha este evento y abre <chint-modal-product-downloads> con los datos del producto (getProductDownloads).
      this.dispatchEvent(new CustomEvent('chint:downloads', { bubbles: true, composed: true }));
    });
    this._view = el('chint-button', { type: 'primary', class: 'view' }, slot('action-label', 'Ver producto'));
    const actions = el('div', { class: 'actions' }, this._downloads, this._view);

    // Aviso «Copiado» para lectores de pantalla: región siempre presente y vacía (DESIGN.md §9).
    this._status = el('span', { class: 'visually-hidden', role: 'status' });

    this.shadowRoot.append(content, actions, this._status);
    for (const s of [this._imageSlot, this._pillsSlot, this._descSlot, this._nameSlot]) s.addEventListener('slotchange', () => this.update());
  }

  update() {
    const layout = this.enumAttr('layout', LAYOUTS, 'desktop');
    // Botones: sm (40) en Desktop y Mobile · 2 columns; md (48) en Mobile · 1 column (Figma).
    const size = layout === 'mobile-1-column' ? 'md' : 'sm';
    // Textos: role/body-lg-strong + role/label-lg; Mobile · 2 columns baja a role/body-strong + role/label (Figma).
    const twoColumns = layout === 'mobile-2-columns';
    this._name.className = `name ${twoColumns ? 'role-body-strong' : 'role-body-lg-strong'}`;
    this._desc.className = `description ${twoColumns ? 'role-label' : 'role-label-lg'}`;
    this._downloads.setAttribute('size', size);
    this._view.setAttribute('size', size);
    const href = this.getAttribute('href');
    if (href) this._view.setAttribute('href', href);
    else this._view.removeAttribute('href');
    this._downloads.hidden = !this.hasAttribute('show-downloads');
    this._copy.hidden = !this.hasAttribute('show-copy-code');
    this._updateGuide();

    const has = (s) => s.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || n.textContent.trim());
    this._placeholder.style.display = has(this._imageSlot) ? 'none' : '';
    this._pills.hidden = !has(this._pillsSlot);
    this._desc.hidden = !has(this._descSlot);
  }

  // EXPLORACIÓN: arma la presentación de «Cómo leer el código» según guide-style.
  _updateGuide() {
    const guide = this.hasAttribute('show-code-info');
    const style = guide ? this.enumAttr('guide-style', GUIDE_STYLES, 'icon') : 'icon';
    this.dataset.guide = guide ? style : '';
    this._codeInfo.hidden = !guide || style !== 'icon';
    this._codeLink.hidden = !guide || style !== 'link';
    this._codeHelp.hidden = !guide || style !== 'icons';
    // Burbuja con el nombre de la acción al pasar el mouse (solo en la exploración «icons»).
    if (style === 'icons') this._copy.setAttribute('data-tip', 'Copiar código');
    else this._copy.removeAttribute('data-tip');
    const trigger = guide && (style === 'explicable' || style === 'segmented');
    this._codeTrigger.hidden = !trigger;
    this._codeText.hidden = trigger;
    let segs = [];
    try { segs = JSON.parse(this.dataset.segments || '[]'); } catch { /* sin segmentos */ }
    const text = this._nameSlot.assignedNodes({ flatten: true }).map((n) => n.textContent).join('').trim();
    // Mover el slot dispara slotchange: solo se rearma si cambió algo (evita un bucle).
    const key = `${trigger}|${style}|${text}|${this.dataset.segments || ''}`;
    if (key === this._guideKey) return;
    this._guideKey = key;
    if (trigger) {
      this._codeTrigger.setAttribute('aria-label', `Cómo leer el código ${text}`);
      if (segs.length) {
        // Cada parte del código en su caja; lo que hay entre partes (espacios, guiones) queda como texto.
        let rest = text;
        const kids = [];
        segs.forEach(([part, label], i) => {
          const at = rest.indexOf(part);
          if (at < 0) return;
          // Lo que hay entre partes va en .sep: en explicable dibuja el separador al pasar el mouse sin mover el texto.
          if (at > 0) kids.push(i ? el('span', { class: 'sep' }, rest.slice(0, at)) : rest.slice(0, at));
          kids.push(el('span', { class: 'seg', 'data-i': i, 'data-label': label }, part));
          rest = rest.slice(at + part.length);
        });
        if (rest) kids.push(rest);
        this._segments.replaceChildren(...kids);
        this._codeTrigger.replaceChildren(this._segments, el('span', { class: 'visually-hidden' }, this._nameSlot));
      } else {
        this._codeTrigger.replaceChildren(this._nameSlot);
      }
    } else if (this._nameSlot.parentNode !== this._codeText) {
      this._codeText.append(this._nameSlot);
    }
  }

  _openGuide(e, button, segment) {
    e.stopPropagation();
    this.dispatchEvent(new CustomEvent('chint:code-info', { bubbles: true, composed: true, detail: { button, segment } }));
  }

  async _copyCode() {
    const text = this._nameSlot.assignedNodes({ flatten: true }).map((n) => n.textContent).join('').trim();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    this._copy.classList.add('copied');
    this._status.textContent = 'Copiado';
    clearTimeout(this._copiedTimer);
    this._copiedTimer = setTimeout(() => {
      this._copy.classList.remove('copied');
      this._status.textContent = '';
    }, 2000);
  }
}

ChintCardProduct.define('chint-card-product');
