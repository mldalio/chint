// Datos del listado de productos (04 Productos). Único acceso a los productos (AGENTS.md · Datos).
// Los productos salen del catálogo (catalogo.js: Typesense o fixture). La interfaz no cambia:
//   getListing({ category, family }) → la página (título, migas, navegación, filtros y productos)
//   applyFilters(listing, selection, { query, sort }) → productos que cumplen la búsqueda y la selección, ordenados,
//                                                       y conteo de cada opción
// Niveles (decisión 2026-12-01, nota de Figma «Datos Macroled → CHINT»):
//   Productos (todas) → Categoría (macro_familia, p. ej. Riel DIN) → Familia (familia, p. ej. Disyuntor).
//   En Productos y en una categoría, la columna muestra el nivel siguiente (navegación).
// Filtros (typesense.config.js · facets): en cada nivel, los de atributos que tienen al menos 2 valores distintos y
// están cargados en al menos la mitad de los productos del nivel, sin aplicar lo elegido (catalogo.js ·
// visibleFilters). En una familia, tipo_subfamilia decide la navegación:
//   «Categoría»        → «Tipo de producto» (agrupar_como o sub_familia; se elige uno, entra con el primero) y los
//                        filtros de ese tipo.
//   «Filtros» o vacío  → solo filtros de atributos; las subfamilias no se muestran.
import { loadCatalog, getLabels, visibleFilters, subfamilyIsFilter, searchSkus, ATTRIBUTE_FILTERS } from './catalogo.js';
import { suggest } from './buscar.js';
import { familyName, macroName } from './nombres.js';
import { familyHref } from './familias.js';
import { skuToSlug } from './slug.js';
import names from './nombres-familias.json';

/** Clave del filtro «Tipo de producto» (subfamilias «Categoría» de una familia). */
export const TYPE_FILTER = 'subfamily';
/**
 * Clave del filtro «Variante»: la subfamilia de la base cuando distingue productos que ningún atributo distingue
 * (el tamaño de un fusible, el calibre de un accesorio). Se llamaba «Subfamilia», igual que el
 * nivel de arriba, y en el panel salían dos (2026-12-30). TODO (equipo): confirmar el nombre visible.
 */
export const SUBFAMILY_FILTER = 'sub_familia';
const SUBFAMILY_LABEL = 'Variante';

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
// pills: PROVISORIO (decisión 2026-12-01), valores de los filtros de la subfamilia, hasta 3.
const item = (p) => ({
  sku: p.sku,
  slug: p.slug,
  description: p.description,
  image: p.image,
  pills: p.pills ?? [],
  subfamily: p.subfamily,
  family: p.family,
  series: p.series,
  type: p.type,
  attrs: p.attrs,
  isNew: p.isNew,
});

