// <chint-results-toolbar> · Figma: results/toolbar (1558:9689). Ver README.md.
// Barra de un listado de resultados (03 Resultados y 04 Productos), justo arriba de la grilla.
// Cantidad (slot count): 04 Productos la muestra debajo del título (2026-12-23); 05 Descargas, acá.
// En Tablet y Mobile, la cantidad y «Ordenar por» van en la fila de arriba; sin cantidad, el orden baja a la de Filtros.
// Desktop (≥ 1024): buscador (slot search, todo el ancho que queda) · orden · vista; debajo, solo con filtros aplicados, los
// chips (slot applied) y «Borrar filtros».
// Mobile (< 1024, variante Mobile también en Tablet): buscador; Filtros · orden · vista; chips. En Mobile, con cantidad y
// orden, la vista sube a la fila de la cantidad: en 390 px no entran los tres controles juntos (2026-12-30).
// Breakpoint de Figma = media query. Las áreas de la grilla se arman según lo visible, así no quedan filas vacías.
import { ChintElement } from '../../base/chint-element.js';
import '../button/button.js';
import '../control-view-switcher/control-view-switcher.js';
import css from './results-toolbar.css?inline';

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v === true ? '' : v);
  n.append(...children);
  return n;
};
const slot = (name, fallback) => {
  const s = el('slot', name ? { name } : {});
  if (fallback) s.append(fallback);
  return s;
};

export class ChintResultsToolbar extends ChintElement {
  static styles = css;
  static observedAttributes = ['show-search', 'show-filters', 'filters-count', 'show-applied', 'show-count', 'show-sort', 'show-view', 'active-view', 'sort-type', 'count-below'];

  render() {
    this._search = el('div', { class: 'search' }, slot('search'));

    // Filtros: button Secondary md (48, a la altura de «Ordenar por» y la vista) con icon/filters y contador
    // (Figma: instancia Filters, Size=md).
    this._counter = el('span', { slot: 'counter' });
    this._filtersText = el('span', {}, slot('filters-label', 'Filtros'));
    this._filters = el('chint-button', { type: 'secondary', size: 'md', 'show-left-icon': true, class: 'filters' }, this._counter, this._filtersText);
    this._filters.addEventListener('click', () => this.dispatchEvent(new CustomEvent('chint:filters', { bubbles: true, composed: true })));

    // Applied: chips (chip/filter Selected con ×) + «Borrar filtros» (button Tertiary md).
    this._clear = el('chint-button', { type: 'tertiary', class: 'clear' }, slot('clear-label', 'Borrar filtros'));
    this._clear.addEventListener('click', () => this.dispatchEvent(new CustomEvent('chint:clear', { bubbles: true, composed: true })));
    this._applied = el('div', { class: 'applied' }, el('div', { class: 'chips' }, slot('applied')), this._clear);
    this._first = el('div', { class: 'first' }, this._applied);

    // Count: role/body en color/text/secondary. Se anuncia al cambiar (filtrar, buscar).
    this._count = el('p', { class: 'count role-body', 'aria-live': 'polite' }, slot('count'));

    // Ordenar por: field/dropdown Size=sm con caja y «Ordenar por:» adentro, como el buscador y la vista
    // (2026-12-23: ; antes Type=text, decisión 2026-12-21).
    const sortSlot = slot('sort');
    this._sort = el('div', { class: 'sort' }, sortSlot);
    const syncSort = () => {
      for (const f of sortSlot.assignedElements()) {
        // sort-type="text" (2026-12-29): «Ordenar por  Recomendados ⌄», sin caja.
        const text = this.getAttribute('sort-type') === 'text';
        f.toggleAttribute('text-label', text);
        if (text) {
          f.setAttribute('type', 'text');
          f.removeAttribute('size');
        } else {
          f.removeAttribute('type');
          f.setAttribute('size', 'sm');
        }
        f.setAttribute('label-inside', '');
      }
    };
    sortSlot.addEventListener('slotchange', syncSort);

    this._view = el('chint-control-view-switcher', { class: 'view' });
    this._view.addEventListener('change', (e) => {
      e.stopPropagation();
      this.setAttribute('active-view', e.detail.view);
      this.dispatchEvent(new CustomEvent('chint:view', { bubbles: true, composed: true, detail: { view: e.detail.view } }));
    });

    this._compact = matchMedia('(max-width: 63.99em)');
    this._mobile = matchMedia('(max-width: 47.99em)');
    const relayout = () => { syncSort(); this._layout(); };
    this.listenWhileConnected(this._compact, 'change', relayout);
    this.listenWhileConnected(this._mobile, 'change', relayout);

    this._actions = el('div', { class: 'actions' }, this._sort, this._view);
    this._toolbar = el('div', { class: 'toolbar', part: 'toolbar' }, this._search, this._filters, this._first, this._count, this._actions);
    this.shadowRoot.append(this._toolbar);
  }

