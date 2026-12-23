// Cliente mínimo de Typesense: solo búsquedas, con la search key de typesense.config.js.
// La key va como parámetro de la URL (x-typesense-api-key) para que el GET sea simple y no dispare un preflight CORS.
import { typesense as cfg } from './typesense.config.js';

const endpoint = () => `${cfg.protocol}://${cfg.host}:${cfg.port}/collections/${encodeURIComponent(cfg.collection)}/documents/search`;

/** Máximo de documentos por página que acepta Typesense. */
const MAX_PER_PAGE = 250;

/**
 * Una búsqueda. Los parámetros son los de la API de Typesense (q, query_by, filter_by, include_fields, per_page…).
 * @returns {Promise<{ found: number, hits: Array<{ document: object }> }>}
 */
export async function search(params) {
  const url = new URL(endpoint());
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null) url.searchParams.set(k, v);
  url.searchParams.set('x-typesense-api-key', cfg.searchKey);
  const r = await fetch(url);
  if (!r.ok) throw new Error(`[chint] Typesense respondió ${r.status} (${cfg.collection})`);
  return r.json();
}

/**
 * Todos los documentos de una búsqueda, en páginas de MAX_PER_PAGE.
 * Con `expected` (cuántos había la vez anterior) se piden todas las páginas a la vez, sin esperar a la primera para
 * saber cuántas son; si ahora hay más, se piden las que faltan. Sin `expected`, la primera página dice cuántas pedir.
 * @param {object} params
 * @param {{ expected?: number }} [options]
 * @returns {Promise<{ found: number, documents: object[] }>} documentos en el orden de Typesense
 */
export async function searchAll(params, { expected = 0 } = {}) {
  const page = (n) => search({ ...params, per_page: MAX_PER_PAGE, page: n });
  const guessed = Math.max(1, Math.ceil(expected / MAX_PER_PAGE));
  const results = await Promise.all(Array.from({ length: guessed }, (_, i) => page(i + 1)));
  const pages = Math.ceil(results[0].found / MAX_PER_PAGE);
  if (pages > guessed) results.push(...await Promise.all(Array.from({ length: pages - guessed }, (_, i) => page(guessed + i + 1))));
  return { found: results[0].found, documents: results.slice(0, Math.max(1, pages)).flatMap((r) => r.hits.map((h) => h.document)) };
}

/** Valor para filter_by entre comillas invertidas (los SKU llevan espacios, `/` y paréntesis). */
export const quote = (value) => `\`${String(value).replace(/`/g, '')}\``;

export { MAX_PER_PAGE };
