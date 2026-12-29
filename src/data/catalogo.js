// Catálogo de productos: única puerta a la fuente de datos (typesense.config.js · source).
// Los demás archivos de src/data/ trabajan con el modelo normalizado de acá y no saben de dónde salen los datos.
//
//   loadCatalog()          → todos los productos (campos livianos, sin especificaciones) y lo que se deriva de ellos:
//                            filtros de cada familia, chips de las cards y grupos de variantes. Se carga una vez por
//                            página y se guarda en sessionStorage (CACHE_TTL) para las páginas siguientes.
//   loadAccessories()      → accesorios y compatibilidad (PROVISORIO): solo los pide la ficha, no el catálogo.
//   getDocument(sku)       → el documento completo de un SKU (con especificaciones), para la ficha.
//   getSpecs(skus)         → especificaciones de varios SKU (variantes de una serie, solo la ficha).
//   getLabels()            → nombre visible de cada campo de filtro (sale de especificaciones.nombre).
//   searchSkus(query, …)   → SKU que coinciden con el texto, en orden de relevancia.
//
// Un documento por SKU; el id es el SKU. Fixture: el JSON de la demo se convierte al mismo formato de documento
// que Typesense (fixtureDocument), así las dos fuentes pasan por la misma normalización.
import { source, typesense as TS, fixture as FX, accessoriesUrl, compatibilityCsvUrls } from './typesense.config.js';
import { applyCompatibilityCsv, parseCompatibilityCsv } from './compatibilidad.js';
import { search, searchAll, quote, MAX_PER_PAGE } from './typesense.js';
import { skuToSlug } from './slug.js';
import { sentenceCase } from './texto.js';
import { typeName } from './nombres.js';
import { productLine } from './lineas.js';

/** Campos de navegación: categoría (macro_familia), familia, subfamilia y tipo de producto (agrupar_como). */
const NAVIGATION_FIELDS = ['macro_familia', 'familia', 'sub_familia', 'agrupar_como'];
/** Filtros de atributos: los facets de la configuración que no son de navegación, en ese orden. */
export const ATTRIBUTE_FILTERS = TS.facets.filter((f) => !NAVIGATION_FIELDS.includes(f));

/** Regla de filtros: se muestra si tiene al menos 2 valores distintos y está cargado en al menos la mitad. */
const MIN_VALUES = 2;
const MIN_COVERAGE = 0.5;
/** Chips de una card: valores de los filtros (atributos) de su familia, hasta 3 (decisión 2026-12-01; tope de 3 desde 2026-12-23). */
const MAX_PILLS = 3;

/** Lo que se baja de cada documento para el catálogo (las especificaciones se piden solo en la ficha). */
const LIGHT_FIELDS = [
  'id', 'descripcion', 'macro_familia', 'familia', 'sub_familia', 'tipo_subfamilia', 'agrupar_como', 'serie',
  'url_imagen', 'url_datasheet', 'alto_cm', 'ancho_cm', 'largo_cm', 'peso_kg', 'destacado', 'nuevo', ...ATTRIBUTE_FILTERS,
];

// ---------- Normalización ----------

const first = (v) => (Array.isArray(v) ? v[0] : v) ?? null;
const text = (v) => {
  const s = first(v);
  return s === null || s === undefined || String(s).trim() === '' ? null : String(s).trim();
};
const measure = (v) => (Number(v) > 0 ? Number(v) : null);
// URL con espacios sin codificar en la base (docs/typesense-schema.md): se codifica sin tocar lo ya codificado.
const url = (v) => {
  const u = text(v);
  if (!u) return null;
  try { return encodeURI(decodeURI(u)); } catch { return encodeURI(u); }
};

/**
 * Documento (Typesense o fixture convertido) → producto del modelo de src/data/.
 * url_web no se usa: queda reservado para la URL de la ficha que vendrá del CMS de Webflow.
 */
