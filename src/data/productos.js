// Datos de la ficha de producto. Único acceso a los productos (AGENTS.md · Datos).
// El catálogo y el documento completo salen de catalogo.js (Typesense o fixture, typesense.config.js · source).
// La interfaz (getProductPage, getProductDownloads, getProductCards, getFeaturedCards) no cambia.
// Lo provisorio (decisiones 2026-11-30 y 2026-12-01): accesorios inferidos, grupos de especificaciones, variantes y
// productos relacionados.
import { loadCatalog, loadAccessories, getDocument, getLabels, getSpecs } from './catalogo.js';
import { skuToSlug } from './slug.js';
import { familyHref } from './familias.js';
import { familyName, macroName } from './nombres.js';
import { SPEC_GROUPS, SPEC_LABELS } from './grupos-especificaciones.js';
import { SPEC_HELP } from './ayudas-especificaciones.js';
import { compatibleGroup } from './compatibilidad.js';
import { addVariantAxes, tiedMembers } from './variantes.js';


/** Medidas: se muestran juntas en «Dimensiones» y «Peso» (filas de Figma), no una por campo. */
const MEASURE_FIELDS = ['alto_cm', 'ancho_cm', 'largo_cm', 'peso_kg'];

/**
 * Filas de especificaciones agrupadas con los títulos de Figma, desde especificaciones ({ campo, nombre, valor }).
 * Las vacías no se muestran (sin dato, no se muestra). Un campo que no está en SPEC_GROUPS va al final de
 * «Generales», así no se pierde ninguno que agregue la base.
 */
function specGroups(p, doc) {
  const specs = new Map((doc?.especificaciones ?? []).filter((e) => e.valor !== null && String(e.valor).trim() !== '').map((e) => [e.campo, e]));
  const value = (key) => {
    if (key === 'SKU') return p.sku;
    if (key === 'DIMENSIONS') {
      const { width, height, depth } = p.size;
      return width && height && depth ? `${width} × ${height} × ${depth} cm` : null;
    }
    if (key === 'WEIGHT') return p.size.weight ? `${p.size.weight} kg` : null;
    return specs.get(key)?.valor ?? null;
  };
  const row = (key) => ({ key, label: SPEC_LABELS[key] ?? specs.get(key)?.nombre ?? key, value: value(key), help: SPEC_HELP[key] ?? null });
  const known = new Set([...SPEC_GROUPS.flatMap((g) => g.keys), ...MEASURE_FIELDS]);
  const extra = [...specs.keys()].filter((k) => !known.has(k));
  return SPEC_GROUPS.map((g, i) => ({
    title: g.title,
    // help: texto del tooltip (BORRADOR PROVISORIO, ayudas-especificaciones.js).
    rows: [...g.keys, ...(i === 0 ? extra : [])].map(row).filter((r) => r.value),
  })).filter((g) => g.rows.length);
}

/** Lo que se imprime en el PDF de la ficha técnica: los mismos textos que la página. */
function productSheet(p, groups) {
  const macro = p.macro ? macroName(p.macro) : null;
  const family = p.family ? familyName(p.family, p.macro) : (p.category ?? null);
  const eyebrow = [macro, family].filter((v, i, a) => v && a.indexOf(v) === i).join(' · ');
  const links = [
    p.datasheet ? { label: 'Catálogo', href: p.datasheet } : null,
    p.image ? { label: 'Imagen', href: p.image } : null,
  ].filter(Boolean);
  return {
    sku: p.sku,
    // La línea de arriba del título, como en la ficha que ya circula: la categoría (Riel DIN), no «categoría · familia».
    category: macro || family || null,
    eyebrow: eyebrow || null,
    description: p.description || null,
    image: p.image || null,
    links,
    groups: groups.map((g) => ({
      title: g.title,
      rows: g.rows.map((r) => ({ label: r.label, value: String(r.value) })),
    })),
  };
}

const collator = new Intl.Collator('es', { numeric: true });

/** ¿El valor de `key` define el de `axis`? Sí, si en el grupo ningún valor de `key` aparece con dos valores de `axis`. */
function definesAxis(members, key, axis) {
  const seen = new Map();
  for (const { attrs } of members) {
    const from = attrs[key];
    const to = attrs[axis];
    if (!from || !to) continue;
    if (seen.has(from) && seen.get(from) !== to) return false;
    seen.set(from, to);
  }
  return true;
}

