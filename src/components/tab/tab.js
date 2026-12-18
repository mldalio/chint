// <chint-tab> · Figma: tab (520:124). Ver README.md.
// El host es la pestaña (rol tab por ElementInternals). Va dentro de <chint-tab-list>, que maneja
// la selección, el foco itinerante y las flechas.
import { ChintElement } from '../../base/chint-element.js';
import css from './tab.css?inline';

const SIZES = ['sm', 'md', 'lg'];
// Estilo de texto por tamaño (Default · Active), de Figma.
const ROLE = {
  sm: ['role-body-sm', 'role-body-sm-strong'],
  md: ['role-body', 'role-body-strong'],
  // lg: role/body-xl-strong (18 → 20) en Default y Active (2026-12-18, ver tab.css); la cantidad en role/body-xl.
  lg: ['role-body-xl-strong', 'role-body-xl-strong'],
};

export class ChintTab extends ChintElement {
  static styles = css;
  static observedAttributes = ['active', 'size', 'show-count', 'disabled'];

  constructor() {
    super();
    this.internals = this.attachInternals();
    this.internals.role = 'tab';
  }

  render() {
    const tab = document.createElement('span');
    tab.className = 'tab';
    tab.setAttribute('part', 'tab');
    this._label = document.createElement('span');
    this._label.append(document.createElement('slot'));
    this._count = document.createElement('span');
    const countSlot = document.createElement('slot');
    countSlot.name = 'count';
    countSlot.addEventListener('slotchange', () => this.update());
    this._count.append(countSlot);
    tab.append(this._label, this._count);
    this.shadowRoot.append(tab);
  }

  get active() { return this.hasAttribute('active'); }
  set active(v) { this.toggleAttribute('active', Boolean(v)); }

  update() {
    const size = this.enumAttr('size', SIZES, 'sm');
    this.dataset.chintSize = size;
    const active = this.active;
    this._label.className = `label ${ROLE[size][active ? 1 : 0]}`;
    this._count.className = `count ${size === 'lg' ? 'role-body-xl' : ROLE[size][0]}`;
    const hasCount = this._count.firstChild.assignedNodes({ flatten: true }).some((n) => n.textContent.trim());
    this._count.hidden = !(this.hasAttribute('show-count') && hasCount);
    this.internals.ariaSelected = String(active);
    this.internals.ariaDisabled = String(this.hasAttribute('disabled'));
    this.closest('chint-tab-list')?.syncTabIndex?.();
  }
}

ChintTab.define('chint-tab');
