// Datos del listado de productos (04 Productos). Único acceso a los productos (AGENTS.md · Datos).
// Hoy lee el mismo JSON que la ficha (loadCatalog, generado por scripts/productos.mjs); con Typesense será una
// búsqueda facetada por Macro_Familia / Familia con los mismos filtros. La interfaz no cambia:
//   getListing({ category, family }) → la página (título, migas, navegación, filtros y productos)
//   applyFilters(listing, selection)  → productos que cumplen la selección y conteo de cada opción
// Niveles (decisión 2026-12-01, nota de Figma «Datos Macroled → CHINT»):
//   Productos (todas) → Categoría (Macro_Familia, p. ej. Riel DIN) → Familia (Familia, p. ej. Disyuntor).
//   En Productos y en una categoría, la columna muestra el nivel siguiente (navegación). Los filtros técnicos
//   aparecen recién en una familia.
import { loadCatalog, familyName, macroName } from './productos.js';
import { familyHref } from './familias.js';
import { skuToSlug } from './slug.js';
import names from './nombres-familias.json';

/** Clave del filtro «Tipo de producto» (subfamilias «Categoría» de una familia). */
export const TYPE_FILTER = 'subfamily';

const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });

// Orden de las familias: el de nombres-familias.json (Figma, mega menú); el resto por cantidad.
const ordered = (items, table) => {
  const order = Object.keys(table ?? {});
  const rank = (code) => (order.includes(code) ? order.indexOf(code) : order.length);
  return [...items].sort((a, b) => rank(a.code) - rank(b.code) || b.count - a.count);
};

const countBy = (list, key) => {
  const map = new Map();
  for (const p of list) if (p[key]) map.set(p[key], (map.get(p[key]) ?? 0) + 1);
  return [...map].map(([code, count]) => ({ code, count }));
};

// Lo que necesita card/product (y la fila de la vista lista) más lo que usan los filtros.
// pills: PROVISORIO (decisión 2026-12-01), valores de los filtros de la subfamilia, hasta 4.
const item = (p) => ({
  sku: p.sku,
  slug: p.slug,
  description: p.description,
  image: p.image,
  pills: p.pills ?? [],
  subfamily: p.subfamily,
  specs: p.specs,
});

/**
 * Página del listado para un nivel.
 * @param {{ category?: string, family?: string }} where slugs de Macro_Familia y Familia (docs/urls.md)
 * @returns {Promise<null | {
 *   level: 'all' | 'category' | 'family',
 *   title: string,
 *   breadcrumbs: Array<{ label: string, href?: string }>,
 *   nav: null | { title: string, options: Array<{ label: string, count: number, href: string }> },
 *   filters: Array<{ key: string, label: string }>,
 *   products: Array<object>,
 * }>} null si el slug no existe.
 */
export async function getListing({ category = null, family = null } = {}) {
  const { data } = await loadCatalog();
  const all = data.products;
  const crumbs = [{ label: 'Inicio', href: '/' }];

  if (!category) {
    const macros = ordered(countBy(all, 'macro'), names.macro);
    return {
      level: 'all',
      title: 'Productos',
      breadcrumbs: [...crumbs, { label: 'Productos' }],
      nav: { title: 'Familia', options: macros.map((m) => ({ label: macroName(m.code), count: m.count, href: familyHref(skuToSlug(m.code)) })) },
      filters: [],
      products: all.map(item),
    };
  }

  const macroCode = all.find((p) => p.macro && skuToSlug(p.macro) === category)?.macro;
  if (!macroCode) return null;
  const inMacro = all.filter((p) => p.macro === macroCode);
  crumbs.push({ label: 'Productos', href: '/productos' });

  if (!family) {
    const fams = ordered(countBy(inMacro, 'family'), names.familia);
    return {
      level: 'category',
      title: macroName(macroCode),
      breadcrumbs: [...crumbs, { label: macroName(macroCode) }],
      nav: { title: 'Subfamilia', options: fams.map((f) => ({ label: familyName(f.code), count: f.count, href: familyHref(category, skuToSlug(f.code)) })) },
      filters: [],
      products: inMacro.map(item),
    };
  }

  const famCode = inMacro.find((p) => p.family && skuToSlug(p.family) === family)?.family;
  if (!famCode) return null;
  const inFamily = inMacro.filter((p) => p.family === famCode);
  const info = data.families?.[famCode] ?? { filters: [], types: false };
  return {
    level: 'family',
    title: familyName(famCode),
    breadcrumbs: [...crumbs, { label: macroName(macroCode), href: familyHref(category) }, { label: familyName(famCode) }],
    nav: null,
    // «Tipo de producto» primero (Figma, Accesorios Riel DIN); después los técnicos de chint-filtros.csv.
    filters: [
      ...(info.types ? [{ key: TYPE_FILTER, label: 'Tipo de producto' }] : []),
      ...info.filters.map((key) => ({ key, label: data.labels[key] ?? key })),
    ],
    products: inFamily.map(item),
  };
}

const valueOf = (p, key) => (key === TYPE_FILTER ? p.subfamily : p.specs?.[key]) ?? null;

/**
 * Aplica la selección de filtros y cuenta cada opción.
 * Entre opciones de un mismo filtro es «o»; entre filtros, «y». El conteo de una opción es cuántos productos habría
 * si se la sumara (sin contar la selección de su propio filtro), así una opción sin resultados queda en 0
 * (Figma: deshabilitada, no oculta).
 * @param {{ filters: Array<{ key, label }>, products: Array<object> }} listing
 * @param {Record<string, string[]>} selection valores elegidos por clave de filtro
 * @returns {{ products: Array<object>, groups: Array<{ key, label, options: Array<{ value, count, selected }> }>, applied: Array<{ key, value }> }}
 */
export function applyFilters(listing, selection = {}) {
  const active = listing.filters.filter((f) => selection[f.key]?.length);
  const match = (p, except) => active.every((f) => f.key === except || selection[f.key].includes(valueOf(p, f.key)));
  const products = listing.products.filter((p) => match(p));

  const groups = listing.filters.map((f) => {
    const values = new Set(listing.products.map((p) => valueOf(p, f.key)).filter(Boolean));
    const pool = listing.products.filter((p) => match(p, f.key));
    const options = [...values].sort(collator.compare).map((value) => ({
      value,
      count: pool.filter((p) => valueOf(p, f.key) === value).length,
      selected: Boolean(selection[f.key]?.includes(value)),
    }));
    return { key: f.key, label: f.label, options };
  });

  const applied = listing.filters.flatMap((f) => (selection[f.key] ?? []).map((value) => ({ key: f.key, value })));
  return { products, groups, applied };
}
