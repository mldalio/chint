// <chint-button-icon> · Figma: button/icon (841:333). Ver README.md.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import { actionElement, syncActionAttributes, actionAttributes } from '../../base/action-element.js';
import css from './button-icon.css?inline';

const TYPES = ['primary', 'secondary', 'tertiary'];
const SIZES = ['sm', 'md', 'lg'];
// Ícono: 16 (icon/sm) en sm; 24 (icon/lg) en md y lg.
const ICON_SIZE = { sm: 'icon-sm', md: 'icon-lg', lg: 'icon-lg' };

export class ChintButtonIcon extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['type', 'tone', 'round', 'size', 'icon', 'open', 'aria-controls', ...actionAttributes];

  render() {
    this._icon = document.createElement('span');
    this._icon.className = 'icon-wrap';
  }

  update() {
    const type = this.enumAttr('type', TYPES, 'primary');
    const size = this.enumAttr('size', SIZES, 'sm');
    const el = (this._el = actionElement(this, this._el, [this._icon]));
    syncActionAttributes(this, el);
    el.dataset.type = type;
    el.dataset.size = size;
    // Tone On dark (prueba 2026-12-29): solo Tertiary, sobre la portada (navbar overlay).
    el.dataset.tone = this.enumAttr('tone', ['default', 'on-dark'], 'default');
    // Round (prueba 2026-12-29): círculo (radius/full) en cualquier Type.
    el.toggleAttribute('data-round', this.hasAttribute('round'));

    // State «Open» de la descripción de Figma: el panel o menú que controla está desplegado.
    // Se expone como aria-expanded cuando el botón controla algo (aria-controls) o está abierto.
    const open = this.hasAttribute('open');
    const controls = this.getAttribute('aria-controls');
    if (el.localName === 'button' && (controls || open)) el.setAttribute('aria-expanded', String(open));
    else el.removeAttribute('aria-expanded');
    // aria-controls con un id no cruza el Shadow DOM: se pasa la referencia al elemento (ARIA element reflection).
    if ('ariaControlsElements' in el) {
      const target = controls && el.localName === 'button' ? this.getRootNode().getElementById?.(controls) : null;
      el.ariaControlsElements = target ? [target] : null;
    }

    const name = this.getAttribute('icon') || 'search';
    if (this._icon.dataset.name !== name) {
      this._icon.replaceChildren(...[icon(name)].filter(Boolean));
      this._icon.dataset.name = name;
    }
    this._icon.firstElementChild?.setAttribute('class', `icon ${ICON_SIZE[size]}`);

    // Un solo aviso por instancia (SD-25): update() corre en cada cambio de atributo.
    if (!this.getAttribute('aria-label') && !this._warned) {
      this._warned = true;
      console.warn('[chint] <chint-button-icon> necesita aria-label', this);
    }
  }
}

ChintButtonIcon.define('chint-button-icon');
