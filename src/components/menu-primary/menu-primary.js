// <chint-menu-primary> · Figma: menu/primary (804:1284). Ver README.md.
// Ítem del menú principal. Device Desktop (barra del navbar) o Mobile (drawer de Mobile y Tablet).
// <a> si tiene href; <button> si abre un submenú (src/base/action-element.js).
// States: Hover y Pressed son :hover y :active; Focus es :focus-visible; Open y Current page son props.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import { actionElement, syncActionAttributes, actionAttributes } from '../../base/action-element.js';
import css from './menu-primary.css?inline';

const DEVICES = ['desktop', 'mobile'];

export class ChintMenuPrimary extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['device', 'tone', 'submenu', 'open', 'current', 'aria-controls', ...actionAttributes];

  render() {
    this._label = document.createElement('span');
    this._label.className = 'label';
    this._label.append(document.createElement('slot'));
    this._chevron = document.createElement('span');
    this._chevron.className = 'chevron';
  }

  update() {
    const device = this.enumAttr('device', DEVICES, 'desktop');
    const el = (this._el = actionElement(this, this._el, [this._label, this._chevron]));
    syncActionAttributes(this, el);
    el.dataset.device = device;
    // Tone On dark (prueba 2026-12-29): ítems sobre la portada, dentro de la barra translúcida del navbar.
    el.dataset.tone = this.enumAttr('tone', ['default', 'on-dark'], 'default');
    el.toggleAttribute('data-submenu', this.hasAttribute('submenu'));

    const open = this.hasAttribute('open');
    const current = this.hasAttribute('current');
    el.toggleAttribute('data-open', open);
    // Texto: role/body en Desktop (también en Open: cambiar el peso hace saltar el layout); role/body-xl-strong en Mobile.
    this._label.className = `label ${device === 'mobile' ? 'role-body-xl-strong' : 'role-body-lg'}`;

    // Submenu: chevron abajo en Desktop, a la derecha en Mobile.
    const submenu = this.hasAttribute('submenu');
    const name = device === 'mobile' ? 'chevron-right' : 'chevron-down';
    this._chevron.hidden = !submenu;
    if (submenu && this._chevron.dataset.name !== name) {
      this._chevron.replaceChildren(...[icon(name)].filter(Boolean));
      this._chevron.firstElementChild?.setAttribute('class', 'icon icon-sm');
      this._chevron.dataset.name = name;
    }

    // Open: el botón controla un submenú (aria-expanded). Current page: aria-current.
    const controls = this.getAttribute('aria-controls');
    if (el.localName === 'button' && (submenu || controls)) el.setAttribute('aria-expanded', String(open));
    else el.removeAttribute('aria-expanded');
    if ('ariaControlsElements' in el) {
      const target = controls && el.localName === 'button' ? this.getRootNode().getElementById?.(controls) : null;
      el.ariaControlsElements = target ? [target] : null;
    }
    if (current) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  }
}

ChintMenuPrimary.define('chint-menu-primary');
