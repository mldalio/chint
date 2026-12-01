// Buscador del sitio (autocompletado del navbar, flujo 406:1261). Único acceso a la búsqueda (AGENTS.md · Datos).
// Hoy filtra el JSON de la demo en el navegador; con Typesense será una consulta `q` sobre la colección con la
// search-only key. La interfaz (searchProducts) no cambia.
import { loadCatalog, familyName, macroName } from './productos.js';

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
