// Buscar dentro de las opciones de un filtro (EXPLORACIÓN explore/cards-y-ficha, 2026-12-23).
// Lo usan <chint-filter-group> (columna de filtros, Desktop) y el Detalle del panel de filtros de 04 Productos
// (Tablet y Mobile). Las opciones que no coinciden quedan con el atributo data-chint-search-hidden: quien las
// muestra las oculta con CSS (no se toca `hidden`, que la página usa para las opciones sin resultados).

/** Desde cuántas opciones visibles aparece el buscador: más que las que entran antes de «Ver más» (8). */
export const SEARCH_MIN_OPTIONS = 9;

/**
 * Texto comparable: sin mayúsculas, tildes ni espacios, y con coma decimal igual a punto.
 * Así «10a» encuentra «10 A», «1.6» encuentra «1,6-2,5 A» y «tension» encuentra «Tensión».
 */
export const normalizeSearch = (s) => String(s ?? '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/,/g, '.')
  .replace(/\s+/g, '');

/** Etiqueta de un <chint-filter-option>: su texto, sin la cantidad (slot count) ni otros slots con nombre. */
export const optionLabel = (option) => [...option.childNodes]
  .filter((n) => !(n.nodeType === 1 && n.slot))
  .map((n) => n.textContent)
  .join('');

/**
 * Marca las opciones que no coinciden con `query`. Las elegidas se ven siempre.
 * @param {HTMLElement[]} options
 * @param {string} query
 * @returns {number} cuántas coinciden (sin contar las elegidas que no coinciden)
 */
export function filterOptions(options, query) {
  const q = normalizeSearch(query);
  let matches = 0;
  for (const o of options) {
    const match = !q || normalizeSearch(optionLabel(o)).includes(q);
    if (match) matches += 1;
    o.toggleAttribute('data-chint-search-hidden', !match && !o.hasAttribute('selected'));
  }
  return matches;
}
