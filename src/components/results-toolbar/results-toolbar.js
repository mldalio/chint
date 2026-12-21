// <chint-results-toolbar> · Figma: results/toolbar (1558:9689). Ver README.md.
// Barra de un listado de resultados (03 Resultados y 04 Productos), justo arriba de la grilla.
// Arriba de todo, en su propia fila, la cantidad (slot count) a la izquierda y «Ordenar por» (slot sort, en texto) al
// extremo derecho (2026-12-21).
// Desktop (≥ 1024): buscador (slot search, todo el ancho que queda) · vista; debajo, solo con filtros aplicados, los
// chips (slot applied) y «Borrar filtros».
// Mobile (< 1024, variante Mobile también en Tablet): buscador; Filtros · vista en Tablet; chips.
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
  static observedAttributes = ['show-search', 'show-filters', 'filters-count', 'show-applied', 'show-count', 'show-sort', 'show-view', 'active-view'];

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

    // Ordenar por: field/dropdown Type=text («Ordenar por: valor ⌄») en la fila de la cantidad.
    const sortSlot = slot('sort');
    this._sort = el('div', { class: 'sort' }, sortSlot);
    const syncSort = () => {
      for (const f of sortSlot.assignedElements()) {
        f.setAttribute('type', 'text');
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

    this._compact = matchMedia('(max-width: 1023px)');
    this._mobile = matchMedia('(max-width: 767px)');
    const relayout = () => { syncSort(); this._layout(); };
    this._compact.addEventListener('change', relayout);
    this._mobile.addEventListener('change', relayout);

    this._toolbar = el('div', { class: 'toolbar', part: 'toolbar' }, this._search, this._filters, this._first, this._count, this._sort, this._view);
    this.shadowRoot.append(this._toolbar);
  }

  update() {
    const n = parseInt(this.getAttribute('filters-count'), 10) || 0;
    this._search.hidden = !this.hasAttribute('show-search');
    this._filters.hidden = !this.hasAttribute('show-filters');
    // Con filtros aplicados: ícono + contador, sin texto (Figma, Mobile). El nombre accesible lleva la cantidad.
    this._filters.toggleAttribute('show-counter', n > 0);
    this._counter.textContent = n > 0 ? String(n) : '';
    if (n > 0) this._filtersText.remove();
    else if (!this._filtersText.isConnected) this._filters.append(this._filtersText);
    if (n > 0) this._filters.setAttribute('aria-label', `Filtros (${n})`);
    else this._filters.removeAttribute('aria-label');
    this._applied.hidden = !this.hasAttribute('show-applied');
    this._count.hidden = !this.hasAttribute('show-count');
    this._sort.hidden = !this.hasAttribute('show-sort');
    this._view.hidden = !this.hasAttribute('show-view');
    this._view.setAttribute('active-view', this.getAttribute('active-view') === 'list' ? 'list' : 'grid');
    this._layout();
  }

  /** Áreas de la grilla según el ancho y lo que está visible. Siempre dos columnas: contenido (1fr) y control (auto). */
  _layout() {
    if (!this._toolbar) return;
    const compact = this._compact.matches;
    const view = !this._view.hidden && !this._mobile.matches;
    const search = !this._search.hidden;
    // En Desktop, Filtros no se muestra (los filtros están en la columna lateral).
    const filters = compact && !this._filters.hidden;
    const first = !this._applied.hidden;
    this._first.hidden = !first;
    this._toolbar.toggleAttribute('data-compact', compact);
    const count = !this._count.hidden;
    const sort = !this._sort.hidden;
    const row = (l, r) => `"${l} ${r}"`;
    const rows = [];
    // Fila de arriba: cantidad a la izquierda, orden al extremo derecho.
    if (count || sort) rows.push(row(count ? 'count' : '.', sort ? 'sort' : count ? 'count' : '.'));
    if (compact) {
      // Buscador a todo el ancho; Filtros (izquierda) · vista (derecha, solo Tablet); chips.
      if (search) rows.push(row('search', 'search'));
      if (filters || view) rows.push(row(filters ? 'filters' : '.', view ? 'view' : filters ? 'filters' : '.'));
    } else if (search || view) {
      // Buscador (todo el ancho que queda) · vista.
      rows.push(row(search ? 'search' : '.', view ? 'view' : search ? 'search' : '.'));
    }
    if (first) rows.push(row('first', 'first'));
    this._toolbar.style.gridTemplateColumns = 'minmax(0, 1fr) auto';
    this._toolbar.style.gridTemplateAreas = rows.join(' ');
  }
}

ChintResultsToolbar.define('chint-results-toolbar');
