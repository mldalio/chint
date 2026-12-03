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
 * Todos los documentos de una búsqueda: la primera página dice cuántos hay y el resto se pide en paralelo.
 * @returns {Promise<{ found: number, documents: object[] }>} documentos en el orden de Typesense
 */
export async function searchAll(params) {
  const first = await search({ ...params, per_page: MAX_PER_PAGE, page: 1 });
  const pages = Math.ceil(first.found / MAX_PER_PAGE);
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => search({ ...params, per_page: MAX_PER_PAGE, page: i + 2 })));
  return { found: first.found, documents: [first, ...rest].flatMap((r) => r.hits.map((h) => h.document)) };
}

/** Valor para filter_by entre comillas invertidas (los SKU llevan espacios, `/` y paréntesis). */
export const quote = (value) => `\`${String(value).replace(/`/g, '')}\``;

export { MAX_PER_PAGE };
