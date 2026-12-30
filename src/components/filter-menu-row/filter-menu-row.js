// <chint-filter-menu-row> · Figma: filter/menu-row (1578:5059). Ver README.md.
// Fila de la pantalla Lista de <chint-filter-drawer> en Tablet y Mobile (como Macroled): nombre del nivel o del filtro
// (Label), lo elegido (Value, slot value) y chevron-right. Es un <button>: al tocarla, la página abre la pantalla
// Detalle con sus opciones. title-icon y title-icon-type (line · glass; exploración 2026-12-29): ícono decorativo
// delante del nombre, el mismo que en filter/group. State Pressed de Figma es :active.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import { updateTitleIcon } from '../../base/title-icon.js';
import css from './filter-menu-row.css?inline';

export class ChintFilterMenuRow extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['show-value', 'title-icon', 'title-icon-type'];

  render() {
    const label = document.createElement('span');
    label.className = 'label role-body-strong';
    label.append(document.createElement('slot'));
    this._value = document.createElement('span');
    this._value.className = 'value role-body';
    this._value.append(Object.assign(document.createElement('slot'), { name: 'value' }));
    const chevron = icon('chevron-right');
    chevron?.setAttribute('class', 'icon icon-sm chevron');
    this._lead = document.createElement('span');
    this._lead.className = 'lead';
    this._button = document.createElement('button');
    this._button.type = 'button';
    this._button.className = 'button';
    this._button.append(this._lead, label, this._value, ...(chevron ? [chevron] : []));
    this.shadowRoot.append(this._button);
  }

  update() {
    updateTitleIcon(this, this._lead);
    this._value.hidden = !this.hasAttribute('show-value');
  }
}

ChintFilterMenuRow.define('chint-filter-menu-row');