  update() {
    const n = parseInt(this.getAttribute('filters-count'), 10) || 0;
    this._search.hidden = !this.hasAttribute('show-search');
    this._filters.hidden = !this.hasAttribute('show-filters');
    // Con filtros aplicados se suma el contador; «Filtros» se lee siempre (2026-12-30; antes, ícono y número solos).
    this._filters.toggleAttribute('show-counter', n > 0);
    this._counter.textContent = n > 0 ? String(n) : '';
    if (n > 0) this._filters.setAttribute('aria-label', `Filtros (${n})`);
    else this._filters.removeAttribute('aria-label');
    this._applied.hidden = !this.hasAttribute('show-applied');
    this._count.hidden = !this.hasAttribute('show-count');
    this._sort.hidden = !this.hasAttribute('show-sort');
    this._view.hidden = !this.hasAttribute('show-view');
    this._view.setAttribute('active-view', this.getAttribute('active-view') === 'list' ? 'list' : 'grid');
    if (this.getAttribute('sort-type') === 'text') this._view.setAttribute('size', 'md');
    else this._view.removeAttribute('size');
    this._layout();
  }

  /** Lleva el foco al botón Filtros. */
  focusFilters() { this._filters.focus(); }

  /** Áreas de la grilla según el ancho y lo que está visible. Siempre dos columnas: contenido (1fr) y control (auto). */
  _layout() {
    if (!this._toolbar) return;
    const compact = this._compact.matches;
    const view = !this._view.hidden;
    const search = !this._search.hidden;
    // En Desktop, Filtros no se muestra (los filtros están en la columna lateral).
    const filters = compact && !this._filters.hidden;
    const first = !this._applied.hidden;
    this._first.hidden = !first;
    this._toolbar.toggleAttribute('data-compact', compact);
    const count = !this._count.hidden;
    const sort = !this._sort.hidden;
    this._actions.hidden = !(sort || !this._view.hidden);
    // count-below (2026-12-30): buscador a todo el ancho, chips y, pegada a la lista, la cantidad con el orden y la
    // vista. En Tablet y Mobile el orden queda junto a Filtros.
    const below = this.hasAttribute('count-below') && count;
    const rows = [];
    const row3 = (a, b, c) => `"${a} ${b} ${c}"`;
    if (compact && below) {
      if (search) rows.push(row3('search', 'search', 'search'));
      if (filters || sort) rows.push(row3(filters ? 'filters' : '.', sort ? 'sort' : '.', sort ? 'sort' : '.'));
    } else if (compact) {
      // Con cantidad (05 Descargas): fila de arriba con la cantidad a la izquierda y el orden al extremo derecho.
      // En Mobile la cantidad ocupa toda la fila y el orden baja junto a Filtros: en 390 px no entran lado a lado.
      const upSort = count && sort && !this._mobile.matches;
      const upView = this._mobile.matches && count && sort && view;
      if (count) rows.push(row3('count', upSort ? 'sort' : 'count', upSort ? 'sort' : (upView ? 'view' : 'count')));
      // Buscador a todo el ancho; Filtros (izquierda) · orden (si no subió con la cantidad) · vista (si no subió); chips.
      if (search) rows.push(row3('search', 'search', 'search'));
      const lowSort = sort && !upSort;
      const lowView = view && !upView;
      if (filters || lowView || lowSort) {
        const b = lowSort ? 'sort' : (lowView ? 'view' : (filters ? 'filters' : '.'));
        rows.push(row3(filters ? 'filters' : '.', b, lowView ? 'view' : b));
      }
    }
    // Desktop (2026-12-23): una fila con el buscador (todo el ancho que queda) y «Ordenar por» · vista al
    // extremo derecho; sin buscador (05 Descargas), la cantidad en su lugar. La cantidad, si hay buscador, va arriba.
    // Los chips, en la fila de abajo.
    const desktop = !compact;
    const put = (node, row, col) => {
      node.style.gridRow = desktop && row ? String(row) : '';
      node.style.gridColumn = desktop && row ? col : '';
    };
    let r = 1;
    if (below) {
      put(this._search, search && r++, '1 / -1');
      put(this._first, first && r++, '1 / -1');
      put(this._count, r, '1 / 2');
      put(this._actions, !this._actions.hidden && r, '2 / 3');
    } else {
      if (count && search) put(this._count, r++, '1 / -1');
      else put(this._count, count && r, '1 / 2');
      // Sin orden ni vista (08 Blog, 05 Descargas), el buscador ocupa toda la fila.
      put(this._search, search && r, this._actions.hidden ? '1 / -1' : '1 / 2');
      put(this._actions, !this._actions.hidden && r, '2 / 3');
      if (search || count || !this._actions.hidden) r++;
      put(this._first, first && r, '1 / -1');
    }
    if (first) rows.push(row3('first', 'first', 'first'));
    if (compact && below) rows.push(row3('count', 'count', view ? 'view' : 'count'));
    // Con Filtros, su columna toma el ancho del botón y el orden se achica (tiene puntos suspensivos). Antes la
    // primera columna era minmax(0, 1fr) y «Ordenar por: Recomendados» dejaba a Filtros sin texto (audit 2026-12-23).
    const columns = filters ? 'auto minmax(0, 1fr) auto' : 'minmax(0, 1fr) auto auto';
    this._toolbar.style.gridTemplateColumns = compact ? columns : '';
    this._toolbar.style.gridTemplateAreas = compact ? rows.join(' ') : '';
  }
}

ChintResultsToolbar.define('chint-results-toolbar');
