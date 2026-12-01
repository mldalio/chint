// <chint-product-spec-group> · Figma: product/spec-group (1211:11521). Ver README.md.
// Grupo de especificaciones de la ficha: encabezado con el título y chevron (acordeón, desde 2026-12-01) y el slot
// "rows" con <chint-product-spec-row>. Semántica de tabla: las filas van en un contenedor con role table nombrado con
// el título; el encabezado queda fuera de la tabla (es un h2–h4 de la página).
// Acordeón: el título sigue siendo el encabezado de la página (un <button> no puede contener un h2 sin perder el rol);
// el disparador es el chevron, un <button aria-expanded> nombrado con el título. Un clic en cualquier parte del
// encabezado también abre y cierra. Open → atributo open (en código, apagado por defecto: la ficha lo pone).
import { ChintElement } from '../../base/chint-element.js';
import { disclosure } from '../../base/disclosure.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../product-spec-row/product-spec-row.js';
import css from './product-spec-group.css?inline';

export class ChintProductSpecGroup extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['open'];

  render() {
    const header = document.createElement('div');
    header.className = 'header';
    header.setAttribute('part', 'header');
    const title = document.createElement('span');
    title.className = 'title role-body-lg-strong';
    const titleSlot = (this._titleSlot = document.createElement('slot'));
    titleSlot.name = 'title';
    titleSlot.addEventListener('slotchange', () => this.update());
    title.append(titleSlot);

    const toggle = (this._toggle = document.createElement('button'));
    toggle.type = 'button';
    toggle.className = 'toggle';
    this._up = icon('chevron-up');
    this._down = icon('chevron-down');
    for (const i of [this._up, this._down]) i.setAttribute('class', 'icon icon-md chevron');
    toggle.append(this._up, this._down);
    header.append(title, toggle);

    const rows = (this._rows = document.createElement('div'));
    rows.className = 'rows';
    rows.setAttribute('role', 'table');
    const rowsSlot = document.createElement('slot');
    rowsSlot.name = 'rows';
    rows.append(rowsSlot);
    this.shadowRoot.append(header, rows);

    this._disclosure = disclosure(toggle, rows, (open) => {
      this.open = open;
      this.dispatchEvent(new CustomEvent('toggle', { detail: { open } }));
    });
    // El resto del encabezado también abre y cierra (solo puntero: el teclado usa el botón).
    header.addEventListener('click', (e) => { if (!e.composedPath().includes(toggle)) toggle.click(); });
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }

  update() {
    const title = this._titleSlot.assignedNodes({ flatten: true }).map((n) => n.textContent).join('').trim();
    if (title) {
      this._rows.setAttribute('aria-label', title);
      this._toggle.setAttribute('aria-label', title);
    } else {
      this._rows.removeAttribute('aria-label');
      this._toggle.removeAttribute('aria-label');
    }
    const open = this.open;
    this._up.style.display = open ? '' : 'none';
    this._down.style.display = open ? 'none' : '';
    this._disclosure.set(open);
  }
}

ChintProductSpecGroup.define('chint-product-spec-group');
