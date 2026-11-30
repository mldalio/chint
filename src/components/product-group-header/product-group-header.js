// <chint-product-group-header> · Figma: product/group-header (1328:4658). Ver README.md.
// Encabezado de grupo colapsable (acordeón) de la ficha: accesorios y productos compatibles.
// Es un <button> con aria-expanded: título, cantidad (pastilla) y chevron. State=Open → atributo open.
// Lo usa como disparador el grupo de productos (src/base/disclosure.js); suelto, emite toggle (detail.open).
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './product-group-header.css?inline';

export class ChintProductGroupHeader extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['open', 'show-count'];

  render() {
    const b = (this.trigger = document.createElement('button'));
    b.type = 'button';
    b.className = 'header';
    b.setAttribute('part', 'header');
    const title = document.createElement('span');
    title.className = 'title role-body-lg-strong';
    title.append(document.createElement('slot'));
    const meta = document.createElement('span');
    meta.className = 'meta';
    const count = (this._count = document.createElement('span'));
    count.className = 'count role-label-strong';
    const countSlot = (this._countSlot = document.createElement('slot'));
    countSlot.name = 'count';
    countSlot.addEventListener('slotchange', () => this.update());
    count.append(countSlot);
    this._up = icon('chevron-up');
    this._down = icon('chevron-down');
    for (const i of [this._up, this._down]) i.setAttribute('class', 'icon icon-md chevron');
    meta.append(count, this._up, this._down);
    b.append(title, meta);
    b.addEventListener('click', () => {
      if (this._controlled) return;
      this.open = !this.open;
      this.dispatchEvent(new CustomEvent('toggle', { bubbles: true, detail: { open: this.open } }));
    });
    this.shadowRoot.append(b);
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }

  update() {
    const open = this.open;
    this.trigger.setAttribute('aria-expanded', String(open));
    this._up.style.display = open ? '' : 'none';
    this._down.style.display = open ? 'none' : '';
    const hasCount = this._countSlot.assignedNodes({ flatten: true }).some((n) => n.textContent.trim());
    this._count.hidden = !(this.hasAttribute('show-count') && hasCount);
  }
}

ChintProductGroupHeader.define('chint-product-group-header');
