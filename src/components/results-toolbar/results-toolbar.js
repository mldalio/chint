// <chint-results-toolbar> · Figma: results/toolbar (1558:9689). Ver README.md.
// Barra de un listado de resultados (03 Resultados y 04 Productos), justo arriba de la grilla.
// Arriba de todo, en su propia fila, la cantidad (slot count).
// Desktop (≥ 1024): buscador (slot search, todo el ancho que queda) · «Ordenar por» (slot sort) · vista; debajo, solo
// con filtros aplicados, los chips (slot applied) y «Borrar filtros».
// Mobile (< 1024, variante Mobile también en Tablet): buscador; Filtros · orden (lo que queda) · vista en Tablet; chips.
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

    // Ordenar por: en la variante Mobile (< 1024) solo el valor (Label inside apagado); la etiqueta sigue siendo el
    // nombre accesible. Siempre Size=sm (48), a la altura del buscador y la vista.
    const sortSlot = slot('sort');
    this._sort = el('div', { class: 'sort' }, sortSlot);
    const syncSort = () => {
      for (const f of sortSlot.assignedElements()) {
        if (!('labelInside' in f.dataset)) f.dataset.labelInside = f.hasAttribute('label-inside') ? 'true' : 'false';
        f.toggleAttribute('label-inside', f.dataset.labelInside === 'true' && !this._compact.matches);
        f.setAttribute('size', 'sm');
        // Relleno gris plano, como la vista (decisión 2026-12-18: las cards son de línea; los controles, grises).
        f.setAttribute('fill', '');
      }
    };
    sortSlot.addEventListener('slotchange', syncSort);

    this._view = el('chint-control-view-switcher', { class: 'view', fill: true });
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

    // Orden y vista van juntos en un bloque (trail): así el bloque puede medir lo mismo que una card de la grilla y el
    // buscador termina donde termina la anteúltima card (--chint-results-toolbar-trailing, lo pone la página).
    this._trail = el('div', { class: 'trail' }, this._sort, this._view);
    this._toolbar = el('div', { class: 'toolbar', part: 'toolbar' }, this._search, this._filters, this._first, this._count, this._trail);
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

  /** Áreas de la grilla según el ancho y lo que está visible. */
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
    const row = (...areas) => `"${areas.join(' ')}"`;
    // La cantidad va siempre en una fila propia, arriba de todo (Figma, results/toolbar).
    let rows;
    let cols;
    const trail = sort || view;
    this._trail.hidden = !trail;
    if (compact) {
      // Cantidad; buscador; Filtros · orden (ocupa lo que queda) · vista en Tablet, en una fila; chips.
      const controls = [filters && 'filters', trail && 'trail'].filter(Boolean);
      cols = controls.length;
      const full = (a) => row(...Array(cols).fill(a));
      rows = [count && full('count'), search && full('search'), controls.length && row(...controls), first && full('first')];
      this._toolbar.style.gridTemplateColumns = controls.map((a) => (a === 'trail' ? 'minmax(0, 1fr)' : 'auto')).join(' ');
    } else {
      // Cantidad; buscador (todo el ancho que queda) · orden y vista (el ancho de una card, si la página lo pasa); chips.
      // Sin buscador (05 Descargas): la cantidad ocupa su lugar, en la misma fila que el orden y centrada con él
      // (2026-12-18).
      const inline = !search && count;
      const main = [search ? 'search' : inline ? 'count' : '.', trail && 'trail'].filter(Boolean);
      cols = main.length;
      const full = (a) => row(...Array(cols).fill(a));
      rows = [count && !inline && full('count'), row(...main), first && full('first')];
      this._toolbar.style.gridTemplateColumns = cols > 1 ? 'minmax(0, 1fr) var(--chint-results-toolbar-trailing, auto)' : 'minmax(0, 1fr)';
    }
    this._toolbar.style.gridTemplateAreas = rows.filter(Boolean).join(' ');
  }
}

ChintResultsToolbar.define('chint-results-toolbar');
