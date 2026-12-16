// Datos de la página Descargas (05 Descargas, propuesta «Unificada»). Único acceso a los productos (AGENTS.md · Datos).
// Los productos salen del catálogo (catalogo.js) y el texto se busca con searchSkus (Typesense o fixture), solo
// sobre los productos que tienen archivos. La interfaz no cambia:
//   getDownloadFamilies()            → «Explorá por familia»: categorías con productos que tienen descargas
//   searchDownloads({ query, family, sort }) → productos con descargas que cumplen la búsqueda, conteos por familia
//                                       y, si no hay ninguno, una búsqueda sugerida («¿Quisiste decir …?»)
// TODO (datos): la base solo tiene la ficha técnica (url_datasheet). Sin los demás tipos de archivo no hay filtros por
// tipo de documento, formato ni idioma (los que muestra Figma).
import { loadCatalog, searchSkus } from './catalogo.js';
import { macroName } from './productos.js';
import { getMenuFamilies } from './familias.js';
import { skuToSlug } from './slug.js';
import names from './nombres-familias.json';

/** URL de Descargas con una familia elegida (docs/urls.md). */
export const downloadsFamilyHref = (slug) => `/descargas?familia=${encodeURIComponent(slug)}`;

/** Opciones de «Ordenar por»: las de 04 Productos. «Más relevantes» solo con texto buscado. */
export const DOWNLOAD_SORTS = [
  { value: 'relevancia', label: 'Más relevantes', needsQuery: true },
  { value: 'codigo-asc', label: 'Código A–Z' },
  { value: 'codigo-desc', label: 'Código Z–A' },
];

const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });

// Orden de las familias: el de nombres-familias.json (Figma, mega menú); el resto por cantidad.
const ordered = (items) => {
  const order = Object.keys(names.macro ?? {});
  const rank = (code) => (order.includes(code) ? order.indexOf(code) : order.length);
  return [...items].sort((a, b) => rank(a.code) - rank(b.code) || b.count - a.count);
};

let index;
async function getIndex() {
  index ??= loadCatalog().then(({ products }) => {
    const entries = products
      // Solo los productos con algún archivo para descargar.
      .filter((p) => p.datasheet)
      .map((p) => ({
        // Lo que usan card/product y la fila de la vista lista (como src/data/listado.js).
        item: { sku: p.sku, slug: p.slug, description: p.description, image: p.image, pills: p.pills ?? [] },
        macro: p.macro ?? null,
      }));
    return { entries, bySku: new Map(entries.map((e) => [e.item.sku, e])) };
  });
  index.catch(() => { index = null; });
  return index;
}

const countByMacro = (entries) => {
  const map = new Map();
  for (const e of entries) if (e.macro) map.set(e.macro, (map.get(e.macro) ?? 0) + 1);
  return ordered([...map].map(([code, count]) => ({ code, count })));
};

/**
 * Familias (Macro_Familia) para «Explorá por familia» (card/family md). Salen del árbol del menú, que ya viaja en el
 * bundle: no se baja el catálogo para dibujar las cards (el estado inicial es solo nombre y cantidad).
 * TODO (datos): `count` es la cantidad de productos de la familia, no solo los que tienen ficha técnica.
 * @returns {Promise<Array<{ name: string, slug: string, href: string, count: number }>>}
 */
export async function getDownloadFamilies() {
  const macros = await getMenuFamilies();
  return macros.map(({ name, slug, count }) => ({ name, slug, href: downloadsFamilyHref(slug), count }));
}

/** Productos con descargas que coinciden con el texto, en orden de relevancia; sin texto, todos. */
const matches = async ({ entries, bySku }, query) => {
  if (!String(query ?? '').trim()) return entries;
  const { skus } = await searchSkus(query);
  return skus.map((s) => bySku.get(s)).filter(Boolean);
};

/**
 * Búsqueda sugerida cuando no hay resultados: se recorta el código desde el final («NXC-25-220X» → «NXC-25»), como
 * pide la idea de Figma «Probá solo con el modelo, sin tensión ni variante».
 */
async function suggest(index, query) {
  let q = query.trim();
  while (/[\s\-/.]/.test(q)) {
    q = q.replace(/[\s\-/.]+[^\s\-/.]*$/, '').trim();
    if (q.length < 2) return null;
    if ((await matches(index, q)).length) return q;
  }
  return null;
}

/**
 * Productos con descargas para la búsqueda y la familia elegidas.
 * @param {{ query?: string, family?: string | null, sort?: string }} options family: slug de Macro_Familia
 * @returns {Promise<{
 *   products: Array<{ sku, slug, description, image, pills }>,
 *   families: Array<{ value: string, label: string, count: number, selected: boolean }>,
 *   family: null | { value: string, label: string },
 *   suggestion: string | null,
 * }>} families: conteos con el texto buscado (una familia sin resultados queda en 0, no se oculta)
 */
export async function searchDownloads({ query = '', family = null, sort = 'relevancia' } = {}) {
  const index = await getIndex();
  const base = await matches(index, query);
  const macros = countByMacro(index.entries);
  const inQuery = new Map(countByMacro(base).map((m) => [m.code, m.count]));
  const families = macros.map((m) => ({
    value: skuToSlug(m.code),
    label: macroName(m.code),
    count: inQuery.get(m.code) ?? 0,
    selected: skuToSlug(m.code) === family,
  }));
  const chosen = families.find((f) => f.selected) ?? null;
  let list = chosen ? base.filter((e) => e.macro && skuToSlug(e.macro) === chosen.value) : base;

  // Con texto, el orden de relevancia es el de la búsqueda (searchSkus).
  if (sort === 'codigo-asc' || sort === 'codigo-desc') {
    list = [...list].sort((a, b) => collator.compare(a.item.sku, b.item.sku) * (sort === 'codigo-desc' ? -1 : 1));
  }

  return {
    products: list.map((e) => e.item),
    families,
    family: chosen ? { value: chosen.value, label: chosen.label } : null,
    suggestion: !list.length && query.trim() ? await suggest(index, query) : null,
  };
}
