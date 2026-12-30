// <chint-filter-group-header> · Figma: filter/group-header (1174:3445). Ver README.md.
// Encabezado de un grupo de filtros: título y flecha. Es un <button> con aria-expanded;
// <chint-filter-group> lo usa como disparador de su disclosure (src/base/disclosure.js).
// icon="plus" (exploración 2026-12-29): + cerrado y − abierto en lugar de la flecha, como faq/item.
// title-icon y title-icon-type (line · glass; exploración 2026-12-29): ícono decorativo delante del título.
// State=Expanded → atributo open (chevron-up); Collapsed → sin open (chevron-down).
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import { updateTitleIcon } from '../../base/title-icon.js';
import css from './filter-group-header.css?inline';

export class ChintFilterGroupHeader extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['open', 'icon', 'title-icon', 'title-icon-type'];

  render() {
    const b = (this.trigger = document.createElement('button'));
    b.type = 'button';
    b.className = 'header';
    b.setAttribute('part', 'header');
    const title = document.createElement('span');
    title.className = 'title role-body-lg-strong';
    title.append(document.createElement('slot'));
    this._state = document.createElement('span');
    this._state.className = 'state';
    this._lead = document.createElement('span');
    this._lead.className = 'lead';
    b.append(this._lead, title, this._state);
    this.shadowRoot.append(b);
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }

  update() {
    const open = this.open;
    this.trigger.setAttribute('aria-expanded', String(open));
    updateTitleIcon(this, this._lead);
    const plus = this.getAttribute('icon') === 'plus';
    const i = icon(plus ? (open ? 'minus' : 'plus') : (open ? 'chevron-up' : 'chevron-down'));
    i.setAttribute('class', `icon ${plus ? 'icon-md' : 'icon-sm'} chevron`);
    this._state.replaceChildren(i);
  }
}

ChintFilterGroupHeader.define('chint-filter-group-header');