/**
 * Selectores de variante: un eje por atributo que cambia dentro del grupo. Una opción se puede elegir si existe un SKU
 * con ese valor y los mismos valores de la variante actual en los demás ejes. No cuentan los ejes que dependen del que
 * se elige (decisión 2026-12-23): si cada corriente tiene una sola potencia, elegir 75 A lleva al SKU de 75 A y la
 * potencia cambia sola. Si la combinación no existe, la opción queda «unavailable» (Figma variant/option).
 * Si la variante actual no tiene dato en un eje, esa excepción no se aplica (decisión 2026-12-16).
 * En una serie se puede llegar a todos sus productos: los que siguen iguales en todos los ejes, o a los que no se llega
 * con los demás selectores (les falta un dato en la base), se eligen por su SKU en un selector «Modelo».
 * @param {string} sku la variante actual
 * @param {null | { members: object[], axes: string[], labels: object, series: string | null }} group ver variantsOf
 */
function variantAxes(sku, group) {
  if (!group) return [];
  const { members } = group;
  const p = members.find((m) => m.sku === sku);
  const selectors = axisSelectors(p, group);
  if (!group.series) return selectors;

  const tied = tiedMembers(members, group.axes);
  const sameAs = (m) => tied.find((s) => s.includes(m)) ?? [];
  const bySlug = new Map(members.map((m) => [m.slug, m]));
  const reached = new Set([p]);
  // El Set crece mientras se recorre: cada producto alcanzado suma los suyos.
  for (const m of reached) {
    for (const { options } of m === p ? selectors : axisSelectors(m, group)) {
      for (const o of options) if (!o.unavailable) reached.add(bySlug.get(o.slug));
    }
    for (const other of sameAs(m)) reached.add(other);
  }
  const models = members.filter((m) => m === p || sameAs(p).includes(m) || !reached.has(m));
  if (models.length > 1) {
    const options = models.sort((a, b) => collator.compare(a.sku, b.sku))
      .map((m) => ({ label: m.sku, slug: m.slug, selected: m === p, unavailable: false }));
    selectors.push({ label: 'Modelo', value: sku, options });
  }
  return selectors;
}

/** Un selector por eje, para la variante `p` (reglas en variantAxes). */
function axisSelectors(p, { members, axes, labels }) {
  // Entre varios SKU posibles se elige el que coincide con la variante actual en más ejes y, si empatan, el de código
  // más parecido.
  const likeness = (m) => axes.filter((a) => m.attrs[a] === p.attrs[a]).length;
  const sameCode = (m) => { let i = 0; while (i < p.sku.length && m.sku[i] === p.sku[i]) i++; return i; };
  const closest = (list) => list.reduce((best, m) => ((likeness(m) - likeness(best) || sameCode(m) - sameCode(best)) > 0 ? m : best));
  return axes.map((key) => {
    const values = [...new Set(members.map((m) => m.attrs[key]).filter(Boolean))].sort(collator.compare);
    const others = axes.filter((a) => a !== key && !(p.attrs[key] && definesAxis(members, key, a)));
    const options = values.map((v) => {
      const selected = p.attrs[key] === v;
      const withValue = members.filter((m) => m.attrs[key] === v);
      const valid = withValue.filter((m) => others.every((a) => m.attrs[a] === p.attrs[a]));
      const target = selected ? p : closest(valid.length ? valid : withValue);
      return { label: v, slug: target.slug, selected, unavailable: !valid.length };
    });
    return { label: labels[key] ?? key, value: p.attrs[key] ?? null, options };
  });
}

/**
 * Grupo de variantes de un producto, listo para variantAxes. En una serie donde los filtros de la familia no alcanzan
 * para distinguir a todos, suma los datos que cambian (variantes.js): es un pedido más, solo en esas fichas.
 */
