/**
 * Slug de producto a partir del SKU (decisión 2026-11-30, ver docs/decisiones.md).
 *
 * Regla: minúsculas → sin tildes → todo lo que no sea a-z o 0-9 pasa a "-" →
 * guiones repetidos se juntan → sin guiones al principio ni al final.
 *
 *   "NXB-63 1P C10 6kA"   → "nxb-63-1p-c10-6ka"
 *   "NXM-125S/3300 100A"  → "nxm-125s-3300-100a"
 *   "NXJ-12V-2Z1(B)"      → "nxj-12v-2z1-b"
 *
 * El slug de cada ítem del CMS de Webflow se carga con esta misma regla.
 * El SKU sigue siendo el identificador; el slug solo arma la URL.
 */
export function skuToSlug(sku) {
  return String(sku)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
