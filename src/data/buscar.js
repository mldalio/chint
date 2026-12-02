// Buscador del sitio (autocompletado del navbar, flujo 406:1261). Único acceso a la búsqueda (AGENTS.md · Datos).
// Hoy filtra el JSON de la demo en el navegador; con Typesense será una consulta `q` sobre la colección con la
// search-only key. La interfaz (searchProducts y searchResults) no cambia.
import { loadCatalog, familyName, macroName, groupRows, productCard } from './productos.js';
import { skuToSlug } from './slug.js';
import names from './nombres-familias.json';

/** Minúsculas y sin tildes, para comparar «contactor» con «CONTACTÓR». */
const normalize = (s) => (s ?? '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

let index;
async function getIndex() {
  index ??= loadCatalog().then(({ data }) => data.products.map((p) => {
    const macro = p.macro ? macroName(p.macro) : null;
    const family = p.family ? familyName(p.family) : null;
    return {
      p,
      sku: normalize(p.sku),
      // Lo que el producto «es»: la descripción de la base empieza por el tipo («CONTACTOR CHINT NXC-25…»).
      head: normalize(p.description),
      fam: normalize(family),
      text: normalize([p.sku, p.description, macro, family, p.subfamily, ...(p.pills ?? [])].join(' ')),
      // Meta de search/suggestion: «Comando motor · Contactores · 25 A» (familia · subfamilia · datos que la distinguen).
      meta: [macro, family, ...(p.pills ?? [])].filter(Boolean).join(' · '),
    };
  }));
  return index;
}

/**
 * Productos que coinciden con el texto buscado, primero los de código más parecido.
 * @param {string} query texto escrito en la barra
 * @param {{ limit?: number }} [options]
 * @returns {Promise<{ query: string, total: number, items: Array<{ sku, slug, title, meta, image }> }>}
 */
export async function searchProducts(query, { limit = 4 } = {}) {
  const q = normalize(query).trim();
  if (!q) return { query: '', total: 0, items: [] };
  const words = q.split(/\s+/);
  // Orden: código que empieza igual · código que lo contiene · familia que empieza igual · descripción que empieza igual
  // (el tipo de producto) · alguna palabra en el código · el resto.
  const rank = (e) => (e.sku.startsWith(q) ? 0 : e.sku.includes(q) ? 1 : e.fam.startsWith(q) ? 2 : e.head.startsWith(q) ? 3 : words.some((w) => e.sku.includes(w)) ? 4 : 5);
  const matches = (await getIndex())
    .filter((e) => words.every((w) => e.text.includes(w)))
    .map((e) => ({ e, r: rank(e) }))
    .sort((a, b) => a.r - b.r || a.e.p.sku.localeCompare(b.e.p.sku, 'es', { numeric: true }));
  return {
    query: query.trim(),
    total: matches.length,
    items: matches.slice(0, limit).map(({ e }) => ({ sku: e.p.sku, slug: e.p.slug, title: e.p.sku, meta: e.meta, image: e.p.image })),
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

const find = (all, q) => {
  const nq = normalize(q).trim();
  if (!nq) return [];
  const words = nq.split(/\s+/);
  const rank = (e) => (e.sku.startsWith(nq) ? 0 : e.sku.includes(nq) ? 1 : e.fam.startsWith(nq) ? 2 : e.head.startsWith(nq) ? 3 : words.some((w) => e.sku.includes(w)) ? 4 : 5);
  return all.filter((e) => words.every((w) => e.text.includes(w)))
    .map((e) => ({ e, r: rank(e) }))
    .sort((a, b) => a.r - b.r || collator.compare(a.e.p.sku, b.e.p.sku))
    .map(({ e }) => e);
};

/**
 * «¿Quisiste decir …?»: el código recortado desde el final hasta que hay resultados («NXZ-999-X» → «NXZ-999»), como
 * en Descargas. PROVISORIO hasta Typesense (que corrige errores de tipeo con num_typos).
 */
function suggest(all, query) {
  let q = query.trim();
  while (/[\s\-/.]/.test(q)) {
    q = q.replace(/[\s\-/.]+[^\s\-/.]*$/, '').trim();
    if (q.length < 2) return [];
    if (find(all, q).length) return [q];
  }
  return [];
}

/**
 * Resultados de la búsqueda del sitio.
 * Productos: los que coinciden con el texto, filtrables por familia (Macro_Familia, varias: «o»).
 * Relacionados: PROVISORIO (accesorios-inferidos.json, decisión 2026-12-01). Accesorios de los productos encontrados
 * que no están entre ellos, agrupados por tipo como en la ficha (máximo 2 chips por fila).
 * @param {{ query?: string, families?: string[], sort?: string }} options families: slugs de Macro_Familia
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
  const [all, { acc, bySku }] = await Promise.all([getIndex(), loadCatalog()]);
  const base = find(all, query);

  // Familias con resultados (más las elegidas), en el orden del mega menú.
  const counts = new Map();
  for (const e of base) if (e.p.macro) counts.set(e.p.macro, (counts.get(e.p.macro) ?? 0) + 1);
  const order = Object.keys(names.macro ?? {});
  const rank = (code) => (order.includes(code) ? order.indexOf(code) : order.length);
  const facet = [...counts].map(([code, count]) => ({ value: skuToSlug(code), label: macroName(code), count, code }));
  for (const slug of families) {
    if (facet.some((f) => f.value === slug)) continue;
    const code = all.find((e) => e.p.macro && skuToSlug(e.p.macro) === slug)?.p.macro;
    if (code) facet.push({ value: slug, label: macroName(code), count: 0, code });
  }
  facet.sort((a, b) => rank(a.code) - rank(b.code) || b.count - a.count);
  const chosen = new Set(facet.filter((f) => families.includes(f.value)).map((f) => f.code));

  let list = chosen.size ? base.filter((e) => chosen.has(e.p.macro)) : base;
  if (sort === 'codigo-asc' || sort === 'codigo-desc') {
    list = [...list].sort((a, b) => collator.compare(a.p.sku, b.p.sku) * (sort === 'codigo-desc' ? -1 : 1));
  }

  // Relacionados: accesorios de los productos encontrados (sin repetir y sin los que ya están en Productos).
  const found = new Set(list.map((e) => e.p.sku));
  const seen = new Set();
  const accessories = [];
  for (const e of list) {
    for (const s of acc?.accesoriosPorProducto?.[e.p.sku] ?? []) {
      if (found.has(s) || seen.has(s)) continue;
      seen.add(s);
      const a = bySku.get(s);
      if (a) accessories.push({ ...productCard(a), group: acc?.grupos?.[s]?.group ?? a.subfamily, tags: acc?.grupos?.[s]?.tags ?? [] });
    }
  }

  return {
    products: list.map(({ p }) => ({ sku: p.sku, slug: p.slug, description: p.description, image: p.image, pills: p.pills ?? [] })),
    families: facet.map(({ value, label, count }) => ({ value, label, count, selected: families.includes(value) })),
    applied: facet.filter((f) => families.includes(f.value)).map(({ value, label }) => ({ value, label })),
    related: groupRows(accessories, (r) => r.group),
    relatedCount: accessories.length,
    suggestions: !base.length && query.trim() ? suggest(all, query) : [],
  };
}