async function variantsOf(p, groups, bySku, labels) {
  const group = groups.get(p.group);
  if (!group) return null;
  const base = { series: group.series, members: group.skus.map((s) => bySku.get(s)), axes: group.axes, labels };
  if (!group.series || !tiedMembers(base.members, base.axes).length) return base;
  // Si el pedido falla, la ficha se muestra igual: el color y «Modelo» no lo necesitan.
  const specs = await getSpecs(group.skus).catch(() => new Map());
  const added = addVariantAxes(base.members, base.axes, specs);
  return { ...base, ...added, labels: { ...labels, ...added.labels } };
}

/** Máximo de chips por fila de accesorio o de producto compatible (decisión 2026-12-01). */
const MAX_TAGS = 2;

/**
 * Agrupa filas por `groupOf(row)` (título del grupo); los grupos más grandes primero.
 * Cada fila trae candidatas en `row.tags`; se muestran solo las que la diferencian dentro de su grupo
 * (una etiqueta que tienen todas las filas del grupo no dice nada) y como mucho MAX_TAGS.
 */
function groupRows(list, groupOf) {
  const map = new Map();
  for (const r of list) {
    const k = groupOf(r) ?? '';
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(r);
  }
  return [...map].map(([title, items]) => {
    const shared = items.length > 1 ? items[0].tags.filter((t) => items.every((r) => r.tags.includes(t))) : items[0].tags;
    return { title, items: items.map((r) => ({ ...r, tags: r.tags.filter((t) => !shared.includes(t)).slice(0, MAX_TAGS) })) };
  }).sort((a, b) => b.items.length - a.items.length);
}

