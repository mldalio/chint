// Datos que diferencian a los productos de una misma Serie cuando los filtros de la familia no alcanzan
// (PROVISORIO, decisión 2026-12-23). Se usa solo en la ficha (productos.js · getProductPage).
//
// Los selectores salen primero de los filtros de la familia (catalogo.js · variantGroups). Si con eso quedan productos
// de la Serie iguales entre sí, se agregan, en este orden y solo los que hagan falta:
//   1. las columnas de VARIANT_COLUMNS cuyo valor cambia entre esos productos;
//   2. el color, tomado del código del SKU (COLORS);
//   3. «Modelo»: el SKU, para los que siguen iguales en todo lo demás (productos.js · variantAxes).
//
// PENDIENTE: cuando SAP traiga att1 a att4 (qué datos diferencian a cada producto dentro de su Serie), esas columnas mandan
// y lo de acá queda para las series que no las traigan. El formato de esas columnas todavía no está definido.
import { sentenceCase } from './texto.js';

/**
 * Columnas de la base (especificaciones.campo) que pueden ser una variante, en orden de prioridad. Las que no están
 * tienen valores que no describen una opción de compra (medidas, vida útil, certificados) o que vienen corridos en
 * varias familias (tipo_proteccion trae colores, curvas y montajes).
 *   raw    → es también un filtro: se usa el texto de la planilla solo si nadie de la Serie tiene el dato normalizado.
 *   strict → tiene valores mal cargados en algunas series: se usa solo si distingue a todos los que quedaban iguales.
 */
const VARIANT_COLUMNS = [
  { key: 'corriente', raw: true },
  { key: 'polos', raw: true },
  { key: 'tension', raw: true },
  { key: 'potencia', raw: true },
  { key: 'contactos_auxiliares', raw: true },
  { key: 'tipo_montaje', strict: true },
  { key: 'activacion' },
  { key: 'modo_conexion' },
];

/** Color en el código del SKU («ND16-22DS/4C BLU 230V»). */
const COLORS = { BLK: 'Negro', BLU: 'Azul', GRN: 'Verde', RED: 'Rojo', WHT: 'Blanco', YEL: 'Amarillo' };
const colorOf = (sku) => {
  const found = sku.split(/[^A-Za-z]+/).filter((t) => t in COLORS);
  return found.length === 1 ? COLORS[found[0]] : null;
};

/** Productos que tienen los mismos valores en todos los ejes: listas de 2 o más. */
export function tiedMembers(members, axes) {
  const sets = new Map();
  for (const m of members) {
    const k = JSON.stringify(axes.map((a) => m.attrs[a] ?? null));
    sets.set(k, [...(sets.get(k) ?? []), m]);
  }
  return [...sets.values()].filter((s) => s.length > 1);
}

/**
 * Suma ejes a un grupo hasta que sus productos se distingan.
 * @param {object[]} members productos del grupo
 * @param {string[]} axes ejes que ya tiene (filtros de la familia)
 * @param {Map<string, { campo: string, nombre: string, valor: string }[]>} specs especificaciones por SKU
 * @returns {{ members: object[], axes: string[], labels: Record<string, string> }} copia de los productos con los
 *   datos agregados en attrs, todos los ejes y el nombre de los agregados
 */
export function addVariantAxes(members, axes, specs) {
  const out = { members, axes: [...axes], labels: {} };
  const add = (key, label, values, strict) => {
    // Sin el dato en algún producto no se sabe qué lo diferencia: no se usa.
    if (values.some((v) => !v)) return;
    const next = out.members.map((m, i) => ({ ...m, attrs: { ...m.attrs, [key]: values[i] } }));
    const before = tiedMembers(out.members, out.axes);
    const after = tiedMembers(next, [...out.axes, key]);
    const splits = before.some((s) => new Set(s.map((m) => values[out.members.indexOf(m)])).size > 1);
    if (!splits || (strict && after.length)) return;
    out.members = next;
    out.axes.push(key);
    out.labels[key] = label;
  };
  for (const { key, raw, strict } of VARIANT_COLUMNS) {
    if (!tiedMembers(out.members, out.axes).length) return out;
    if (raw && members.some((m) => m.attrs[key])) continue;
    const found = members.map((m) => specs.get(m.sku)?.find((e) => e.campo === key));
    add(key, found[0]?.nombre ?? key, found.map((e) => sentenceCase(String(e?.valor ?? '').replace(/\s+/g, ' '))), strict);
  }
  if (tiedMembers(out.members, out.axes).length) add('color', 'Color', members.map((m) => colorOf(m.sku)));
  return out;
}
