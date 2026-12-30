// Stories de <chint-results-toolbar>. Plantilla: docs/storybook.md.
import './results-toolbar.js';
import '../search-bar/search-bar.js';
import '../field-dropdown/field-dropdown.js';
import '../dropdown-option/dropdown-option.js';
import '../chip-filter/chip-filter.js';
import readme from './README.md?raw';

export default {
  title: 'Controles y formularios/results-toolbar',
  tags: ['autodocs'],
  parameters: { layout: 'padded', docs: { description: { component: readme } } },
  args: { 'show-search': true, 'show-count': true, 'show-sort': true, 'show-view': true, 'show-filters': true, 'show-applied': false },
  argTypes: {
    'show-search': { control: 'boolean' }, 'show-count': { control: 'boolean' }, 'show-sort': { control: 'boolean' },
    'show-view': { control: 'boolean' }, 'show-filters': { control: 'boolean' }, 'show-applied': { control: 'boolean' },
    'count-below': { control: 'boolean', description: 'Cantidad debajo del buscador y los chips, junto a la lista' },
    'sort-type': { control: 'select', options: ['', 'text'], description: 'text: «Ordenar por  Recomendados ⌄» sin caja y vista a 48 (04 Productos)' },
  },
  render: (a) => `
    <chint-results-toolbar ${Object.entries(a).filter(([, v]) => v).map(([k, v]) => (v === true ? k : `${k}="${v}"`)).join(' ')}>
      <chint-search-bar slot="search" size="sm" placeholder="Buscar en productos"></chint-search-bar>
      <span slot="count">24 de 247 productos</span>
      <chint-field-dropdown slot="sort" name="orden">
        <span slot="label">Ordenar por</span>
        <chint-dropdown-option slot="options" value="relevancia" selected>Más relevantes</chint-dropdown-option>
        <chint-dropdown-option slot="options" value="az">Nombre A–Z</chint-dropdown-option>
        <chint-dropdown-option slot="options" value="za">Nombre Z–A</chint-dropdown-option>
      </chint-field-dropdown>
      <chint-chip-filter slot="applied" selected show-close>Interruptores</chint-chip-filter>
    </chint-results-toolbar>`,
};

/** Con todos los controles: cantidad y orden arriba; buscador y vista debajo; chips. */
export const Playground = { args: { 'show-applied': true } };

/** Como 05 Descargas (el buscador está en el encabezado de la página): la cantidad y el orden comparten una sola fila. Con `show-view` la vista queda a la derecha del orden. */
export const WithoutSearch = { args: { 'show-search': false, 'show-view': false, 'show-filters': false } };

/** Como 04 Productos: buscador en el banner; cantidad a la izquierda, orden sin caja y vista a 48. */
export const SortText = { args: { 'show-search': false, 'sort-type': 'text' } };

/** Como 04 Productos, 05 Descargas y 08 Blog (2026-12-30): buscador a todo el ancho, chips y, debajo, la cantidad con el orden y la vista. */
export const CountBelow = { args: { 'count-below': true, 'sort-type': 'text', 'show-applied': true } };

/** Ancho de Mobile: el buscador a todo el ancho y Filtros debajo, con contador y texto. */
export const Narrow = {
  render: () => `
    <div style="max-inline-size:390px;outline:1px dashed #ccc">
      <chint-results-toolbar show-search show-count show-sort show-view show-filters filters-count="1" show-applied>
        <chint-search-bar slot="search" layout="compact" placeholder="Buscar"></chint-search-bar>
        <span slot="count">24 de 247 productos</span>
        <chint-field-dropdown slot="sort" name="orden-m">
          <span slot="label">Ordenar por</span>
          <chint-dropdown-option slot="options" value="relevancia" selected>Más relevantes</chint-dropdown-option>
          <chint-dropdown-option slot="options" value="az">Nombre A–Z</chint-dropdown-option>
        </chint-field-dropdown>
        <chint-chip-filter slot="applied" selected show-close>Interruptores</chint-chip-filter>
      </chint-results-toolbar>
    </div>`,
};
