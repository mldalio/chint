// <chint-filter-panel-header> · Figma: filter/panel-header (1174:3471). Ver README.md.
// Encabezado del panel de filtros: título (slot por defecto) y la acción «Limpiar filtros»
// (slot clear-label), que es un <button> con aspecto de link. Al activarla emite chint:clear;
// <chint-filter-panel> lo escucha y destilda sus opciones.
import { ChintElement } from '../../base/chint-element.js';
import css from './filter-panel-header.css?inline';

export class ChintFilterPanelHeader extends ChintElement {
  static styles = css;
  static observedAttributes = ['show-clear'];

  render() {
    const title = document.createElement('span');
    title.className = 'title role-body-xl-strong';
    title.setAttribute('part', 'title');
    title.append(document.createElement('slot'));

    const clear = (this._clear = document.createElement('button'));
    clear.type = 'button';
    clear.className = 'clear role-body-sm';
    clear.setAttribute('part', 'clear');
    const label = document.createElement('slot');
    label.name = 'clear-label';
    clear.append(label);
    clear.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('chint:clear', { bubbles: true, composed: true }));
    });

    this.shadowRoot.append(title, clear);
  }

  update() {
    this._clear.hidden = !this.hasAttribute('show-clear');
  }
}

ChintFilterPanelHeader.define('chint-filter-panel-header');
