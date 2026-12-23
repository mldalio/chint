// <chint-pagination-item> · Figma: pagination/item (1119:3502). Ver README.md.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import { actionElement, syncActionAttributes, actionAttributes } from '../../base/action-element.js';
import css from './pagination-item.css?inline';

const TYPES = ['prev', 'next', 'page', 'ellipsis'];
// Textos por defecto de Prev/Next: los de Figma («Anterior», «Siguiente»).
const LABELS = { prev: 'Anterior', next: 'Siguiente' };

export class ChintPaginationItem extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['type', 'current', 'show-label', ...actionAttributes];

  render() {
    this._label = document.createElement('span');
    this._label.className = 'label role-body-sm-strong';
    this._slot = document.createElement('slot');
    this._label.append(this._slot);
    this._iconWrap = document.createElement('span');
    this._iconWrap.className = 'icon-wrap';
  }

  update() {
    const type = this.enumAttr('type', TYPES, 'prev');
    if (type === 'ellipsis') {
      // Separador «…»: no interactivo.
      this._el?.remove();
      this._el = null;
      if (!this._ellipsis) {
        this._ellipsis = document.createElement('span');
        this._ellipsis.className = 'item role-body-sm-strong';
        this._ellipsis.dataset.type = 'ellipsis';
        this._ellipsis.textContent = '…';
        this._ellipsis.setAttribute('aria-hidden', 'true');
      }
      this.shadowRoot.append(this._ellipsis);
      return;
    }
    this._ellipsis?.remove();

    const isArrow = type === 'prev' || type === 'next';
    const showLabel = !isArrow || this.hasAttribute('show-label');
    this._slot.textContent = LABELS[type] ?? ''; // contenido por defecto del slot
    const children = type === 'next' ? [this._label, this._iconWrap] : [this._iconWrap, this._label];
    const el = (this._el = actionElement(this, this._el, children));
    el.classList.add('item');
    el.append(...children); // reordena si cambió el tipo
    syncActionAttributes(this, el);
    el.dataset.type = type;
    this._label.hidden = !showLabel;

    if (isArrow) {
      const name = type === 'prev' ? 'chevron-left' : 'chevron-right';
      if (this._iconWrap.dataset.name !== name) {
        const svg = icon(name);
        svg.setAttribute('class', 'icon icon-sm');
        this._iconWrap.replaceChildren(svg);
        this._iconWrap.dataset.name = name;
      }
      // Sin texto visible, el nombre accesible es el texto de Figma.
      if (!showLabel && !this.getAttribute('aria-label')) el.setAttribute('aria-label', LABELS[type]);
    } else {
      this._iconWrap.replaceChildren();
      delete this._iconWrap.dataset.name;
    }

    const current = type === 'page' && this.hasAttribute('current');
    if (current) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  }
}

ChintPaginationItem.define('chint-pagination-item');