/**
 * Página del listado para un nivel.
 * @param {{ category?: string, family?: string, query?: string }} where slugs de Macro_Familia y Familia (docs/urls.md).
 *   query (solo en Productos, sin categoría): resultados de la búsqueda del sitio (Typesense, con tolerancia a errores);
 *   el listado es el mismo de Productos con solo lo encontrado, en orden de relevancia (decisión 2026-12-09).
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
export async function getListing({ category = null, family = null, query = '' } = {}) {
  const [{ products: all, families, bySku }, labels] = await Promise.all([loadCatalog(), getLabels()]);
  const attributeFilters = (list) => visibleFilters(list).map((key) => ({ key, label: labels[key] ?? key }));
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
    value: famCode ? familyName(famCode, macroCode) : null,
    options: ordered(countBy(inMacro, 'family'), names.familia).map((f) => ({
      label: familyName(f.code, macroCode), count: f.count, href: familyHref(skuToSlug(macroCode), skuToSlug(f.code)), selected: f.code === famCode,
    })),
  });

  const q = String(query ?? '').trim();
  if (!category && q) {
    const found = (await searchSkus(q)).skus.map((s) => bySku.get(s)).filter(Boolean);
    const inFound = ordered(countBy(found, 'macro'), names.macro);
    const withQuery = (href) => `${href}?q=${encodeURIComponent(q)}`;
    return {
      level: 'all',
      query: q,
      title: `Resultados para «${q}»`,
      breadcrumbs: [...crumbs, { label: 'Productos', href: '/productos' }, { label: 'Resultados' }],
      nav: { title: 'Familia', options: inFound.map((m) => ({ label: macroName(m.code), count: m.count, href: withQuery(familyHref(skuToSlug(m.code))) })) },
      filters: attributeFilters(found),
      hierarchy: [{ ...categoryLevel(null), options: inFound.map((m) => ({ label: macroName(m.code), count: m.count, href: withQuery(familyHref(skuToSlug(m.code))), selected: false })) }],
      products: found.map(item),
      suggestions: found.length ? [] : await suggest(q),
    };
  }

  if (!category) {
    return {
      level: 'all',
      title: 'Productos',
      breadcrumbs: [...crumbs, { label: 'Productos' }],
      nav: { title: 'Familia', options: macros.map((m) => ({ label: macroName(m.code), count: m.count, href: familyHref(skuToSlug(m.code)) })) },
      filters: attributeFilters(all),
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
      nav: { title: 'Subfamilia', options: fams.map((f) => ({ label: familyName(f.code, macroCode), count: f.count, href: familyHref(category, skuToSlug(f.code)) })) },
      filters: attributeFilters(inMacro),
      hierarchy: [categoryLevel(macroCode), familyLevel(macroCode, inMacro, null)],
      products: inMacro.map(item),
    };
  }

  const famCode = inMacro.find((p) => p.family && skuToSlug(p.family) === family)?.family;
  if (!famCode) return null;
  const inFamily = inMacro.filter((p) => p.family === famCode);
  const info = families.get(famCode) ?? { filters: [], types: false };
  return {
    level: 'family',
    title: familyName(famCode, macroCode),
    breadcrumbs: [...crumbs, { label: macroName(macroCode), href: familyHref(category) }, { label: familyName(famCode, macroCode) }],
    nav: null,
    // «Tipo de producto» primero (Figma, Accesorios Riel DIN), solo en familias «Categoría»; después los de atributos.
    // TODO (componente): la regla pide que en «Categoría» los filtros aparezcan después de elegir el tipo. La lista
    // de filtros es fija por listado (products-page arma los grupos una vez), así que se muestran desde el principio
    // los que aparecen en alguno de los tipos; las opciones sin productos para el tipo elegido quedan deshabilitadas.
    // Son los filtros posibles de la familia; cuáles se muestran depende de lo elegido (filterKeys).
    filters: [
      ...(info.types ? [{ key: TYPE_FILTER, label: 'Tipo de producto' }] : []),
      { key: SUBFAMILY_FILTER, label: SUBFAMILY_LABEL },
      ...ATTRIBUTE_FILTERS.map((key) => ({ key, label: labels[key] ?? key })),
    ],
    scope: { navigation: info.navigation, types: info.types },
    hierarchy: [categoryLevel(macroCode), familyLevel(macroCode, inMacro, famCode)],
    products: inFamily.map(item),
  };
}

// Memo por listado (audit 2026-12-23): la página pide lo mismo varias veces por clic (filtros, chips, grilla) y
// filterKeys corre dentro de cleanSelection y de applyFilters. Cada listado guarda sus últimos resultados; quien los
// recibe no los modifica.
const memo = new WeakMap();
const MEMO_SIZE = 32;
const cached = (listing, key, compute) => {
  let m = memo.get(listing);
  if (!m) memo.set(listing, (m = new Map()));
  if (!m.has(key)) {
    if (m.size >= MEMO_SIZE) m.delete(m.keys().next().value);
    m.set(key, compute());
  }
  return m.get(key);
};
const selectionKey = (selection) => JSON.stringify(Object.keys(selection).sort().map((k) => [k, selection[k]]));

const valueOf = (p, key) => (key === TYPE_FILTER ? p.type : key === SUBFAMILY_FILTER ? p.subfamily : p.attrs?.[key]) ?? null;

/**
 * Productos a los que se aplican los filtros de atributos y de subfamilia. En una familia «Categoría» con varios
 * tipos son los del tipo elegido (con uno, los de esos tipos); en el resto, todos los del listado.
 * @returns {null | object[]} null si todavía no hay tipo elegido (solo se muestra «Tipo de producto»)
 */