function toProduct(d) {
  const attrs = {};
  for (const key of ATTRIBUTE_FILTERS) {
    const v = text(d[key]);
    if (v) attrs[key] = v;
  }
  const macro = text(d.macro_familia);
  const family = text(d.familia);
  // Textos de la base en minúsculas con mayúscula inicial y sin lo que repiten de su categoría y su familia
  // (decisión 2026-12-09, nombres.js). Los códigos (macro, family, sku) no se tocan: salen slugs y claves de ahí.
  const subfamily = typeName(text(d.sub_familia), macro, family);
  return {
    sku: d.id,
    slug: skuToSlug(d.id),
    description: sentenceCase(text(d.descripcion)),
    macro,
    family,
    subfamily,
    // «Tipo de producto»: agrupar_como si existe; si no, la subfamilia.
    type: typeName(text(d.agrupar_como), macro, family) ?? subfamily,
    // tipo_subfamilia: «Categoría» → se elige el tipo de producto y después los filtros; «Filtros» o vacío → solo
    // filtros de atributos (las subfamilias no se muestran).
    navigation: text(d.tipo_subfamilia) === 'Categoría' ? 'category' : 'filters',
    series: text(d.serie),
    image: url(d.url_imagen),
    datasheet: url(d.url_datasheet),
    size: { width: measure(d.ancho_cm), height: measure(d.alto_cm), depth: measure(d.largo_cm), weight: measure(d.peso_kg) },
    attrs,
    // Curaduría por SKU (planilla → Typesense): no son especificaciones ni filtros.
    // destacado: orden en la Home (sin el campo, no es destacado). nuevo: etiqueta «Nuevo».
    featured: Number(d.destacado) > 0 ? Number(d.destacado) : null,
    isNew: d.nuevo === true,
  };
}

// ---------- Caché de la sesión ----------

// El sitio es multipágina: sin caché, cada página bajaba el catálogo entero otra vez. Se guarda en sessionStorage
// (se borra al cerrar la pestaña) durante CACHE_TTL; un cambio en Typesense tarda como mucho eso en verse.
// La versión incluye la fuente, la colección y los campos: si cambian, lo guardado no se usa. Se calcula al leer
// (la demo de error cambia la colección en tiempo de ejecución).
const CACHE_TTL = 30 * 60 * 1000;
const cacheVersion = () => [source, TS.host, TS.collection, FX.productsUrl, LIGHT_FIELDS.join(',')].join('|');
const session = {
  read(key) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      return saved && saved.version === cacheVersion() && Date.now() - saved.time < CACHE_TTL ? saved.value : null;
    } catch { return null; }
  },
  write(key, value) {
    // Sin espacio o sin almacenamiento (modo privado): se sigue sin caché.
    try { sessionStorage.setItem(key, JSON.stringify({ version: cacheVersion(), time: Date.now(), value })); } catch { /* sin caché */ }
  },
};
const CATALOG_KEY = 'chint:catalogo';
const LABELS_KEY = 'chint:catalogo-filtros';
/** Cuántos documentos había la última vez (localStorage): permite pedir todas las páginas a la vez. */
const TOTAL_KEY = 'chint:catalogo-total';

// ---------- Fuentes ----------

const typesenseSource = {
  async documents() {
    let expected = 0;
    try { expected = Number(localStorage.getItem(TOTAL_KEY)) || 0; } catch { /* sin almacenamiento */ }
    // Primera visita: el tamaño aproximado del catálogo, para pedir todas las páginas juntas (AP-01).
    expected ||= TS.catalogSizeHint || 0;
    const { found, documents } = await searchAll({ q: '*', include_fields: LIGHT_FIELDS.join(',') }, { expected });
    try { localStorage.setItem(TOTAL_KEY, String(found)); } catch { /* sin almacenamiento */ }
    return documents;
  },
  async document(sku) {
    const r = await search({ q: '*', filter_by: `id:=${quote(sku)}`, per_page: 1 });
    return r.hits[0]?.document ?? null;
  },
  async documentsBySku(skus) {
    if (!skus.length) return [];
    const r = await search({ q: '*', filter_by: `id:=[${skus.map(quote).join(',')}]`, include_fields: 'id,especificaciones', per_page: MAX_PER_PAGE });
    return r.hits.map((h) => h.document);
  },
  async search(query, { limit = Infinity } = {}) {
    const params = { q: query, query_by: TS.queryBy, include_fields: 'id' };
    if (limit <= MAX_PER_PAGE) {
      const r = await search({ ...params, per_page: limit });
      return { found: r.found, skus: r.hits.map((h) => h.document.id) };
    }
    const { found, documents } = await searchAll(params);
    return { found, skus: documents.map((d) => d.id) };
  },
};

