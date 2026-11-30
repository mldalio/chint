// <chint-filter-group-header> · Figma: filter/group-header (1174:3445). Ver README.md.
// Encabezado de un grupo de filtros: título y flecha. Es un <button> con aria-expanded;
// <chint-filter-group> lo usa como disparador de su disclosure (src/base/disclosure.js).
// State=Expanded → atributo open (chevron-up); Collapsed → sin open (chevron-down).
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './filter-group-header.css?inline';

export class ChintFilterGroupHeader extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['open'];

  render() {
    const b = (this.trigger = document.createElement('button'));
    b.type = 'button';
    b.className = 'header';
    b.setAttribute('part', 'header');
    const title = document.createElement('span');
    title.className = 'title role-body-lg-strong';
    title.append(document.createElement('slot'));
    this._up = icon('chevron-up');
    this._down = icon('chevron-down');
    for (const i of [this._up, this._down]) i.setAttribute('class', 'icon icon-sm chevron');
    b.append(title, this._up, this._down);
    this.shadowRoot.append(b);
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }

  update() {
    const open = this.open;
    this.trigger.setAttribute('aria-expanded', String(open));
    this._up.style.display = open ? '' : 'none';
    this._down.style.display = open ? 'none' : '';
  }
}

ChintFilterGroupHeader.define('chint-filter-group-header');