function scopeProducts(listing, selection) {
  if (!listing.scope?.types || listing.scope.navigation !== 'category') return listing.products;
  const types = selection[TYPE_FILTER] ?? [];
  return types.length ? listing.products.filter((p) => types.includes(p.type)) : listing.products;
}

/**
 * Claves de los filtros que se muestran con la selección actual.
 *   Productos y categoría: los de listing.filters, fijos.
 *   Familia «Filtros»: los de atributos de la familia (≥ 2 valores, cargados en ≥ 50 %) y, si la subfamilia distingue
 *     algo que ningún atributo distingue, «Variante».
 *   Familia «Categoría»: «Tipo de producto» (de elección única, siempre uno elegido: cleanSelection pone el primero) y,
 *     debajo, lo mismo que arriba pero para los productos de ese tipo (así «Polos» no aparece en un relé que no se
 *     distingue por polos).
 * @returns {string[]}
 */
export function filterKeys(listing, selection = {}) {
  if (!listing.scope) return listing.filters.map((f) => f.key);
  return cached(listing, `keys:${selectionKey(selection)}`, () => computeFilterKeys(listing, selection));
}

function computeFilterKeys(listing, selection) {
  const pool = scopeProducts(listing, selection);
  const typeKey = listing.scope.types ? [TYPE_FILTER] : [];
  const attrs = visibleFilters(pool);
  return [...typeKey, ...(subfamilyIsFilter(pool, attrs) ? [SUBFAMILY_FILTER] : []), ...attrs];
}

/** Valores de un filtro que se ofrecen con la selección actual: los de su alcance (el tipo, para los demás filtros). */
function optionValues(listing, selection, key) {
  const pool = key === TYPE_FILTER ? listing.products : scopeProducts(listing, selection);
  return new Set(pool.map((p) => valueOf(p, key)).filter(Boolean));
}

/**
 * Quita de la selección lo que ya no se muestra: filtros que desaparecieron (se cambió el tipo) y valores que el
 * alcance actual no tiene. Devuelve la misma selección si no hay nada que quitar.
 */
export function cleanSelection(listing, selection = {}) {
  const single = singleType(listing, selection);
  let changed = single !== selection;
  const visible = new Set(filterKeys(listing, single));
  const next = {};
  for (const [key, values] of Object.entries(single)) {
    const valid = visible.has(key) ? values.filter((v) => optionValues(listing, single, key).has(v)) : [];
    if (valid.length !== values.length) changed = true;
    if (valid.length) next[key] = valid;
  }
  return changed ? next : selection;
}

/**
 * «Tipo de producto» (familia «Categoría» con varios tipos) es de elección única y siempre hay un tipo elegido: el de
 * la selección o, si no hay (o ya no existe), el primero de la lista (decisión 2026-12-09). Así los filtros de
 * atributos son siempre los de un solo tipo y no se mezclan. Con varios en la URL se queda el primero.
 */
function singleType(listing, selection) {
  if (!listing.scope?.types || listing.scope.navigation !== 'category') return selection;
  const types = [...optionValues(listing, selection, TYPE_FILTER)].sort(collator.compare);
  if (!types.length) return selection;
  const current = selection[TYPE_FILTER] ?? [];
  const chosen = current.find((v) => types.includes(v)) ?? types[0];
  return current.length === 1 && current[0] === chosen ? selection : { ...selection, [TYPE_FILTER]: [chosen] };
}