// Fixture: columna del CSV (clave U_ del JSON de la demo) → campo de Typesense. Regla: sin «U_» y en minúsculas,
// salvo tres columnas con otro nombre (ver la tabla de equivalencias en README.md).
const FIXTURE_RENAMES = { proteccion_ip: 'ip', presicion_medicion: 'precision_medicion', tension_asilamiento: 'tension_aislamiento' };
const fixtureField = (key) => {
  const k = key.replace(/^U_/, '').toLowerCase();
  return FIXTURE_RENAMES[k] ?? k;
};

/** Producto del JSON de la demo → documento con la forma de Typesense. */
function fixtureDocument(p, data) {
  const especificaciones = Object.entries(p.specs ?? {}).map(([key, valor]) => ({ campo: fixtureField(key), nombre: data.labels?.[key] ?? key, valor }));
  const d = {
    id: p.sku,
    descripcion: p.description,
    macro_familia: p.macro ? [p.macro] : [],
    familia: p.family ? [p.family] : [],
    sub_familia: p.subfamily ? [p.subfamily] : [],
    // El JSON de la demo no tiene tipo_subfamilia: se toma de su análisis de subfamilias (chint-filtros.csv).
    tipo_subfamilia: data.families?.[p.family]?.types ? 'Categoría' : 'Filtros',
    url_imagen: p.image,
    url_datasheet: p.datasheet,
    alto_cm: p.size?.height, ancho_cm: p.size?.width, largo_cm: p.size?.depth, peso_kg: p.size?.weight,
    especificaciones,
  };
  // En el CSV no hay versión normalizada de los filtros: se usa el mismo valor de la especificación.
  for (const e of especificaciones) if (ATTRIBUTE_FILTERS.includes(e.campo)) d[e.campo] = e.valor;
  return d;
}

const normalize = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const fixtureSource = {
  _docs: null,
  async _load() {
    this._docs ??= fetch(FX.productsUrl).then((r) => {
      if (!r.ok) throw new Error(`[chint] No se pudo leer el fixture de productos (${r.status})`);
      return r.json();
    }).then((data) => {
      const docs = data.products.map((p) => fixtureDocument(p, data));
      return { docs, bySku: new Map(docs.map((d) => [d.id, d])) };
    });
    return this._docs;
  },
  async documents() { return (await this._load()).docs; },
  async document(sku) { return (await this._load()).bySku.get(sku) ?? null; },
  async documentsBySku(skus) {
    const { bySku } = await this._load();
    return skus.map((s) => bySku.get(s)).filter(Boolean);
  },
  // Búsqueda local sobre los mismos campos que query_by: todas las palabras tienen que aparecer. Orden: código que
  // empieza igual · código que lo contiene · descripción que empieza igual (el tipo) · el resto.
  async search(query, { limit = Infinity } = {}) {
    const q = normalize(query).trim();
    const words = q.split(/\s+/).filter(Boolean);
    const fields = TS.queryBy.split(',');
    const { docs } = await this._load();
    const rank = (d) => {
      const sku = normalize(d.id);
      return sku.startsWith(q) ? 0 : sku.includes(q) ? 1 : normalize(d.descripcion).startsWith(q) ? 2 : 3;
    };
    const matches = docs
      .filter((d) => {
        const hay = normalize(fields.map((f) => (f === 'sku' ? d.id : [].concat(d[f] ?? []).join(' '))).join(' '));
        return words.length && words.every((w) => hay.includes(w));
      })
      .map((d, i) => [d, rank(d), i])
      .sort((a, b) => a[1] - b[1] || a[2] - b[2]);
    return { found: matches.length, skus: matches.slice(0, limit).map(([d]) => d.id) };
  },
};

