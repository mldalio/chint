// <chint-control-view-switcher> · Figma: control/view-switcher (446:2644). Ver README.md.
// Alterna los resultados entre vista lista y grilla. Dos <chint-button-icon> sm: el de la vista activa
// en Type=Primary y el otro en Tertiary, como en Figma. Cada botón lleva aria-pressed.
// Active view → active-view (list · grid). Al cambiar emite change con detail.view.
import { ChintElement } from '../../base/chint-element.js';
import '../button-icon/button-icon.js';
import css from './control-view-switcher.css?inline';

const VIEWS = ['list', 'grid'];
// Íconos de Figma: icon/view-list (Lucide list) e icon/view-grid (layout-grid).
// Nombres accesibles: «Lista» y «Grilla», de los valores de Active view y la descripción de los íconos.
const BUTTONS = { list: { icon: 'list', label: 'Lista' }, grid: { icon: 'layout-grid', label: 'Grilla' } };

export class ChintControlViewSwitcher extends ChintElement {
  static styles = css;
  static observedAttributes = ['active-view', 'size'];

  render() {
    this._group = document.createElement('div');
    this._group.className = 'group';
    this._group.setAttribute('role', 'group');
    this._group.setAttribute('aria-label', 'Vista'); // de la prop Active view
    this._group.setAttribute('part', 'group');
    this._buttons = {};
    for (const view of VIEWS) {
      const b = document.createElement('chint-button-icon');
      b.setAttribute('icon', BUTTONS[view].icon);
      b.setAttribute('aria-label', BUTTONS[view].label);
      b.addEventListener('click', () => this.select(view));
      this._buttons[view] = b;
      this._group.append(b);
    }
    this.shadowRoot.append(this._group);
    // 2026-12-23: a la altura del buscador de results/toolbar: md (48) por debajo de 1024 y lg (56) desde 1024.
    // Figma (y main): sm (32).
    this._mq = matchMedia('(min-width: 64em)');
    // size="md" (exploración 2026-12-29): 48 en todos los anchos, junto a un orden sin caja.
    const size = (this._size = () => { for (const b of Object.values(this._buttons)) b.setAttribute('size', this._mq.matches && this.getAttribute('size') !== 'md' ? 'lg' : 'md'); });
    this.listenWhileConnected(this._mq, 'change', size);
    size();
  }

  get activeView() { return this.enumAttr('active-view', VIEWS, 'list'); }
  set activeView(v) { this.setAttribute('active-view', v); }

  select(view) {
    if (view === this.activeView) return;
    this.activeView = view;
    this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { view } }));
  }

  update() {
    this._size();
    const active = this.activeView;
    for (const view of VIEWS) {
      const b = this._buttons[view];
      b.setAttribute('type', view === active ? 'primary' : 'tertiary');
      b.shadowRoot.querySelector('[part="button"]')?.setAttribute('aria-pressed', String(view === active));
    }
  }
}

ChintControlViewSwitcher.define('chint-control-view-switcher');
