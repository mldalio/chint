// PROVISORIO (decisiones 2026-12-16 y 2026-12-21). La base va a traer solo Compatible_1, Compatible_2, … (SKU).
// Qué es cada número no viene en la base: está en COMPATIBLE_GROUPS. La clave es el código de Familia.
// Tres familias tienen dos líneas con significados distintos; ahí la clave suma la línea (compatibleScheme).
// Mientras el campo no exista, los SKU salen de un CSV por línea (compatibilityCsvUrls).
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

const MCCB = {
  1: 'Contacto auxiliar de posición (AX)',
  2: 'Contacto abierto por falla (AL)',
  3: 'Contacto AX + AL',
  4: 'Relé mínima tensión (UVT)',
  5: 'Relé de disparo remoto (SHT)',
  6: 'Manija a puerta',
  7: 'Mando motorizado (MD)',
  8: 'Terminal prolongado',
  9: 'Enclavam. mecánico',
};

const NXB_63 = {
  1: 'Aux. posición',
  2: 'Aux. abierto por falla',
  3: 'Bobina de disparo remoto',
  4: 'Protección tensión',
  5: 'Bloqueo a candado',
  6: 'Conmutación (2 térmicas)',
};

const NF2 = {
  1: '4º polo',
  2: 'Barras',
  3: 'Contactos auxiliares',
  4: 'Manija a puerta',
};

const NH_FUSE = {
  1: 'Fusibles NH gG compatibles (mismo tamaño, In ≤ In seccionador)',
  2: 'Herramienta',
};

const NP8 = {
  1: 'Bloques de contacto',
  2: 'Repuesto LED (mismo color y tensión)',
  3: 'Montaje',
  4: 'Caja vacía 22 mm IP65',
  5: 'Porta etiqueta',
  6: 'Aro amarillo',
};

/**
 * Número de columna → nombre del grupo en la ficha. Clave = código de Familia de la base,
 * o Familia + línea cuando la misma familia tiene dos significados (ver compatibleScheme).
 * Compatible_1 no significa lo mismo en dos familias. Las que no están acá todavía no tienen nombre:
 * el accesorio se agrupa por su subfamilia hasta que se cargue la familia.
 * Los nombres salen del encabezado de la planilla de compatibilidad. Se saca «(ver hoja …)»: es una nota interna.
 */
export const COMPATIBLE_GROUPS = {
  'CAJA MOLDEADA FIJA': MCCB,
  'CAJA MOLDEADA ELECTR': MCCB,
  'CAJA MOLDEADA DIFERENCIAL': MCCB,
  'CAJA MOLDEADA SECCIONADOR': MCCB,
  GUARDAMOTORES: {
    1: 'Contacto auxiliar frontal',
    2: 'Contacto lateral posición + falla',
    3: 'Contacto auxiliar lateral',
    4: 'Bobinas de disparo',
    5: 'Manija a puerta',
    6: 'Puente a contactor',
    7: 'Caja IP55 (casetina)',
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
    9: 'Relé térmico NXR compatible',
    10: 'Base relé térmico',
  },
  'CONTACTORES MINI': {
    1: 'Contacto auxiliar superior',
    2: 'Relé térmico NXR-12',
    3: 'Base relé térmico',
  },
  'R. TERMICO-CONTACTOR': {
    1: 'Montaje',
  },
  'RIEL DIN-TERMICAS 6': NXB_63,
  'RIEL DIN-TERMICAS 10': NXB_63,
  'RIEL DIN NXB-125': {
    1: 'Aux. posición',
    2: 'Aux. abierto por falla',
    3: 'Bobina de disparo remoto',
    4: 'Protección tensión',
    5: 'Conmutación (2 térmicas)',
  },
  'CONMUTADOR NF2': NF2,
  'SECCIONADOR NF2': NF2,
  'BASE FUSIBLE NH': {
    1: 'Fusibles NH gG compatibles (mismo tamaño, In ≤ In base)',
    2: 'Herramienta',
  },
  'BASE FUSIBLE RT28': {
    1: 'Fusibles cilíndricos gG compatibles',
  },
  'SECCIONADOR FUSIBLE': NH_FUSE,
  'RELE AUXILIAR': {
    1: 'Base',
    2: 'Accesorio',
  },
  'INDICADOR LUMINOSO NP8': NP8,
  'PULSADOR Y SELECTORA NP8': NP8,
  'CONJUNTO ARMADO': {
    1: 'Controlador',
    2: 'TC secundario',
  },
  'INT. ABIERTO EN AIRE': {
    1: 'Mínima tensión (UVT)',
    2: 'Cierre remoto 230VCA',
    3: 'Disparo remoto 230VCA',
    4: 'Cobertor de pulsadores',
    5: 'Interfaz Modbus RU',
    6: 'Unidad prueba SPTU',
    7: 'Conexión',
  },
};

/**
 * Clave de COMPATIBLE_GROUPS para este producto.
 * La familia alcanza salvo en tres casos de la planilla: minicontactores (misma familia CONTACTORES),
 * bases RT28 frente a RT36 (misma familia BASE FUSIBLE) y NXB-125 frente a NXB-63 (misma familia RIEL DIN-TERMICAS 10).
 */
export function compatibleScheme(product) {
  const family = product?.family;
  if (!family) return null;
  if (family === 'CONTACTORES' && /mini/i.test(product.subfamily ?? '')) return 'CONTACTORES MINI';
  if (family === 'BASE FUSIBLE' && /^RT28/i.test(product.sku ?? '')) return 'BASE FUSIBLE RT28';
  if (family === 'BASE FUSIBLE' && /^RT36/i.test(product.sku ?? '')) return 'BASE FUSIBLE NH';
  if (family === 'RIEL DIN-TERMICAS 10' && /^NXB-125(?:\s|$)/i.test(product.sku ?? '')) return 'RIEL DIN NXB-125';
  return family;
}

/** Nombre del grupo para ese producto y esa columna, o null si su línea todavía no está cargada. */
export function compatibleGroup(product, column) {
  const scheme = compatibleScheme(product);
  return (scheme && COMPATIBLE_GROUPS[scheme]?.[column]) ?? null;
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
