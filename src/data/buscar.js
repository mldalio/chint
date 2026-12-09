// Buscador del sitio (autocompletado del navbar, flujo 406:1261, y «¿Quisiste decir?» de los resultados). Único acceso a la
// búsqueda (AGENTS.md · Datos). El texto se busca con catalogo.js · searchSkus (Typesense: q sobre query_by con
// tolerancia a errores de tipeo; fixture: coincidencia de palabras). La interfaz (searchProducts) no
// cambia.
import { loadCatalog, searchSkus } from './catalogo.js';
import { familyName, macroName } from './nombres.js';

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

// ---------- Resultados (la página es 04 Productos con ?q=: listado.js · getListing) ----------

/**
 * «¿Quisiste decir …?»: el código recortado desde el final hasta que hay resultados («NXZ-999-X» → «NXZ-999»), como
 * en Descargas. Typesense ya corrige errores de tipeo; esto cubre los códigos con una variante que no existe.
 */
export async function suggest(query) {
  let q = query.trim();
  while (/[\s\-/.]/.test(q)) {
    q = q.replace(/[\s\-/.]+[^\s\-/.]*$/, '').trim();
    if (q.length < 2) return [];
    if ((await searchSkus(q, { limit: 1 })).found) return [q];
  }
  return [];
}