const src = source === 'fixture' ? fixtureSource : typesenseSource;

// ---------- Reglas ----------

/**
 * Filtros de atributos visibles para una lista de productos (los que están en pantalla, sin aplicar lo que eligió
 * el usuario): al menos MIN_VALUES valores distintos y cargado en al menos MIN_COVERAGE de los productos.
 * @returns {string[]} claves de ATTRIBUTE_FILTERS, en su orden
 */
export function visibleFilters(products) {
  return ATTRIBUTE_FILTERS.filter((key) => {
    const values = products.map((p) => p.attrs[key]).filter(Boolean);
    return new Set(values).size >= MIN_VALUES && values.length >= products.length * MIN_COVERAGE;
  });
}

/**
 * ¿La subfamilia es un filtro útil para estos productos? Sí si distingue al menos 2 grupos y esa distinción no la dan
 * ya los filtros de atributos. Ejemplos de lo que la base trae solo en la subfamilia: el tamaño de un fusible
 * («Tamaño NH 1», «Tamaño NH 2») o el calibre de un accesorio de termomagnéticas («63A», «125A»), que no son columna
 * de SAP. En cambio «Tripolar» y «Tetrapolar» ya los da el filtro de polos: mostrarlos dos veces es ruido.
 * Es redundante cuando uno o dos filtros de atributos la determinan (todo producto con la misma combinación de
 * valores tiene la misma subfamilia: «2P» + «Curva C» = «Bipolar Curva C») y no tienen muchas más combinaciones que
 * subfamilias (si no, «potencia» la determinaría solo por ser única por SKU).
 * @param {object[]} products productos en pantalla (sin aplicar lo que eligió el usuario)
 * @param {string[]} attrKeys filtros de atributos visibles para esos productos
 */
export function subfamilyIsFilter(products, attrKeys) {
  const subs = new Set(products.map((p) => p.subfamily ?? ''));
  if (subs.size < MIN_VALUES) return false;
  const determines = (keys) => {
    const bySub = new Map();
    for (const p of products) {
      const combo = keys.map((k) => p.attrs[k] ?? '').join('|');
      const sub = p.subfamily ?? '';
      if (bySub.has(combo) && bySub.get(combo) !== sub) return false;
      bySub.set(combo, sub);
    }
    return bySub.size <= subs.size * 2;
  };
  const pairs = attrKeys.flatMap((k, i) => attrKeys.slice(i + 1).map((o) => [k, o]));
  return !(attrKeys.some((k) => determines([k])) || pairs.some((keys) => determines(keys)));
}

const groupBy = (list, keyOf) => {
  const map = new Map();
  for (const p of list) {
    const k = keyOf(p);
    if (k === null || k === undefined) continue;
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(p);
  }
  return map;
};

/**
 * Por familia: cómo se navega y qué filtros tiene.
 *   'filters'  → los filtros de atributos de la familia.
 *   'category' → «Tipo de producto» (si hay más de un tipo) y los filtros de atributos que aparecen al elegir alguno
 *                de los tipos (la regla aplicada a los productos de cada tipo).
 */
function familyInfo(members) {
  const navigation = members[0].navigation;
  const types = groupBy(members, (p) => p.type);
  if (navigation !== 'category') return { navigation, types: false, filters: visibleFilters(members) };
  const keys = new Set([...types.values()].flatMap((list) => visibleFilters(list)));
  return { navigation, types: types.size >= MIN_VALUES, filters: ATTRIBUTE_FILTERS.filter((k) => keys.has(k)) };
}

