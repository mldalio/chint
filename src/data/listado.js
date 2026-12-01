// Datos del listado de productos (04 Productos). Único acceso a los productos (AGENTS.md · Datos).
// Hoy lee el mismo JSON que la ficha (loadCatalog, generado por scripts/productos.mjs); con Typesense será una
// búsqueda facetada por Macro_Familia / Familia con los mismos filtros. La interfaz no cambia:
//   getListing({ category, family }) → la página (título, migas, navegación, filtros y productos)
//   applyFilters(listing, selection, { query, sort }) → productos que cumplen la búsqueda y la selección, ordenados,
//                                                       y conteo de cada opción
// Niveles (decisión 2026-12-01, nota de Figma «Datos Macroled → CHINT»):
//   Productos (todas) → Categoría (Macro_Familia, p. ej. Riel DIN) → Familia (Familia, p. ej. Disyuntor).
//   En Productos y en una categoría, la columna muestra el nivel siguiente (navegación). Los filtros técnicos son
//   los de la familia; en una categoría, solo los de la lista fija y PROVISORIA filtros-categorias.json (2026-12-01).
import { loadCatalog, familyName, macroName } from './productos.js';
import { familyHref } from './familias.js';
import { skuToSlug } from './slug.js';
import names from './nombres-familias.json';
import categoryFilters from './filtros-categorias.json';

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
 *   hierarchy: Array<{ key: 'category' | 'family', title: string, value: string | null,
 *     options: Array<{ label: string, count: number, href: string, selected: boolean }> }>,
 *   products: Array<object>,
 * }>} null si el slug no existe.
 */
export async function getListing({ category = null, family = null } = {}) {
  const { data } = await loadCatalog();
  const all = data.products;
  const crumbs = [{ label: 'Inicio', href: '/' }];
  const macros = ordered(countBy(all, 'macro'), names.macro);
  // Jerarquía para el panel de filtros de Tablet y Mobile (filter/menu-row, como Macroled): Familia (Macro_Familia)
  // y, dentro de una, Subfamilia (Familia). Cada nivel con su valor actual y todas sus opciones.
  const categoryLevel = (macroCode) => ({
    key: 'category',
    title: 'Familia',
    value: macroCode ? macroName(macroCode) : null,
    options: macros.map((m) => ({ label: macroName(m.code), count: m.count, href: familyHref(skuToSlug(m.code)), selected: m.code === macroCode })),
  });
  const familyLevel = (macroCode, inMacro, famCode) => ({
    key: 'family',
    title: 'Subfamilia',
    value: famCode ? familyName(famCode) : null,
    options: ordered(countBy(inMacro, 'family'), names.familia).map((f) => ({
      label: familyName(f.code), count: f.count, href: familyHref(skuToSlug(macroCode), skuToSlug(f.code)), selected: f.code === famCode,
    })),
  });

  if (!category) {
    return {
      level: 'all',
      title: 'Productos',
      breadcrumbs: [...crumbs, { label: 'Productos' }],
      nav: { title: 'Familia', options: macros.map((m) => ({ label: macroName(m.code), count: m.count, href: familyHref(skuToSlug(m.code)) })) },
      filters: [],
      hierarchy: [categoryLevel(null)],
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
      // Filtros de la categoría: lista fija y PROVISORIA (filtros-categorias.json), solo los que tienen más de un valor.
      filters: (categoryFilters[macroCode] ?? [])
        .filter((key) => new Set(inMacro.map((p) => p.specs?.[key]).filter(Boolean)).size > 1)
        .map((key) => ({ key, label: data.labels[key] ?? key })),
      hierarchy: [categoryLevel(macroCode), familyLevel(macroCode, inMacro, null)],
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
    hierarchy: [categoryLevel(macroCode), familyLevel(macroCode, inMacro, famCode)],
    products: inFamily.map(item),
  };
}

const valueOf = (p, key) => (key === TYPE_FILTER ? p.subfamily : p.specs?.[key]) ?? null;

/** Opciones de «Ordenar por» (Figma, results/toolbar). «Más relevantes» solo con texto buscado. */
export const SORTS = [
  { value: 'relevancia', label: 'Más relevantes', needsQuery: true },
  { value: 'recomendados', label: 'Recomendados' },
  { value: 'codigo-asc', label: 'Código A–Z' },
  { value: 'codigo-desc', label: 'Código Z–A' },
];

// Búsqueda dentro del nivel (PROVISORIO hasta Typesense): sin mayúsculas ni tildes; todas las palabras tienen que
// aparecer en el código o en la descripción.
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const words = (q) => norm(q).split(/\s+/).filter(Boolean);
const matchesQuery = (p, terms) => {
  if (!terms.length) return true;
  const hay = `${norm(p.sku)} ${norm(p.description)}`;
  return terms.every((t) => hay.includes(t));
};
// Relevancia: código que empieza igual, código que lo contiene, descripción (como src/data/buscar.js).
const relevance = (p, q) => {
  const sku = norm(p.sku);
  const nq = norm(q).trim();
  if (sku.startsWith(nq)) return 0;
  if (sku.includes(nq)) return 1;
  return 2;
};

/**
 * Aplica la selección de filtros y cuenta cada opción.
 * Entre opciones de un mismo filtro es «o»; entre filtros, «y». El conteo de una opción es cuántos productos habría
 * si se la sumara (sin contar la selección de su propio filtro), así una opción sin resultados queda en 0
 * (Figma: deshabilitada, no oculta).
 * @param {{ filters: Array<{ key, label }>, products: Array<object> }} listing
 * @param {Record<string, string[]>} selection valores elegidos por clave de filtro
 * @param {{ query?: string, sort?: string }} [options] texto buscado dentro del nivel y orden (SORTS)
 * @returns {{ products: Array<object>, groups: Array<{ key, label, options: Array<{ value, count, selected }> }>, applied: Array<{ key, value }> }}
 */
export function applyFilters(listing, selection = {}, { query = '', sort = 'recomendados' } = {}) {
  const terms = words(query);
  const base = terms.length ? listing.products.filter((p) => matchesQuery(p, terms)) : listing.products;
  const active = listing.filters.filter((f) => selection[f.key]?.length);
  const match = (p, except) => active.every((f) => f.key === except || selection[f.key].includes(valueOf(p, f.key)));
  let products = base.filter((p) => match(p));
  if (sort === 'codigo-asc' || sort === 'codigo-desc') {
    products = [...products].sort((a, b) => collator.compare(a.sku, b.sku) * (sort === 'codigo-desc' ? -1 : 1));
  } else if (sort === 'relevancia' && terms.length) {
    products = products.map((p, i) => [p, relevance(p, query), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(([p]) => p);
  }

  const groups = listing.filters.map((f) => {
    // Las opciones son las del nivel (no desaparecen al buscar); los conteos, los de lo buscado.
    const values = new Set(listing.products.map((p) => valueOf(p, f.key)).filter(Boolean));
    const pool = base.filter((p) => match(p, f.key));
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
