// PROVISORIO (decisión 2026-12-16). La base va a traer solo Compatible_1, Compatible_2, … (SKU).
// Qué es cada número lo define la familia, y eso no viene en la base: está en COMPATIBLE_GROUPS.
// Se carga familia por familia, con el código de Familia de la base.
// Mientras el campo no exista, los SKU salen de un CSV por familia (compatibilityCsvUrls).
// Cuando la base los traiga, se borran los CSV; el diccionario se queda.

/** Filas de un CSV, con comillas (una celda puede traer comas, como «NXQ-5,5P»). */
function csvRows(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const s = String(text).replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c === '"') {
        if (s[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      rows.push(row);
      row = [];
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const COMPATIBLE = /^compatible_(\d+)$/i;

/**
 * Número de columna → nombre del grupo en la ficha. Clave = código de Familia de la base.
 * Compatible_1 no significa lo mismo en dos familias. Las que no están acá todavía no tienen nombre:
 * el accesorio se agrupa por su subfamilia hasta que se cargue la familia.
 */
export const COMPATIBLE_GROUPS = {
  'CAJA MOLDEADA FIJA': {
    1: 'Contacto auxiliar de posición (AX)',
    2: 'Contacto abierto por falla (AL)',
    3: 'Contacto AX + AL',
    4: 'Relé mínima tensión (UVT)',
    5: 'Relé de disparo remoto (SHT)',
    6: 'Manija a puerta',
    7: 'Mando motorizado (MD)',
    8: 'Terminal prolongado',
    9: 'Enclavam. mecánico',
  },
  CONTACTORES: {
    1: 'Contacto auxiliar superior (frontal)',
    2: 'Aux. lateral',
    3: 'Bobina de repuesto',
    4: 'Temporizador neumático',
    5: 'Enclavamiento mecánico',
    6: 'Supresor',
    7: 'Casetina',
    8: 'Puente a guardamotor',
    9: 'Relé térmico NXR',
    10: 'Base relé térmico',
  },
};

/** Nombre del grupo para esa familia y esa columna, o null si la familia todavía no está cargada. */
export function compatibleGroup(family, column) {
  return COMPATIBLE_GROUPS[family]?.[column] ?? null;
}

/**
 * Una planilla → SKU del producto → accesorios, con el número de columna (Compatible_N).
 * El nombre no se lee de la planilla: sale de COMPATIBLE_GROUPS según la familia del producto.
 * @returns {Map<string, { sku: string, column: number }[]>}
 */
export function parseCompatibilityCsv(text) {
  const rows = csvRows(text);
  const headerIdx = rows.findIndex((r) => r.some((c) => COMPATIBLE.test(c.trim())));
  const map = new Map();
  if (headerIdx < 0) return map;
  const header = rows[headerIdx];
  const columns = header
    .map((c, i) => ({ i, n: Number(COMPATIBLE.exec(c.trim())?.[1]) }))
    .filter((c) => c.n)
    .sort((a, b) => a.n - b.n);
  for (const line of rows.slice(headerIdx + 1)) {
    const sku = line[0]?.trim();
    if (!sku) continue;
    if (sku === 'Referencias') break;
    const accessories = [];
    const seen = new Set();
    for (const { i, n } of columns) {
      for (const part of (line[i] ?? '').split('&')) {
        const s = part.trim();
        if (!s || seen.has(s)) continue;
        seen.add(s);
        accessories.push({ sku: s, column: n });
      }
    }
    map.set(sku, accessories);
  }
  return map;
}

/**
 * Pone las planillas encima de los vínculos inferidos.
 * En el producto, los accesorios son los de su fila y se guarda el número de columna.
 * El nombre del grupo se resuelve después, con la familia del producto (compatibleGroup).
 * En el accesorio, los productos compatibles son los de las planillas que lo nombran.
 * @param {object | null} acc
 * @param {Map<string, { sku: string, column: number }[]>} map
 */
export function applyCompatibilityCsv(acc, map) {
  if (!map.size) return acc;
  const base = acc ?? { accesoriosPorProducto: {}, productosPorAccesorio: {}, grupos: {} };
  base.accesoriosPorProducto ??= {};
  base.productosPorAccesorio ??= {};
  base.columnaEnProducto ??= {};
  const products = new Set(map.keys());
  for (const [sku, list] of Object.entries(base.productosPorAccesorio)) {
    base.productosPorAccesorio[sku] = list.filter((s) => !products.has(s));
  }
  const inverse = new Map();
  for (const [product, accessories] of map) {
    base.accesoriosPorProducto[product] = accessories.map((a) => a.sku);
    const columns = {};
    for (const a of accessories) if (columns[a.sku] == null) columns[a.sku] = a.column;
    base.columnaEnProducto[product] = columns;
    for (const a of accessories) {
      if (!inverse.has(a.sku)) inverse.set(a.sku, []);
      inverse.get(a.sku).push(product);
    }
  }
  for (const [sku, list] of inverse) base.productosPorAccesorio[sku] = list;
  return base;
}