/**
 * Grupos de variantes (PROVISORIO, decisión 2026-12-01): SKU de la misma familia, el mismo tipo de producto y la misma
 * línea (lineas.js, solo en las familias que mezclan líneas). Si el producto trae serie, el grupo es la serie.
 * Ejes: los filtros de la familia que cambian dentro del grupo. Una serie sin ejes también queda como grupo (p.group): la
 * ficha busca otros datos que la diferencien (variantes.js). p.variantGroup, el que agrupa Compatibilidad, solo existe
 * si hay ejes.
 */
function variantGroups(products, families) {
  const groups = new Map();
  const groupKey = (p) => {
    if (p.series) return `serie:${p.series}`;
    if (!p.family) return null;
    const line = productLine(p.sku, p.family);
    return `${p.family}|${p.type ?? ''}${line && `|${line}`}`;
  };
  for (const [key, members] of groupBy(products, groupKey)) {
    if (members.length < 2) continue;
    const filters = families.get(members[0].family)?.filters ?? [];
    const axes = filters.filter((k) => new Set(members.map((p) => p.attrs[k] ?? '')).size > 1);
    const series = members[0].series;
    if (!axes.length && !series) continue;
    const id = skuToSlug(key);
    groups.set(id, { id, axes, series, skus: members.map((p) => p.sku) });
    for (const p of members) {
      p.group = id;
      if (axes.length) p.variantGroup = id;
    }
  }
  return groups;
}

// ---------- Carga ----------

let accessories = null;
/**
 * Accesorios y compatibilidad de la ficha. Antes los esperaba loadCatalog() y los pagaban todas las páginas (~480 KB y,
 * en Webflow, 21 pedidos que terminan en 404); ahora solo los pide la ficha.
 * @returns {Promise<object | null>}
 */
export function loadAccessories() {
  accessories ??= fetchAccessories();
  return accessories;
}

async function fetchAccessories() {
  // PROVISORIO: accesorios inferidos (typesense.config.js · accessoriesUrl). Nunca en producción.
  // REEMPLAZO: cuando grupo_accesorio y compatible_con estén cargados en Typesense, los accesorios de un producto
  // salen de compatible_con (filter_by) y su grupo de grupo_accesorio; este JSON y esta función se borran.
  // Las planillas de compatibilidad (una por línea) pisan ese vínculo en sus SKU (decisiones 2026-12-16 y 2026-12-21).
  const [inferred, ...sheets] = await Promise.all([
    fetch(accessoriesUrl).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ...compatibilityCsvUrls.map((url) => fetch(url).then((r) => (r.ok ? r.text() : '')).catch(() => '')),
  ]);
  const links = new Map();
  for (const text of sheets) for (const [sku, items] of parseCompatibilityCsv(text)) links.set(sku, items);
  // Los vínculos inferidos ya no se usan (decisión 2026-12-21): solo vale lo que dicen las planillas. Se conservan los grupos y etiquetas.
  const base = inferred ? { ...inferred, accesoriosPorProducto: {}, productosPorAccesorio: {} } : null;
  return applyCompatibilityCsv(base, links);
}

let catalog = null;

/**
 * @returns {Promise<{
 *   products: object[], bySku: Map<string, object>, bySlug: Map<string, object>,
 *   families: Map<string, { navigation: 'category' | 'filters', types: boolean, filters: string[] }>,
 *   groups: Map<string, { id: string, axes: string[], series: string | null, skus: string[] }>,
 * }>}
 */
export function loadCatalog() {
  catalog ??= (async () => {
    // Fixture: es un archivo local y no entra en sessionStorage (lleva las especificaciones); sin caché.
    const cached = source === 'typesense';
    let docs = cached ? session.read(CATALOG_KEY) : null;
    if (!docs) {
      docs = await src.documents();
      if (cached) session.write(CATALOG_KEY, docs);
    }
    const products = docs.map(toProduct);
    const families = new Map([...groupBy(products, (p) => p.family)].map(([code, members]) => [code, familyInfo(members)]));
    for (const p of products) {
      const keys = families.get(p.family)?.filters ?? [];
      p.pills = [...new Set(keys.map((k) => p.attrs[k]).filter(Boolean))].slice(0, MAX_PILLS);
    }
    const groups = variantGroups(products, families);
    return {
      products,
      bySku: new Map(products.map((p) => [p.sku, p])),
      bySlug: new Map(products.map((p) => [p.slug, p])),
      families,
      groups,
    };
  })();
  // Si falla (sin conexión), el próximo pedido vuelve a intentar.
  catalog.catch(() => { catalog = null; });
  return catalog;
}

