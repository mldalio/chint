// <chint-chip-filter> · Figma: chip/filter (453:117). Ver README.md.
// Chip de filtro: botón que alterna «selected» (aria-pressed) y emite change.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './chip-filter.css?inline';

const SIZES = ['md', 'sm'];

export class ChintChipFilter extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['selected', 'disabled', 'size', 'show-count', 'show-close', 'aria-label'];

  render() {
    const b = (this._el = document.createElement('button'));
    b.type = 'button';
    b.className = 'chip';
    b.setAttribute('part', 'chip');
    this._label = document.createElement('span');
    this._label.append(document.createElement('slot'));
    this._count = document.createElement('span');
    this._count.className = 'count role-body';
    const countSlot = document.createElement('slot');
    countSlot.name = 'count';
    countSlot.addEventListener('slotchange', () => this.update());
    this._count.append(countSlot);
    this._close = icon('x');
    this._close.setAttribute('class', 'icon icon-sm close');
    b.append(this._label, this._count, this._close);
    this.shadowRoot.append(b);
    b.addEventListener('click', () => {
      if (this.hasAttribute('disabled')) return;
      this.toggleAttribute('selected');
      this.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  get selected() { return this.hasAttribute('selected'); }
  set selected(v) { this.toggleAttribute('selected', Boolean(v)); }

  update() {
    const b = this._el;
    const selected = this.selected;
    b.dataset.size = this.enumAttr('size', SIZES, 'md');
    b.disabled = this.hasAttribute('disabled');
    b.setAttribute('aria-pressed', String(selected));
    const label = this.getAttribute('aria-label');
    if (label) b.setAttribute('aria-label', label);
    else b.removeAttribute('aria-label');
    // Seleccionado: el texto pasa a la variante strong (así está en Figma).
    this._label.className = `label ${selected ? 'role-body-sm-strong' : 'role-body-sm'}`;
    const hasCount = this._count.firstChild.assignedNodes({ flatten: true }).some((n) => n.textContent.trim());
    this._count.hidden = !(this.hasAttribute('show-count') && hasCount);
    // El ícono de cerrar solo aparece en Selected (y si Show close está activo).
    this._close.style.display = selected && this.hasAttribute('show-close') ? '' : 'none';
  }
}

ChintChipFilter.define('chint-chip-filter');
