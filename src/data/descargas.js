// Datos de la página Descargas (05 Descargas, propuesta «Unificada»). Único acceso a los productos (AGENTS.md · Datos).
// Hoy lee el mismo JSON que la ficha (loadCatalog); con Typesense será una búsqueda `q` facetada por Macro_Familia,
// solo sobre los productos que tienen archivos. La interfaz no cambia:
//   getDownloadFamilies()            → «Explorá por familia»: categorías con productos que tienen descargas
//   searchDownloads({ query, family, sort }) → productos con descargas que cumplen la búsqueda, conteos por familia
//                                       y, si no hay ninguno, una búsqueda sugerida («¿Quisiste decir …?»)
// TODO (datos): la base solo tiene la ficha técnica (URL_Datasheet). Sin los demás tipos de archivo no hay filtros por
// tipo de documento, formato ni idioma (los que muestra Figma).
import { loadCatalog, macroName, familyName } from './productos.js';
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
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const words = (q) => norm(q).split(/\s+/).filter(Boolean);

// Orden de las familias: el de nombres-familias.json (Figma, mega menú); el resto por cantidad.
const ordered = (items) => {
  const order = Object.keys(names.macro ?? {});
  const rank = (code) => (order.includes(code) ? order.indexOf(code) : order.length);
  return [...items].sort((a, b) => rank(a.code) - rank(b.code) || b.count - a.count);
};

let index;
async function getIndex() {
  index ??= loadCatalog().then(({ data }) => data.products
    // Solo los productos con algún archivo para descargar.
    .filter((p) => p.datasheet)
    .map((p) => ({
      // Lo que usan card/product y la fila de la vista lista (como src/data/listado.js).
      item: { sku: p.sku, slug: p.slug, description: p.description, image: p.image, pills: p.pills ?? [] },
      macro: p.macro ?? null,
      sku: norm(p.sku),
      // Se busca por código, modelo (descripción) o familia (placeholder de Figma: «Buscá por código, modelo o familia»).
      text: norm([p.sku, p.description, p.macro && macroName(p.macro), p.family && familyName(p.family), p.subfamily].join(' ')),
    })));
  return index;
}

const countByMacro = (entries) => {
  const map = new Map();
  for (const e of entries) if (e.macro) map.set(e.macro, (map.get(e.macro) ?? 0) + 1);
  return ordered([...map].map(([code, count]) => ({ code, count })));
};

/**
 * Familias (Macro_Familia) que tienen productos con descargas, para card/family md.
 * @returns {Promise<Array<{ name: string, slug: string, href: string, count: number }>>} count = productos con descargas
 */
export async function getDownloadFamilies() {
  const all = await getIndex();
  return countByMacro(all).map(({ code, count }) => {
    const slug = skuToSlug(code);
    return { name: macroName(code), slug, href: downloadsFamilyHref(slug), count };
  });
}

const matches = (all, query) => {
  const terms = words(query);
  return terms.length ? all.filter((e) => terms.every((t) => e.text.includes(t))) : all;
};

/**
 * Búsqueda sugerida cuando no hay resultados: se recorta el código desde el final («NXC-25-220X» → «NXC-25»), como
 * pide la idea de Figma «Probá solo con el modelo, sin tensión ni variante».
 */
function suggest(all, query) {
  let q = query.trim();
  while (/[\s\-/.]/.test(q)) {
    q = q.replace(/[\s\-/.]+[^\s\-/.]*$/, '').trim();
    if (q.length < 2) return null;
    if (matches(all, q).length) return q;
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
  const all = await getIndex();
  const base = matches(all, query);
  const macros = countByMacro(all);
  const inQuery = new Map(countByMacro(base).map((m) => [m.code, m.count]));
  const families = macros.map((m) => ({
    value: skuToSlug(m.code),
    label: macroName(m.code),
    count: inQuery.get(m.code) ?? 0,
    selected: skuToSlug(m.code) === family,
  }));
  const chosen = families.find((f) => f.selected) ?? null;
  let list = chosen ? base.filter((e) => e.macro && skuToSlug(e.macro) === chosen.value) : base;

  const q = norm(query).trim();
  if (sort === 'codigo-asc' || sort === 'codigo-desc') {
    list = [...list].sort((a, b) => collator.compare(a.item.sku, b.item.sku) * (sort === 'codigo-desc' ? -1 : 1));
  } else if (q) {
    // Relevancia: código que empieza igual · código que lo contiene · el resto (como src/data/buscar.js).
    const rank = (e) => (e.sku.startsWith(q) ? 0 : e.sku.includes(q) ? 1 : 2);
    list = list.map((e, i) => [e, rank(e), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(([e]) => e);
  }

  return {
    products: list.map((e) => e.item),
    families,
    family: chosen ? { value: chosen.value, label: chosen.label } : null,
    suggestion: !list.length && query.trim() ? suggest(all, query) : null,
  };
}
