// <chint-tab-choice> · Figma: tab/choice (1639:5132). Ver README.md.
// Pestaña con aspecto de botón: ícono de Lucide y nombre. El host es la pestaña (rol tab por ElementInternals);
// va dentro de <chint-tab-list>, que maneja la selección, el foco itinerante y las flechas.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './tab-choice.css?inline';

const LAYOUTS = ['horizontal', 'vertical'];

export class ChintTabChoice extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['active', 'icon', 'layout', 'disabled'];

  constructor() {
    super();
    this.internals = this.attachInternals();
    this.internals.role = 'tab';
  }

  render() {
    this._box = document.createElement('span');
    this._box.className = 'box';
    this._box.setAttribute('part', 'box');
    this._icon = document.createElement('span');
    this._icon.className = 'icon-wrap';
    const label = document.createElement('span');
    label.className = 'label role-body-strong';
    label.append(document.createElement('slot'));
    this._box.append(this._icon, label);
    this.shadowRoot.append(this._box);
  }

  get active() { return this.hasAttribute('active'); }
  set active(v) { this.toggleAttribute('active', Boolean(v)); }

  update() {
    this.dataset.chintLayout = this.enumAttr('layout', LAYOUTS, 'horizontal');
    const name = this.getAttribute('icon');
    if (name !== this._iconName) {
      this._iconName = name;
      const svg = name ? icon(name) : null;
      svg?.classList.add('icon-md');
      this._icon.replaceChildren(...(svg ? [svg] : []));
      this._icon.hidden = !svg;
    }
    this.internals.ariaSelected = String(this.active);
    this.internals.ariaDisabled = String(this.hasAttribute('disabled'));
    this.closest('chint-tab-list')?.syncTabIndex?.();
  }
}

ChintTabChoice.define('chint-tab-choice');
