// <chint-product-spec-group> · Figma: product/spec-group (1211:11521). Ver README.md.
// Grupo de especificaciones de la ficha: encabezado (título + cantidad, p. ej. «5 datos») y el slot
// "rows" con <chint-product-spec-row>. Semántica de tabla: las filas van en un contenedor con role table
// nombrado con el título; el encabezado queda fuera de la tabla (puede ser un h3 de la página). La cantidad llega por slot desde la página (sale de los datos).
import { ChintElement } from '../../base/chint-element.js';
import '../product-spec-row/product-spec-row.js';
import css from './product-spec-group.css?inline';

export class ChintProductSpecGroup extends ChintElement {
  static styles = css;

  render() {
    const header = document.createElement('div');
    header.className = 'header';
    header.setAttribute('part', 'header');
    const title = document.createElement('span');
    title.className = 'title role-body-lg';
    const titleSlot = (this._titleSlot = document.createElement('slot'));
    titleSlot.name = 'title';
    titleSlot.addEventListener('slotchange', () => this.update());
    title.append(titleSlot);
    const count = document.createElement('span');
    count.className = 'count role-label';
    const countSlot = document.createElement('slot');
    countSlot.name = 'count';
    count.append(countSlot);
    header.append(title, count);

    const rows = (this._rows = document.createElement('div'));
    rows.className = 'rows';
    rows.setAttribute('role', 'table');
    const rowsSlot = document.createElement('slot');
    rowsSlot.name = 'rows';
    rows.append(rowsSlot);
    this.shadowRoot.append(header, rows);
  }

  update() {
    const title = this._titleSlot.assignedNodes({ flatten: true }).map((n) => n.textContent).join('').trim();
    if (title) this._rows.setAttribute('aria-label', title);
    else this._rows.removeAttribute('aria-label');
  }
}

ChintProductSpecGroup.define('chint-product-spec-group');
