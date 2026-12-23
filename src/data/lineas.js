// Líneas de producto que comparten familia y tipo en la base pero no son versiones del mismo producto (decisión
// 2026-12-23). Sin esto, el selector de variantes de la ficha pasaría de un NVF2G a un NVF2L, o de un relé de disparo a
// un contacto auxiliar. Son pocas familias: por eso se separan acá, por el comienzo del SKU, y no con la columna Serie.
// Si un producto trae `serie`, manda la serie (catalogo.js · variantGroups).
//
// Clave: código de Familia de la base. Valor: comienzos de SKU, uno por línea. Un SKU que no empieza con ninguno queda
// con los demás de su familia y tipo.
const LINES = {
  'VARIADOR VELOCIDAD': ['NVF2G-S', 'NVF2G', 'NVF2L', 'NVF3M'],
  'RELE ELECTRONICO': ['NJYB3', 'NJB1'],
  'COMANDO DE CAPACITOR': ['NXCC', 'CJ19'],
  'RIEL DIN - PROTECTOR': ['NJVA1', 'OUVR'],
  'RIEL DIN - ACCESORIO': ['SHT', 'OUVT', 'AX', 'AL', 'LMI', 'XF9', 'Ex9LE', 'CBB', 'EK'],
  MULTIMEDIDOR: ['DTSU666', 'DDSU666', 'PD666', 'PD7777'],
  SOLAR: ['CPS', 'S-WE'],
};

/**
 * Línea de un SKU dentro de su familia: el comienzo más largo que coincide (NVF2G-S antes que NVF2G).
 * @param {string} sku
 * @param {string | null} family código de Familia de la base
 * @returns {string} '' si la familia no está en la lista o el SKU no coincide con ninguna línea
 */
export function productLine(sku, family) {
  const code = sku.toUpperCase();
  return (LINES[family] ?? [])
    .filter((line) => code.startsWith(line.toUpperCase()))
    .sort((a, b) => b.length - a.length)[0] ?? '';
}
