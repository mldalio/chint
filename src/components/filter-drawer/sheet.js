// Detalle de un filtro en filter/drawer (Tablet y Mobile): sus opciones y, con muchas, el mismo buscador que
// filter-group show-search (2026-12-23). Las opciones que no coinciden quedan con data-chint-search-hidden
// (src/base/option-search.js). Lo comparten 04 Productos y 05 Descargas.
import { filterOptions, SEARCH_MIN_OPTIONS } from '../../base/option-search.js';
import '../search-bar/search-bar.js';
import './filter-drawer.js';
import css from './sheet.css?inline';

/** Estilos de la Lista y el Detalle, para el Shadow DOM de la página. */
export const sheetCss = css;

const el = (tag, attrs, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...children);
  return n;
};

/** @param {string} label @param {Element[]} options @param {'group' | 'radiogroup'} [role] radiogroup: elección única.
 * @param {boolean} [search] false: sin buscador aunque haya muchas opciones. */
export function searchablePane(label, options, role = 'group', search = true) {
  const group = el('div', { class: 'sheet-pane', role, 'aria-label': label }, ...options);
  if (!search || options.length < SEARCH_MIN_OPTIONS) return group;
  const text = `Buscar en ${label}`;
  const bar = el('chint-search-bar', { size: 'sm', layout: 'compact', placeholder: text, 'aria-label': text });
  const empty = el('p', { class: 'sheet-empty role-body-sm', role: 'status' });
  bar.addEventListener('input', () => {
    const q = bar.value.trim();
    const matches = filterOptions(options, q);
    empty.textContent = q && !matches ? `No hay opciones con «${q}».` : '';
  });
  bar.addEventListener('chint:search-submit', (e) => { e.preventDefault(); e.stopPropagation(); });
  return el('div', { class: 'sheet-search' }, bar, empty, group);
}
