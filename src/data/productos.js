// Datos de la ficha de producto. Único acceso a los productos (AGENTS.md · Datos).
// Hoy lee el JSON de la demo (config.productsUrl, generado por scripts/productos.mjs desde el CSV); con Typesense será
// una consulta por slug más las de accesorios, compatibles y relacionados. La interfaz (getProductPage) no cambia.
// Lo provisorio (decisiones 2026-11-30 y 2026-12-01): accesorios inferidos, grupos de especificaciones, variantes y
// productos relacionados.
import { config } from '../config.js';
import { skuToSlug } from './slug.js';
import { familyHref } from './familias.js';
import names from './nombres-familias.json';
import { SPEC_GROUPS, SPEC_LABELS } from './grupos-especificaciones.js';
import { SPEC_HELP } from './ayudas-especificaciones.js';

let cache;
async function load() {
  cache ??= Promise.all([
    fetch(config.productsUrl).then((r) => {
      if (!r.ok) throw new Error(`[chint] No se pudieron leer los productos (${r.status})`);
      return r.json();
    }),
    // PROVISORIO: accesorios inferidos de las descripciones (scripts/accesorios-inferidos.mjs). Nunca en producción.
    fetch(config.productsUrl.replace('productos.json', 'accesorios-inferidos.json')).then((r) => (r.ok ? r.json() : null)),
  ]).then(([data, acc]) => {
    const bySku = new Map(data.products.map((p) => [p.sku, p]));
    const bySlug = new Map(data.products.map((p) => [p.slug, p]));
    const groups = new Map(data.variantGroups.map((g) => [g.id, g]));
    return { data, acc, bySku, bySlug, groups };
  });
  return cache;
}

const familyName = (code) => names.familia?.[code] ?? code;
const macroName = (code) => names.macro?.[code] ?? code;

/** Filas de especificaciones agrupadas con los títulos de Figma. Las vacías no se muestran (sin dato, no se muestra). */
function specGroups(p, labels) {
  const value = (key) => {
    if (key === 'SKU') return p.sku;
    if (key === 'DIMENSIONS') {
      const { width, height, depth } = p.size;
      return width && height && depth ? `${width} × ${height} × ${depth} cm` : null;
    }
    if (key === 'WEIGHT') return p.size.weight ? `${p.size.weight} kg` : null;
    return p.specs[key] ?? null;
  };
  return SPEC_GROUPS.map((g) => ({
    title: g.title,
    // help: texto del tooltip (BORRADOR PROVISORIO, ayudas-especificaciones.js).
    rows: g.keys.map((key) => ({ label: SPEC_LABELS[key] ?? labels[key] ?? key, value: value(key), help: SPEC_HELP[key] ?? null })).filter((r) => r.value),
  })).filter((g) => g.rows.length);
}

/**
 * Selectores de variante: un eje por atributo que cambia dentro del grupo. Cada opción apunta al SKU que mejor
 * coincide con la variante actual; si esa combinación no existe, la opción queda «unavailable» (Figma variant/option)
 * y lleva al primer SKU que tiene ese valor.
 */
const collator = new Intl.Collator('es', { numeric: true });

function variantAxes(p, group, bySku) {
  if (!group) return [];
  const members = group.skus.map((s) => bySku.get(s)).filter(Boolean);
  return group.axes.map(({ key, label }) => {
    const values = [...new Set(members.map((m) => m.specs[key]).filter(Boolean))].sort(collator.compare);
    const others = group.axes.filter((a) => a.key !== key);
    const options = values.map((v) => {
      const withValue = members.filter((m) => m.specs[key] === v);
      const exact = withValue.find((m) => others.every((a) => m.specs[a.key] === p.specs[a.key]));
      const target = exact ?? withValue[0];
      return { label: v, slug: target.slug, selected: p.specs[key] === v, unavailable: !exact };
    });
    return { label, value: p.specs[key] ?? null, options };
  });
}

/** Agrupa productos por subfamilia (título del grupo); los grupos más grandes primero. */
function bySubfamily(list) {
  const map = new Map();
  for (const p of list) {
    const k = p.subfamily ?? p.family ?? '';
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(p);
  }
  return [...map].map(([title, items]) => ({ title, items })).sort((a, b) => b.items.length - a.items.length);
}

// pills: chips de la card (PROVISORIO, decisión 2026-12-01): valores de los filtros de la subfamilia, hasta 4.
const card = (p) => ({ sku: p.sku, slug: p.slug, description: p.description, image: p.image, subfamily: p.subfamily, pills: p.pills ?? [] });

/**
 * Todo lo que necesita la ficha de un producto.
 * @param {string} slug slug del SKU (skuToSlug)
 * @returns {Promise<null | { product, breadcrumbs, specGroups, variants, accessories, compatible, documents, related, familyHref }>}
 */
export async function getProductPage(slug) {
  const { data, acc, bySku, bySlug, groups } = await load();
  const p = bySlug.get(slug);
  if (!p) return null;
  const group = p.variantGroup ? groups.get(p.variantGroup) : null;
  const siblings = new Set(group?.skus ?? [p.sku]);

  const accessories = (acc?.accesoriosPorProducto?.[p.sku] ?? []).map((s) => bySku.get(s)).filter(Boolean);
  const compatible = (acc?.productosPorAccesorio?.[p.sku] ?? []).map((s) => bySku.get(s)).filter(Boolean);

  // PROVISORIO: la base no tiene «productos relacionados». Se muestran otros productos de la misma Familia
  // (sin las variantes del mismo producto), hasta 10.
  const related = data.products.filter((o) => o.family === p.family && !siblings.has(o.sku)).slice(0, 10);

  const macroSlug = p.macro ? skuToSlug(p.macro) : null;
  const famSlug = p.family ? skuToSlug(p.family) : null;
  return {
    product: { sku: p.sku, slug: p.slug, description: p.description, category: p.family, image: p.image, datasheet: p.datasheet },
    breadcrumbs: [
      { label: 'Inicio', href: '/' },
      { label: 'Productos', href: '/productos' },
      ...(p.macro ? [{ label: macroName(p.macro), href: familyHref(macroSlug) }] : []),
      ...(p.family ? [{ label: familyName(p.family), href: familyHref(macroSlug, famSlug) }] : []),
      { label: p.sku },
    ],
    familyHref: p.family ? familyHref(macroSlug, famSlug) : null,
    specGroups: specGroups(p, data.labels),
    variants: variantAxes(p, group, bySku),
    accessories: bySubfamily(accessories.map(card)),
    accessoriesCount: accessories.length,
    compatible: bySubfamily(compatible.map(card)),
    compatibleCount: compatible.length,
    // TODO (datos): la base solo tiene un archivo por producto (URL_Datasheet); faltan tipos, peso e idioma.
    documents: p.datasheet ? [{ title: 'Ficha técnica', format: 'pdf', href: p.datasheet }] : [],
    related: related.map(card),
  };
}
