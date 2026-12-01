// <chint-results-toolbar> · Figma: results/toolbar (1558:9689). Ver README.md.
// Barra superior de un listado de resultados (03 Resultados y 04 Productos).
// Start: botón Filtros (Tablet y Mobile), chips de lo aplicado (slot applied) + «Borrar filtros», cantidad (slot count).
// End: «Ordenar por» (slot sort, un <chint-field-dropdown label-inside>) y selector de vista.
// Breakpoint de Figma = media query: desde 1024 una fila; por debajo, dos filas (variante Mobile), y sin vista ≤ 767.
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
  static observedAttributes = ['show-filters', 'filters-count', 'show-applied', 'show-count', 'show-sort', 'show-view', 'active-view'];

  render() {
    // Filtros: button Secondary sm con icon/filters y contador (Figma: instancia Filters, Size=sm).
    this._filtersLabel = slot('filters-label', 'Filtros');
    this._counter = el('span', { slot: 'counter' });
    this._filters = el('chint-button', { type: 'secondary', size: 'sm', 'show-left-icon': true, class: 'filters' });
    this._filters.append(this._counter);
    this._filtersText = el('span', {}, this._filtersLabel);
    this._filters.append(this._filtersText);
    this._filters.addEventListener('click', () => this.dispatchEvent(new CustomEvent('chint:filters', { bubbles: true, composed: true })));

    // Applied: chips (chip/filter Selected con ×) + «Borrar filtros» (button Tertiary md).
    this._clear = el('chint-button', { type: 'tertiary', class: 'clear' }, slot('clear-label', 'Borrar filtros'));
    this._clear.addEventListener('click', () => this.dispatchEvent(new CustomEvent('chint:clear', { bubbles: true, composed: true })));
    this._applied = el('div', { class: 'applied' }, el('div', { class: 'chips' }, slot('applied')), this._clear);

    // Count: role/body en color/text/secondary. Se anuncia al cambiar (filtrar, buscar).
    this._count = el('p', { class: 'count role-body', 'aria-live': 'polite' }, slot('count'));

    // Ordenar por: en la variante Mobile (< 1024) muestra solo el valor (Label inside apagado). La etiqueta sigue
    // siendo el nombre accesible del campo.
    const sortSlot = slot('sort');
    this._sort = el('div', { class: 'sort' }, sortSlot);
    this._compact = matchMedia('(max-width: 1023px)');
    const syncSort = () => {
      for (const f of sortSlot.assignedElements()) {
        if (!('labelInside' in f.dataset)) f.dataset.labelInside = f.hasAttribute('label-inside') ? 'true' : 'false';
        f.toggleAttribute('label-inside', f.dataset.labelInside === 'true' && !this._compact.matches);
      }
    };
    sortSlot.addEventListener('slotchange', syncSort);
    this._compact.addEventListener('change', syncSort);
    this._view = el('chint-control-view-switcher', { class: 'view' });
    this._view.addEventListener('change', (e) => {
      e.stopPropagation();
      this.setAttribute('active-view', e.detail.view);
      this.dispatchEvent(new CustomEvent('chint:view', { bubbles: true, composed: true, detail: { view: e.detail.view } }));
    });

    // Un solo nivel: el CSS reparte Start y End (Desktop) o las dos filas (Mobile).
    this._first = el('div', { class: 'first' }, this._filters, this._applied);
    this._toolbar = el('div', { class: 'toolbar', part: 'toolbar' }, this._first, this._count, this._sort, this._view);
    this.shadowRoot.append(this._toolbar);
  }

  update() {
    const n = parseInt(this.getAttribute('filters-count'), 10) || 0;
    this._filters.hidden = !this.hasAttribute('show-filters');
    // Con filtros aplicados: ícono + contador, sin texto (Figma, Mobile). El nombre accesible lleva la cantidad.
    this._filters.toggleAttribute('show-counter', n > 0);
    this._counter.textContent = n > 0 ? String(n) : '';
    // Sin texto, button no muestra la etiqueta («Show text» se resuelve por contenido): se saca el span.
    if (n > 0) this._filtersText.remove();
    else if (!this._filtersText.isConnected) this._filters.append(this._filtersText);
    if (n > 0) this._filters.setAttribute('aria-label', `Filtros (${n})`);
    else this._filters.removeAttribute('aria-label');
    this._applied.hidden = !this.hasAttribute('show-applied');
    this._count.hidden = !this.hasAttribute('show-count');
    this._sort.hidden = !this.hasAttribute('show-sort');
    this._view.hidden = !this.hasAttribute('show-view');
    this._view.setAttribute('active-view', this.getAttribute('active-view') === 'list' ? 'list' : 'grid');
    // Mobile: la primera fila (Filtros + chips) existe solo si tiene algo visible.
    this._first.hidden = this._filters.hidden && this._applied.hidden;
  }
}

ChintResultsToolbar.define('chint-results-toolbar');
