// Buscador del sitio (autocompletado del navbar, flujo 406:1261, y 03 Buscador y resultados). Único acceso a la
// búsqueda (AGENTS.md · Datos). El texto se busca con catalogo.js · searchSkus (Typesense: q sobre query_by con
// tolerancia a errores de tipeo; fixture: coincidencia de palabras). La interfaz (searchProducts y searchResults) no
// cambia.
import { loadCatalog, searchSkus } from './catalogo.js';
import { groupRows, productCard } from './productos.js';
import { familyName, macroName } from './nombres.js';
import { skuToSlug } from './slug.js';
import names from './nombres-familias.json';

/** Meta de search/suggestion: «Comando motor · Contactores · 25 A» (categoría · familia · datos que la distinguen). */
const metaOf = (p) => [p.macro && macroName(p.macro), p.family && familyName(p.family, p.macro), ...(p.pills ?? [])].filter(Boolean).join(' · ');

/** Productos del catálogo para una lista de SKU, en el mismo orden (los que no están se omiten). */
const pick = (bySku, skus) => skus.map((s) => bySku.get(s)).filter(Boolean);

/**
 * Productos que coinciden con el texto buscado, en orden de relevancia.
 * @param {string} query texto escrito en la barra
 * @param {{ limit?: number }} [options]
 * @returns {Promise<{ query: string, total: number, items: Array<{ sku, slug, title, meta, image }> }>}
 */
export async function searchProducts(query, { limit = 4 } = {}) {
  const q = String(query ?? '').trim();
  if (!q) return { query: '', total: 0, items: [] };
  const [{ found, skus }, { bySku }] = await Promise.all([searchSkus(q, { limit }), loadCatalog()]);
  return {
    query: q,
    total: found,
    items: pick(bySku, skus).map((p) => ({ sku: p.sku, slug: p.slug, title: p.sku, meta: metaOf(p), image: p.image })),
  };
}

// ---------- Página de resultados (03 Buscador y resultados) ----------

/** Opciones de «Ordenar por» de los resultados: las de 04 Productos. */
export const RESULT_SORTS = [
  { value: 'relevancia', label: 'Más relevantes' },
  { value: 'codigo-asc', label: 'Código A–Z' },
  { value: 'codigo-desc', label: 'Código Z–A' },
];

const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });

/**
 * «¿Quisiste decir …?»: el código recortado desde el final hasta que hay resultados («NXZ-999-X» → «NXZ-999»), como
 * en Descargas. Typesense ya corrige errores de tipeo; esto cubre los códigos con una variante que no existe.
 */
async function suggest(query) {
  let q = query.trim();
  while (/[\s\-/.]/.test(q)) {
    q = q.replace(/[\s\-/.]+[^\s\-/.]*$/, '').trim();
    if (q.length < 2) return [];
    if ((await searchSkus(q, { limit: 1 })).found) return [q];
  }
  return [];
}

/**
 * Resultados de la búsqueda del sitio.
 * Productos: los que coinciden con el texto, filtrables por familia (macro_familia, varias: «o»).
 * Relacionados: PROVISORIO (accesorios-inferidos.json, decisión 2026-12-01). Accesorios de los productos encontrados
 * que no están entre ellos, agrupados por tipo como en la ficha (máximo 2 chips por fila).
 * @param {{ query?: string, families?: string[], sort?: string }} options families: slugs de macro_familia
 * @returns {Promise<{
 *   products: Array<{ sku, slug, description, image, pills }>,
 *   families: Array<{ value: string, label: string, count: number, selected: boolean }>,
 *   applied: Array<{ value: string, label: string }>,
 *   related: Array<{ title: string, items: Array<object> }>,
 *   relatedCount: number,
 *   suggestions: string[],
 * }>}
 */
export async function searchResults({ query = '', families = [], sort = 'relevancia' } = {}) {
  const [{ skus }, { products: all, acc, bySku }] = await Promise.all([searchSkus(query), loadCatalog()]);
  const base = pick(bySku, skus);

  // Familias con resultados (más las elegidas), en el orden del mega menú.
  const counts = new Map();
  for (const p of base) if (p.macro) counts.set(p.macro, (counts.get(p.macro) ?? 0) + 1);
  const order = Object.keys(names.macro ?? {});
  const rank = (code) => (order.includes(code) ? order.indexOf(code) : order.length);
  const facet = [...counts].map(([code, count]) => ({ value: skuToSlug(code), label: macroName(code), count, code }));
  for (const slug of families) {
    if (facet.some((f) => f.value === slug)) continue;
    const code = all.find((p) => p.macro && skuToSlug(p.macro) === slug)?.macro;
    if (code) facet.push({ value: slug, label: macroName(code), count: 0, code });
  }
  facet.sort((a, b) => rank(a.code) - rank(b.code) || b.count - a.count);
  const chosen = new Set(facet.filter((f) => families.includes(f.value)).map((f) => f.code));

  let list = chosen.size ? base.filter((p) => chosen.has(p.macro)) : base;
  if (sort === 'codigo-asc' || sort === 'codigo-desc') {
    list = [...list].sort((a, b) => collator.compare(a.sku, b.sku) * (sort === 'codigo-desc' ? -1 : 1));
  }

  // Relacionados: accesorios de los productos encontrados (sin repetir y sin los que ya están en Productos).
  // PROVISORIO (accesorios-inferidos.json). REEMPLAZO: compatible_con y grupo_accesorio de Typesense.
  const found = new Set(list.map((p) => p.sku));
  const seen = new Set();
  const accessories = [];
  for (const p of list) {
    for (const s of acc?.accesoriosPorProducto?.[p.sku] ?? []) {
      if (found.has(s) || seen.has(s)) continue;
      seen.add(s);
      const a = bySku.get(s);
      if (a) accessories.push({ ...productCard(a), group: acc?.grupos?.[s]?.group ?? a.subfamily, tags: acc?.grupos?.[s]?.tags ?? [] });
    }
  }

  return {
    products: list.map((p) => ({ sku: p.sku, slug: p.slug, description: p.description, image: p.image, pills: p.pills ?? [] })),
    families: facet.map(({ value, label, count }) => ({ value, label, count, selected: families.includes(value) })),
    applied: facet.filter((f) => families.includes(f.value)).map(({ value, label }) => ({ value, label })),
    related: groupRows(accessories, (r) => r.group),
    relatedCount: accessories.length,
    suggestions: !base.length && query.trim() ? await suggest(query) : [],
  };
}
