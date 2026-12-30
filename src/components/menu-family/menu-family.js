// <chint-menu-family> · Figma: menu/family (682:628). Ver README.md.
// Ítem de la columna de familias del mega menú (Desktop) o de la lista de familias del drawer (Mobile).
// <a> si tiene href; <button> si no (en el drawer abre el Nivel 2). State Selected es la prop `selected`
// (la familia cuyas subfamilias se muestran); Pressed es :active.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import { actionElement, syncActionAttributes, actionAttributes } from '../../base/action-element.js';
import '../accent/accent.js';
import css from './menu-family.css?inline';

const DEVICES = ['desktop', 'mobile'];

export class ChintMenuFamily extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['device', 'selected', ...actionAttributes];

  render() {
    // accent Menu=Default: decorativo.
    this._accent = document.createElement('chint-accent');
    this._accent.className = 'accent';
    this._label = document.createElement('span');
    this._label.className = 'label';
    this._label.append(document.createElement('slot'));
    this._chevron = icon('chevron-right');
    this._chevron?.setAttribute('class', 'icon icon-sm chevron');
  }

  update() {
    const device = this.enumAttr('device', DEVICES, 'desktop');
    const el = (this._el = actionElement(this, this._el, [this._accent, this._label, this._chevron].filter(Boolean)));
    syncActionAttributes(this, el);
    // Con aria-expanded (mega menú), Enter muestra el panel de la familia en lugar de navegar: se anuncia como botón.
    if (el.localName === 'a' && this.hasAttribute('aria-expanded')) el.setAttribute('role', 'button');
    else el.removeAttribute('role');
    el.dataset.device = device;
    const selected = this.hasAttribute('selected');
    el.toggleAttribute('data-selected', selected);
    if (selected) el.setAttribute('aria-current', 'true');
    else el.removeAttribute('aria-current');
    // Texto: role/body (Default) y role/body-strong (Selected) en Desktop; role/body-strong en Mobile.
    this._label.className = `label ${device === 'mobile' || selected ? 'role-body-strong' : 'role-body'}`;
  }
}

ChintMenuFamily.define('chint-menu-family');
