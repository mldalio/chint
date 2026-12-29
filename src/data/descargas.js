// Datos de la página Descargas (05 Descargas, propuesta «Unificada»). Único acceso a los productos (AGENTS.md · Datos).
// Los productos salen del catálogo (catalogo.js) y el texto se busca con searchSkus (Typesense o fixture), solo
// sobre los productos que tienen archivos. La interfaz no cambia:
//   getDownloadFamilies()            → «Explorá por familia»: categorías con productos que tienen descargas
//   searchDownloads({ query, family, sort }) → productos con descargas que cumplen la búsqueda, conteos por familia
//                                       y, si no hay ninguno, una búsqueda sugerida («¿Quisiste decir …?»)
// La ficha técnica se genera al descargar (ficha-tecnica.js), así que todos los productos tienen archivo.
// Sin los demás tipos (catálogo, manual, certificados, CAD) no hay filtros por tipo, formato ni idioma (los de Figma).
import { loadCatalog, searchSkus } from './catalogo.js';
import { macroName } from './productos.js';
import { familyName } from './nombres.js';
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
  index ??= loadCatalog().then(({ products, families }) => {
    const entries = products
      .map((p) => ({
        // Lo que usan card/product y la fila de la vista lista (como src/data/listado.js).
        item: { sku: p.sku, slug: p.slug, description: p.description, image: p.image, pills: p.pills ?? [] },
        macro: p.macro ?? null,
        family: p.family ?? null,
        type: p.type ?? null,
      }));
    return { entries, families, bySku: new Map(entries.map((e) => [e.item.sku, e])) };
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
 * Niveles elegidos sobre lo encontrado: familia (Macro_Familia), subfamilia (Familia) y tipo de producto, los tres de
 * 04 Productos. Un nivel que no corresponde al anterior se ignora. Las cantidades cuentan lo encontrado con el texto.
 */
function scope(index, base, { family = null, subfamily = null, productType = null, sort = 'relevancia' }) {
  const counts = (list, key) => {
    const map = new Map();
    for (const e of list) if (e[key]) map.set(e[key], (map.get(e[key]) ?? 0) + 1);
    return map;
  };
  const inQuery = counts(base, 'macro');
  const families = countByMacro(index.entries).map((m) => ({
    value: skuToSlug(m.code),
    label: macroName(m.code),
    count: inQuery.get(m.code) ?? 0,
    code: m.code,
  }));
  const macro = families.find((f) => f.value === family) ?? null;
  let list = macro ? base.filter((e) => e.macro === macro.code) : base;

  // Sin familia elegida se listan todas las subfamilias, en el orden de sus familias: elegir una completa la familia
  // (familyValue). Los nombres repetidos en más de una familia llevan la familia detrás.
  const famOrder = Object.keys(names.familia ?? {});
  const rank = (code) => (famOrder.includes(code) ? famOrder.indexOf(code) : famOrder.length);
  let subfamilies = (macro ? [macro] : families).flatMap((m) =>
    [...counts(base.filter((e) => e.macro === m.code), 'family')]
      .sort((a, b) => rank(a[0]) - rank(b[0]) || b[1] - a[1])
      .map(([code, count]) => ({ value: skuToSlug(code), label: familyName(code, m.code), count, code, familyValue: m.value, familyLabel: m.label })));
  const repeated = counts(subfamilies, 'label');
  subfamilies = subfamilies.map((f) => (repeated.get(f.label) > 1 ? { ...f, label: `${f.label} · ${f.familyLabel}` } : f));
  const sub = macro ? (subfamilies.find((f) => f.value === subfamily) ?? null) : null;
  if (sub) list = list.filter((e) => e.family === sub.code);

  // «Tipo de producto»: solo en las subfamilias que en 04 Productos lo tienen, y si hay más de uno.
  let types = sub && index.families.get(sub.code)?.types
    ? [...counts(list, 'type')].sort((a, b) => collator.compare(a[0], b[0])).map(([code, count]) => ({ value: skuToSlug(code), label: code, count, code }))
    : [];
  if (types.length < 2) types = [];
  const type = types.find((f) => f.value === productType) ?? null;
  if (type) list = list.filter((e) => e.type === type.code);

  // Con texto, el orden de relevancia es el de la búsqueda (searchSkus).
  if (sort === 'codigo-asc' || sort === 'codigo-desc') {
    list = [...list].sort((a, b) => collator.compare(a.item.sku, b.item.sku) * (sort === 'codigo-desc' ? -1 : 1));
  }
  return { products: list.map((e) => e.item), families, subfamilies, types, family: macro, subfamily: sub, type };
}

/**
 * Productos con descargas para la búsqueda y los niveles elegidos.
 * @param {{ query?: string, family?: string | null, subfamily?: string | null, productType?: string | null, sort?: string }} options slugs
 * @returns {Promise<{ products: object[], families: object[], subfamilies: object[], types: object[],
 *   family: object | null, subfamily: object | null, type: object | null, suggestion: string | null,
 *   view: (selection: object) => object }>} view: lo mismo para otra selección, sin volver a buscar (drawer).
 */
export async function searchDownloads({ query = '', ...selection } = {}) {
  const index = await getIndex();
  const base = await matches(index, query);
  const view = (sel) => scope(index, base, sel);
  const data = view(selection);
  return {
    ...data,
    view,
    suggestion: !data.products.length && query.trim() ? await suggest(index, query) : null,
  };
}
