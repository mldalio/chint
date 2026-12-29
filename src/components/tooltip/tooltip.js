// <chint-tooltip> · Figma: tooltip (520:119) con el disparador icon/info (953:540). Ver README.md.
// Desktop (mouse): se abre con hover o foco sobre el ícono, arriba (Position=Top).
// Mobile/tablet (táctil): se abre y cierra con un toque, abajo (Position=Bottom); se cierra al tocar fuera.
// Esc lo cierra. La burbuja va en el top layer (popover) para que ningún contenedor la recorte.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './tooltip.css?inline';

const POSITIONS = ['auto', 'top', 'bottom'];
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

export class ChintTooltip extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['position', 'aria-label'];

  render() {
    const trigger = (this._trigger = document.createElement('button'));
    trigger.type = 'button';
    trigger.className = 'trigger';
    trigger.setAttribute('part', 'trigger');
    trigger.setAttribute('aria-describedby', 'bubble');
    trigger.setAttribute('aria-expanded', 'false');
    const mark = icon('info');
    mark.setAttribute('class', 'icon icon-sm default');
    const markOpen = icon('info-filled');
    markOpen.setAttribute('class', 'icon icon-sm active');
    trigger.append(mark, markOpen);

    const bubble = (this._bubble = document.createElement('div'));
    bubble.id = 'bubble';
    bubble.className = 'bubble';
    bubble.setAttribute('role', 'tooltip');
    bubble.setAttribute('popover', 'manual');
    bubble.setAttribute('part', 'bubble');
    const title = document.createElement('span');
    title.className = 'title role-label-strong';
    const titleSlot = document.createElement('slot');
    titleSlot.name = 'title';
    title.append(titleSlot);
    this._titleSlot = titleSlot;
    const text = document.createElement('span');
    text.className = 'text role-body-sm';
    text.append(document.createElement('slot'));
    this._caret = document.createElement('span');
    this._caret.className = 'caret';
    bubble.append(title, text, this._caret);
    this.shadowRoot.append(trigger, bubble);

    // Mouse: hover y foco. Táctil: toque.
    trigger.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.show(); });
    this.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse' || this._pinned) return;
      // La palabra de la fila (spec-row) también abre el tooltip: no cerrar al pasar del ícono al texto.
      const row = this.closest('chint-product-spec-row');
      const next = e.relatedTarget;
      if (row && next instanceof Node && row.contains(next)) return;
      this.hide();
    });
    trigger.addEventListener('focus', () => { if (document.documentElement.style.getPropertyValue('--chint-focus-ring') !== '0') this.show(); });
    trigger.addEventListener('blur', () => { if (!this._pinned) this.hide(); });
    trigger.addEventListener('click', () => {
      if (this._open && this._pinned) { this.hide(); return; }
      this._pinned = true;
      this.show();
    });
    this._onOutside = (e) => { if (!e.composedPath().includes(this)) this.hide(); };
    this._onKey = (e) => { if (e.key === 'Escape') this.hide(); };
    this._onMove = () => this._place();
    titleSlot.addEventListener('slotchange', () => this.update());
  }

  update() {
    // Nombre del botón: aria-label del host o, si no hay, el título del tooltip.
    const label = this.getAttribute('aria-label') || this._titleSlot.assignedNodes({ flatten: true }).map((n) => n.textContent).join('').trim();
    if (label) this._trigger.setAttribute('aria-label', label);
  }

  get placement() {
    const p = this.enumAttr('position', POSITIONS, 'auto');
    return p === 'auto' ? (finePointer.matches ? 'top' : 'bottom') : p;
  }

  show() {
    if (this._open) return;
    this._open = true;
    this.toggleAttribute('open', true);
    this.closest('chint-product-spec-row')?.toggleAttribute('tip-open', true);
    this._bubble.showPopover();
    this._trigger.setAttribute('aria-expanded', 'true');
    this._place();
    document.addEventListener('pointerdown', this._onOutside, true);
    document.addEventListener('keydown', this._onKey);
    addEventListener('scroll', this._onMove, true);
    addEventListener('resize', this._onMove);
  }

  hide() {
    if (!this._open) return;
    this._open = false;
    this._pinned = false;
    this.toggleAttribute('open', false);
    this.closest('chint-product-spec-row')?.toggleAttribute('tip-open', false);
    this._bubble.hidePopover();
    this._trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', this._onOutside, true);
    document.removeEventListener('keydown', this._onKey);
    removeEventListener('scroll', this._onMove, true);
    removeEventListener('resize', this._onMove);
  }

  disconnectedCallback() { super.disconnectedCallback(); this.hide(); }

  // Ubica la burbuja: la punta de la flecha apunta al centro del ícono; la burbuja no sale de la ventana.
  _place() {
    const b = this._bubble;
    const placement = this.placement;
    b.dataset.placement = placement;
    const t = this._trigger.getBoundingClientRect();
    const cs = getComputedStyle(b);
    // Los tokens llegan en rem: se pasan a px con el tamaño de fuente raíz.
    const rootFs = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const px = (name) => { const v = cs.getPropertyValue(name).trim(); return (parseFloat(v) || 0) * (v.endsWith('rem') ? rootFs : 1); };
    const gap = px('--_gap');
    const caretInset = px('--_caret-inset');
    const edge = px('--_edge');
    const caretW = this._caret.getBoundingClientRect().width;
    const caretH = this._caret.getBoundingClientRect().height;
    const w = b.offsetWidth;
    const h = b.offsetHeight;
    const cx = t.left + t.width / 2;
    let left = cx - caretInset - caretW / 2;
    left = Math.max(edge, Math.min(left, innerWidth - w - edge));
    const top = placement === 'top' ? t.top - gap - caretH - h : t.bottom + gap + caretH;
    b.style.left = `${left}px`;
    b.style.top = `${top}px`;
    this._caret.style.left = `${cx - left - caretW / 2}px`;
  }
}

ChintTooltip.define('chint-tooltip');