/** Prefijo común de los SKU de una serie, sin separadores al final («NXC-09 110V» + «NXC-09 220V» → «NXC-09»). */
function commonCode(skus) {
  let prefix = skus[0];
  for (const s of skus) while (!s.startsWith(prefix)) prefix = prefix.slice(0, -1);
  return prefix.replace(/[\s\-/(]+$/, '') || null;
}

/**
 * Junta productos de la misma serie (grupo de variantes) en una fila: title = subfamilia (nombre de la serie),
 * code = código común, variants = cantidad de SKU. Los productos sin grupo quedan como una fila de un SKU.
 */
function toSeries(list) {
  const rows = new Map();
  for (const p of list) {
    const k = p.variantGroup ?? `sku:${p.sku}`;
    if (!rows.has(k)) rows.set(k, { ...card(p), family: p.family, macro: p.macro, tags: [], skus: [] });
    rows.get(k).skus.push(p.sku);
  }
  return [...rows.values()].map((r) => (r.skus.length > 1
    ? { ...r, title: r.subfamily ?? null, code: commonCode(r.skus), variants: r.skus.length }
    : r));
}

// pills: chips de la card (decisión 2026-12-01): valores de los filtros de su familia, hasta 3 (catalogo.js).
const card = (p) => ({ sku: p.sku, slug: p.slug, description: p.description, image: p.image, subfamily: p.subfamily, pills: p.pills ?? [], isNew: p.isNew });

/**
 * Accesorios: dentro de cada grupo, los SKU de la misma subfamilia son un solo accesorio con variantes (decisión 2026-12-21):
 * un bloque con una imagen (la de la primera variante con foto), el nombre y una fila por SKU.
 */
/**
 * Lo que distingue a cada variante dentro de un bloque: a las descripciones se les quita el código numérico final
 * «(938257)» y las palabras que todas tienen al principio y al final («… montaje superior P/nxc series - 2NC» → «2NC»).
 * Con una sola variante no hay con qué comparar: queda la descripción sin el código.
 */
function distinctive(descriptions) {
  const clean = descriptions.map((d) => String(d ?? '').replace(/\s*\(\d{4,}\)\s*$/, '').trim());
  const trim = (t) => t.replace(/^[\s,;:\-–·+]+|[\s,;:\-–·]+$/g, '');
  if (clean.length < 2) return clean;
  const tokens = clean.map((d) => d.split(/\s+/));
  const low = (t, i) => t[i]?.toLowerCase();
  let head = 0;
  while (tokens.every((t) => t.length > head + 1 && low(t, head) === low(tokens[0], head))) head++;
  let tail = 0;
  while (tokens.every((t) => t.length - head > tail + 1 && low(t, t.length - 1 - tail) === low(tokens[0], tokens[0].length - 1 - tail))) tail++;
  return tokens.map((t, i) => trim(t.slice(head, t.length - tail).join(' ')) || clean[i]);
}

function accessoryBlocks(groups) {
  return groups.map((g) => {
    const blocks = new Map();
    for (const r of g.items) {
      const k = r.subfamily ?? `sku:${r.sku}`;
      if (!blocks.has(k)) blocks.set(k, { title: r.subfamily ?? r.description ?? r.sku, image: null, rows: [] });
      const b = blocks.get(k);
      b.image ??= r.image;
      b.rows.push({ sku: r.sku, slug: r.slug, description: r.description, image: r.image });
    }
    const out = [...blocks.values()];
    for (const b of out) {
      const labels = distinctive(b.rows.map((x) => x.description));
      b.rows.forEach((x, i) => { x.label = labels[i]; });
    }
    return { title: g.title, blocks: out, items: g.items };
  });
}

/**
 * Todo lo que necesita la ficha de un producto.
 * @param {string} slug slug del SKU (skuToSlug)
 * @returns {Promise<null | { product, breadcrumbs, specGroups, variants, accessories, compatible, documents, related, familyHref }>}
 */
export async function getProductPage(slug) {
  // Los accesorios (PROVISORIO) se piden solo acá, en paralelo con el catálogo: el resto de las páginas no los usa.
  const [{ products, bySku, bySlug, groups, families }, acc] = await Promise.all([loadCatalog(), loadAccessories()]);
  const p = bySlug.get(slug);
  if (!p) return null;
  const [doc, labels] = await Promise.all([getDocument(p.sku), getLabels()]);
  const variants = await variantsOf(p, groups, bySku, labels);
  const siblings = new Set(variants?.members.map((m) => m.sku) ?? [p.sku]);

  // PROVISORIO (accesorios-inferidos.json). Las familias con planilla salen de ahí (catalogo.js ·
  // loadAccessories). El grupo es el nombre de esa columna Compatible_N para la familia del producto
  // (COMPATIBLE_GROUPS, según la familia y, si hace falta, la línea): la base no lo trae. REEMPLAZO: el campo Compatible_N de Typesense.
  const accessorySkus = acc?.accesoriosPorProducto?.[p.sku] ?? [];
  const columnOf = acc?.columnaEnProducto?.[p.sku] ?? {};
  const accessories = accessorySkus.map((s) => bySku.get(s)).filter(Boolean);
  const compatible = (acc?.productosPorAccesorio?.[p.sku] ?? []).map((s) => bySku.get(s)).filter(Boolean);

  // Compatibilidad por serie (decisión 2026-12-01): una fila por grupo de variantes (la serie), no una por SKU.
  // La fila lleva a la ficha de la primera variante compatible; ahí el selector de variantes elige el resto.
  const compatibleSeries = toSeries(compatible);
  const compatibleGroups = groupRows(compatibleSeries, (r) => (r.family ? familyName(r.family, r.macro) : r.subfamily))
    .map((g) => ({ ...g, items: g.items.sort((a, b) => (a.title ?? a.sku).localeCompare(b.title ?? b.sku, 'es', { numeric: true })) }));

  // PROVISORIO: la base no tiene «productos relacionados». Se muestran otros productos de la misma Familia
  // (sin las variantes del mismo producto), hasta 10.
  const related = products.filter((o) => o.family === p.family && !siblings.has(o.sku)).slice(0, 10);
  const specs = specGroups(p, doc);

  const macroSlug = p.macro ? skuToSlug(p.macro) : null;
  const famSlug = p.family ? skuToSlug(p.family) : null;
  return {
    product: { sku: p.sku, slug: p.slug, description: p.description, category: p.family ? familyName(p.family, p.macro) : null, image: p.image, datasheet: p.datasheet, isNew: p.isNew },
    breadcrumbs: [
      { label: 'Inicio', href: '/' },
      { label: 'Productos', href: '/productos' },
      ...(p.macro ? [{ label: macroName(p.macro), href: familyHref(macroSlug) }] : []),
      ...(p.family ? [{ label: familyName(p.family, p.macro), href: familyHref(macroSlug, famSlug) }] : []),
      { label: p.sku },
    ],
    familyHref: p.family ? familyHref(macroSlug, famSlug) : null,
    specGroups: specs,
    // 2026-12-23: los 3 primeros atributos de la familia (los mismos que las pills de la card y los
    // filtros), sin los ejes de variantes, que ya se ven en el selector. Los valores van como vienen de la base.
    highlights: (families.get(p.family)?.filters ?? [])
      .filter((k) => p.attrs[k] && !(variants?.axes ?? []).includes(k))
      .slice(0, 3)
      .map((k) => ({ label: labels[k] ?? k, value: p.attrs[k] })),
    sheet: productSheet(p, specs),
    variants: variantAxes(p.sku, variants),
    // PROVISORIO (decisión 2026-12-01): accesorios por «Grupo_accesorio» con sus «Etiquetas_accesorio»
    // (acc.grupos, scripts/accesorios-grupos.mjs); compatibles por Familia, con la subfamilia como etiqueta.
    accessories: accessoryBlocks(groupRows(
      accessories.map((a) => ({ ...card(a), group: compatibleGroup(p, columnOf[a.sku]) ?? acc?.grupos?.[a.sku]?.group ?? a.subfamily, tags: acc?.grupos?.[a.sku]?.tags ?? [] })),
      (r) => r.group)),
    accessoriesCount: accessories.length,
    compatible: compatibleGroups,
    compatibleCount: compatibleSeries.length,
    // La ficha técnica se genera al descargar, con los datos de esta página. Faltan los demás tipos de archivo.
    documents: [{ title: 'Ficha técnica', format: 'pdf', generated: true }],
    related: related.map(card),
  };
}

/**
 * Descargas de un producto para modal/product-downloads.
 * La ficha técnica no es un archivo de la base: se genera al descargar (`sheet`). Faltan los demás tipos
 * (catálogo, manual, certificados, CAD). El ícono sale del tipo: datasheet · catalog · manual · certificate · cad.
 * @param {string} slug slug del SKU (skuToSlug)
 * @returns {Promise<null | { product: { sku, description, image }, files: Array<{ title, format, icon, href?, sheet?: Promise<object> }> }>}
 *   sheet: datos de la ficha técnica, que llegan después (se pasan tal cual a openFichaTecnica o bindFichaDownload).
 */
export async function getProductDownloads(slug) {
  const { bySlug } = await loadCatalog();
  const p = bySlug.get(slug);
  if (!p) return null;
  // La ficha técnica necesita el documento completo (especificaciones), un pedido más a Typesense. Va en segundo
  // plano: `sheet` es una promesa y el modal se abre sin esperarla (openFichaTecnica la espera al descargar).
  const sheet = getDocument(p.sku).catch(() => null).then((doc) => productSheet(p, specGroups(p, doc)));
  return {
    product: { sku: p.sku, description: p.description, image: p.image },
    files: [{ title: 'Ficha técnica', format: 'PDF', icon: 'datasheet', sheet }],
  };
}

/**
 * Cards de Destacados de 01 Home: los productos con `destacado` en Typesense, de menor a mayor
 * (equivale a filter_by destacado:>0 y sort_by destacado:asc, sobre el catálogo ya cargado).
 */
export async function getFeaturedCards() {
  const { products } = await loadCatalog();
  return products.filter((p) => p.featured).sort((a, b) => a.featured - b.featured).map(card);
}

/**
 * Cards de productos elegidos por slug, en el orden pedido; los que no existen se omiten (demo/ficha.js).
 * @param {string[]} slugs
 */
export async function getProductCards(slugs) {
  const { bySlug } = await loadCatalog();
  return slugs.map((s) => bySlug.get(s)).filter(Boolean).map(card);
}

// Para otros accesos de src/data/ (buscador, listado, descargas): los mismos nombres visibles y la misma card.
export { familyName, macroName, groupRows, card as productCard };

/**
 * Datos de la ficha técnica de varios productos (descarga en ZIP de Descargas). Las especificaciones se piden en tandas.
 * @param {string[]} skus
 */
export async function getFichaSheets(skus) {
  const [{ bySku }, specs] = await Promise.all([loadCatalog(), getSpecs(skus)]);
  return skus.map((s) => bySku.get(s)).filter(Boolean)
    .map((p) => productSheet(p, specGroups(p, { especificaciones: specs.get(p.sku) })));
}