/** Opciones de «Ordenar por» (Figma, results/toolbar). «Más relevantes» solo con texto buscado. */
export const SORTS = [
  { value: 'relevancia', label: 'Más relevantes', needsQuery: true },
  { value: 'recomendados', label: 'Recomendados' },
  // Los nuevos primero, sin ocultar el resto (nuevo:desc); dentro de cada grupo queda el orden de Recomendados.
  { value: 'novedades', label: 'Novedades' },
  { value: 'codigo-asc', label: 'Código A–Z' },
  { value: 'codigo-desc', label: 'Código Z–A' },
];

// Búsqueda dentro del nivel: sin mayúsculas ni tildes; todas las palabras tienen que aparecer en alguno de los campos
// de query_by (descripción, código, subfamilia, familia, serie). Es local y no consulta Typesense porque
// applyFilters es sincrónica (la página la llama en cada tecla) y el nivel ya está cargado entero.
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const words = (q) => norm(q).split(/\s+/).filter(Boolean);
const matchesQuery = (p, terms) => {
  if (!terms.length) return true;
  const hay = norm([p.description, p.sku, p.subfamily, p.family, p.series].join(' '));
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
 * @returns {{ products: Array<object>, groups: Array<{ key, label, options: Array<{ value, count, selected }> }>, applied: Array<{ key, value }>, selection: object }}
 *   groups son solo los filtros que se muestran con esa selección (filterKeys); selection es la selección sin lo que ya no aplica.
 */
export function applyFilters(listing, selection = {}, { query = '', sort = 'recomendados' } = {}) {
  return cached(listing, `apply:${selectionKey(selection)}|${query}|${sort}`, () => computeFilters(listing, selection, query, sort));
}

function computeFilters(listing, selection, query, sort) {
  selection = cleanSelection(listing, selection);
  const terms = words(query);
  const base = terms.length ? listing.products.filter((p) => matchesQuery(p, terms)) : listing.products;
  const shown = filterKeys(listing, selection).map((key) => listing.filters.find((f) => f.key === key)).filter(Boolean);
  const active = shown.filter((f) => selection[f.key]?.length);
  const match = (p, except) => active.every((f) => f.key === except || selection[f.key].includes(valueOf(p, f.key)));
  let products = base.filter((p) => match(p));
  if (sort === 'codigo-asc' || sort === 'codigo-desc') {
    products = [...products].sort((a, b) => collator.compare(a.sku, b.sku) * (sort === 'codigo-desc' ? -1 : 1));
  } else if (sort === 'novedades') {
    products = [...products].sort((a, b) => Number(b.isNew) - Number(a.isNew));
  } else if (sort === 'relevancia' && terms.length) {
    products = products.map((p, i) => [p, relevance(p, query), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(([p]) => p);
  }

  const groups = shown.map((f) => {
    // Las opciones son las del alcance (no desaparecen al buscar); los conteos, los de lo buscado.
    const values = optionValues(listing, selection, f.key);
    // Los tipos se cuentan sin los otros filtros: cambiar de tipo no se bloquea por lo elegido en el tipo anterior.
    const pool = f.key === TYPE_FILTER ? base : base.filter((p) => match(p, f.key));
    // Una sola pasada por los productos para contar todas las opciones (antes, una pasada por opción).
    const counts = new Map();
    for (const p of pool) {
      const v = valueOf(p, f.key);
      if (v !== null) counts.set(v, (counts.get(v) ?? 0) + 1);
    }
    const options = [...values].sort(collator.compare).map((value) => ({
      value,
      count: counts.get(value) ?? 0,
      selected: Boolean(selection[f.key]?.includes(value)),
    }));
    return { key: f.key, label: f.label, options };
  });

  // El tipo de producto siempre está elegido: no es un filtro aplicado (sin chip ni cuenta en «Filtros»).
  const applied = shown.filter((f) => f.key !== TYPE_FILTER).flatMap((f) => (selection[f.key] ?? []).map((value) => ({ key: f.key, value })));
  return { products, groups, applied, selection };
}
