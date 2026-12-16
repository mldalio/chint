// Fuente de datos del sitio. Único lugar con la conexión a Typesense: ningún otro archivo repite estos valores.
//
// La search key va escrita a propósito: es de solo búsqueda (documents:search), está limitada a la colección
// chint_productos y es pública por diseño (se ve igual en el navegador). Nunca poner acá la admin key.

/**
 * De dónde salen los productos:
 *   'typesense' → la colección de Typesense (producción y demo).
 *   'fixture'   → el JSON de la demo (demo/fixtures/productos.json, generado desde el CSV). Solo para desarrollar
 *                 sin conexión: en Webflow ese archivo no existe.
 */
export const source = 'typesense';

export const typesense = {
  host: 'typesense.coresagroup.com',
  port: 443,
  protocol: 'https',
  collection: 'chint_productos',
  searchKey: '9UX2U8cC4KLgWm3ib9MM2tcVhKfFb6cp',
  /** Campos donde busca el texto, en orden de peso. */
  queryBy: 'descripcion,sku,sub_familia,familia,serie',
  /**
   * Campos que pueden ser filtros. Los cuatro primeros arman la navegación (categoría, familia, tipo de producto);
   * el resto son filtros de atributos. Los demás campos de la colección no son filtros.
   */
  facets: [
    'macro_familia', 'familia', 'sub_familia', 'agrupar_como',
    'polos', 'corriente', 'tension', 'potencia', 'ip', 'contactos_auxiliares', 'tipo_proteccion',
    'cat_empleo', 'corr_cortocircuito', 'sensibilidad_fuga',
  ],
};

export const fixture = {
  productsUrl: '/demo/fixtures/productos.json',
};

/**
 * PROVISORIO: accesorios inferidos de las descripciones (scripts/accesorios-inferidos.mjs, decisión 2026-12-01).
 * Se usa con las dos fuentes hasta que grupo_accesorio y compatible_con estén cargados en Typesense. En Webflow el
 * archivo no existe: sin él, la ficha no muestra accesorios ni compatibilidad.
 */
export const accessoriesUrl = '/demo/fixtures/accesorios-inferidos.json';

/**
 * PROVISORIO (decisión 2026-12-16): una planilla por familia, solo con los SKU de Compatible_N.
 * Qué significa cada número está en COMPATIBLE_GROUPS, no en la planilla. Una familia nueva es otro archivo acá
 * y su entrada en ese diccionario.
 * En Webflow estos archivos no están: esos productos quedan como el resto.
 */
export const compatibilityCsvUrls = [
  '/demo/fixtures/source/compatibilidad-nxm.csv',
  '/demo/fixtures/source/compatibilidad-nxc.csv',
];