const documents = new Map();
/** Documento completo de un SKU (con especificaciones). */
export function getDocument(sku) {
  if (!documents.has(sku)) {
    const p = src.document(sku);
    documents.set(sku, p);
    p.catch(() => documents.delete(sku));
  }
  return documents.get(sku);
}

/** SKU por pedido: el filtro viaja en la URL y Typesense la limita a 4000 caracteres. */
const SPECS_CHUNK = 50;
/**
 * Especificaciones de varios SKU, para diferenciar a los productos de una serie (variantes.js).
 * @param {string[]} skus
 * @returns {Promise<Map<string, { campo: string, nombre: string, valor: string }[]>>}
 */
export async function getSpecs(skus) {
  const chunks = [];
  for (let i = 0; i < skus.length; i += SPECS_CHUNK) chunks.push(skus.slice(i, i + SPECS_CHUNK));
  const docs = (await Promise.all(chunks.map((c) => src.documentsBySku(c)))).flat();
  return new Map(docs.map((d) => [d.id, d.especificaciones ?? []]));
}

let labels = null;
/**
 * Nombre visible de cada filtro de atributos, tomado de especificaciones.nombre (la base ya lo trae legible).
 * Se pide un documento por filtro (el primero que tiene ese dato). Un filtro sin nombre en la base se muestra con su
 * clave.
 * @returns {Promise<Record<string, string>>}
 */
export function getLabels() {
  // Guardados en la sesión con el catálogo: solo la primera página de la visita los pide (un pedido más, después
  // del catálogo, porque se necesita un SKU con cada dato).
  // Además quedan en localStorage (cambian muy poco): en la visita siguiente no hace falta esperar al catálogo para
  // pedirlos, y el listado se arma sin esa vuelta más (auditoría I5). Se vuelven a pedir cuando vence la sesión.
  let saved = labels ? null : session.read(LABELS_KEY);
  if (!labels && !saved) {
    try { saved = JSON.parse(localStorage.getItem(LABELS_KEY)); } catch { saved = null; }
    if (saved && typeof saved === 'object') refreshLabels();
    else saved = null;
  }
  if (saved) labels = Promise.resolve(saved);
  labels ??= fetchLabels();
  labels.catch(() => { labels = null; });
  return labels;
}

function fetchLabels() {
  return loadCatalog().then(async ({ products }) => {
    const skus = new Set();
    for (const key of ATTRIBUTE_FILTERS) {
      const p = products.find((o) => o.attrs[key]);
      if (p) skus.add(p.sku);
    }
    const docs = await src.documentsBySku([...skus]);
    const out = {};
    for (const d of docs) for (const e of d.especificaciones ?? []) if (ATTRIBUTE_FILTERS.includes(e.campo)) out[e.campo] ??= e.nombre;
    session.write(LABELS_KEY, out);
    try { localStorage.setItem(LABELS_KEY, JSON.stringify(out)); } catch { /* sin almacenamiento */ }
    return out;
  });
}

/** Con los nombres de la visita anterior en pantalla, los actualiza en segundo plano para la próxima página. */
function refreshLabels() {
  fetchLabels().catch(() => { /* quedan los guardados */ });
}

/**
 * SKU que coinciden con el texto, en orden de relevancia (Typesense: query_by de la configuración, con tolerancia a
 * errores de tipeo; fixture: coincidencia de palabras en los mismos campos).
 * @param {string} query
 * @param {{ limit?: number }} [options] sin limit, todos
 * @returns {Promise<{ found: number, skus: string[] }>}
 */
export async function searchSkus(query, options) {
  if (!String(query ?? '').trim()) return { found: 0, skus: [] };
  return src.search(String(query).trim(), options);
}
