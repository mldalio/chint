// <chint-filter-panel> · Figma: filter/panel (1294:12682). Ver README.md.
// Panel de filtros completo: <chint-filter-panel-header> (show-header), divisor y el slot groups
// con <chint-filter-group>. En Desktop va en la columna lateral; en Tablet y Mobile, dentro de
// <chint-filter-drawer> (sin encabezado).
// «Limpiar filtros» destilda todas las opciones del panel y emite chint:clear.
import { ChintElement } from '../../base/chint-element.js';
import '../filter-panel-header/filter-panel-header.js';
import css from './filter-panel.css?inline';

const forward = (name, slotName = name) => {
  const s = document.createElement('slot');
  s.name = name;
  s.slot = slotName;
  return s;
};

export class ChintFilterPanel extends ChintElement {
  static styles = css;
  static observedAttributes = ['show-header', 'show-clear'];

  render() {
    const header = (this._header = document.createElement('chint-filter-panel-header'));
    header.setAttribute('part', 'header');
    const title = document.createElement('slot');
    title.name = 'title';
    header.append(title, forward('clear-label'));

    const divider = (this._divider = document.createElement('span'));
    divider.className = 'divider';

    const groups = document.createElement('div');
    groups.className = 'groups';
    groups.setAttribute('part', 'groups');
    const groupsSlot = (this._groupsSlot = document.createElement('slot'));
    groupsSlot.name = 'groups';
    groups.append(groupsSlot);

    this.shadowRoot.append(header, divider, groups);

    // El encabezado emite chint:clear (sale del Shadow DOM por composed): se limpia antes de que llegue afuera.
    header.addEventListener('chint:clear', (e) => {
      e.stopPropagation();
      this.clear();
    });
  }

  /** Opciones de filtro dentro de los grupos del panel. */
  get options() {
    return this._groupsSlot
      .assignedElements({ flatten: true })
      .flatMap((g) => [...(g.matches('chint-filter-option') ? [g] : []), ...g.querySelectorAll('chint-filter-option')]);
  }

  /** Destilda todas las opciones y emite chint:clear (una sola vez, no un change por opción). */
  clear() {
    for (const o of this.options) o.selected = false;
    this.dispatchEvent(new CustomEvent('chint:clear', { bubbles: true, composed: true }));
  }

  update() {
    const show = this.hasAttribute('show-header');
    this._header.hidden = !show;
    this._divider.hidden = !show;
    this._header.toggleAttribute('show-clear', this.hasAttribute('show-clear'));
  }
}

ChintFilterPanel.define('chint-filter-panel');
