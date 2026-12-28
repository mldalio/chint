// <chint-product-related-group> · Figma: product/related-group (1265:3484). Ver README.md.
// Grupo de accesorios o productos compatibles de la ficha: encabezado acordeón (product/group-header) con el título y la
// cantidad, filas (product/related-row) y pie «Ver los N …» (product/see-more).
// Regla de Figma: se muestran hasta 3 filas; el pie aparece solo si el grupo tiene más de 3 y expande la lista en el
// lugar. Por eso los hijos se reparten con asignación manual de slots: las filas que no se muestran no se asignan.
// La cantidad del encabezado es la cantidad de filas (no se escribe a mano).
import { ChintElement } from '../../base/chint-element.js';
import { disclosure, reveal } from '../../base/disclosure.js';
import '../product-group-header/product-group-header.js';
import '../product-see-more/product-see-more.js';
import css from './product-related-group.css?inline';

const VISIBLE_ROWS = 3;

export class ChintProductRelatedGroup extends ChintElement {
  static styles = css;
  static slotAssignment = 'manual';
  static observedAttributes = ['open', 'expanded', 'count'];

  render() {
    const header = (this._header = document.createElement('chint-product-group-header'));
    header.setAttribute('show-count', '');
    header.setAttribute('part', 'header');
    header._controlled = true;
    this._titleSlot = document.createElement('slot');
    const count = (this._count = document.createElement('span'));
    count.slot = 'count';
    header.append(this._titleSlot, count);

    const panel = (this._panel = document.createElement('div'));
    panel.className = 'panel';
    const items = document.createElement('div');
    items.className = 'items';
    items.setAttribute('role', 'list');
    this._itemsSlot = document.createElement('slot');
    items.append(this._itemsSlot);

    const footer = (this._footer = document.createElement('div'));
    footer.className = 'footer';
    const more = (this._more = document.createElement('chint-product-see-more'));
    this._moreSlot = document.createElement('slot');
    more.append(this._moreSlot);
    more.addEventListener('toggle', (e) => {
      e.stopPropagation();
      this.toggleAttribute('expanded', e.detail.open);
    });
    footer.append(more);
    panel.append(items, footer);
    this.shadowRoot.append(header, panel);

    this._disclosure = disclosure(header.trigger, panel, (open) => {
      this.open = open;
      this.dispatchEvent(new CustomEvent('toggle', { detail: { open } }));
    });
    new MutationObserver(() => this.update()).observe(this, { childList: true, subtree: false });
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }

  update() {
    const kids = [...this.children];
    const title = kids.filter((n) => n.slot === 'title');
    const moreLabel = kids.filter((n) => n.slot === 'see-more');
    const rows = kids.filter((n) => n.slot !== 'title' && n.slot !== 'see-more');
    const expanded = this.hasAttribute('expanded');
    const many = rows.length > VISIBLE_ROWS;

    this._titleSlot.assign(...title);
    this._moreSlot.assign(...moreLabel);
    this._itemsSlot.assign(...(many && !expanded ? rows.slice(0, VISIBLE_ROWS) : rows));
    for (const r of rows) if (!r.hasAttribute('role')) r.setAttribute('role', 'listitem');

    // La última fila visible no lleva línea inferior si no hay pie debajo.
    const shown = many && !expanded ? rows.slice(0, VISIBLE_ROWS) : rows;
    rows.forEach((r) => r.toggleAttribute('last', !many && r === shown[shown.length - 1]));

    this._count.textContent = this.getAttribute('count') ?? (rows.length ? String(rows.length) : '');
    this._footer.hidden = !many;
    // Al expandir con «Ver los N…», las filas nuevas entran con el fundido del disclosure (no al cargar ni al contraer).
    if (expanded && many && this._wasExpanded === false) for (const r of rows.slice(VISIBLE_ROWS)) reveal(r);
    this._wasExpanded = expanded;
    this._more.open = expanded;

    const open = this.open;
    this._header.open = open;
    this._disclosure.set(open);
  }
}

ChintProductRelatedGroup.define('chint-product-related-group');
