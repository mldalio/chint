// Árbol de familias del catálogo para el mega menú, el drawer, 01 Home y 07 Nosotros.
// Sale del catálogo (catalogo.js: Typesense o fixture): Nivel 1 = macro_familia · Nivel 2 = familia, con la
// cantidad de productos. La interfaz (getMenuFamilies) no cambia.
import { loadCatalog } from './catalogo.js';
import { skuToSlug } from './slug.js';
import names from './nombres-familias.json';
import { macroName, familyName } from './nombres.js';
// PROVISORIO: imagen de cada categoría (01 Home) exportada de Figma. TODO (datos): imagen de cada categoría en la base.
import categoryImages from '../../demo/fixtures/imagenes-categorias.json';

/** URL de la página de una familia o subfamilia: /productos/<familia>/<subfamilia> (docs/urls.md). */
export const familyHref = (...slugs) => ['/productos', ...slugs].join('/');

const ordered = (items, table) => {
  const order = Object.keys(table);
  const rank = (code) => (order.includes(code) ? order.indexOf(code) : order.length);
  return [...items].sort((a, b) => rank(a.code) - rank(b.code) || b.count - a.count);
};

/**
 * Agrupa por `keyOf` y cuenta. La base no tiene imagen de familia: `images` son las de los primeros productos que tienen
 * una (hasta MAX_IMAGES, sin repetir) y `image` la primera. Se guardan varias porque la URL de un producto puede no
 * existir (403/404): quien la muestra prueba la siguiente si una no carga.
 */
const MAX_IMAGES = 24;
const tally = (list, keyOf) => {
  const map = new Map();
  for (const p of list) {
    const code = keyOf(p);
    if (!code) continue;
    if (!map.has(code)) map.set(code, { code, count: 0, image: null, images: [], products: [] });
    const e = map.get(code);
    e.count += 1;
    if (p.image && e.images.length < MAX_IMAGES && !e.images.includes(p.image)) e.images.push(p.image);
    e.image = e.images[0] ?? null;
    e.products.push(p);
  }
  return [...map.values()];
};

/**
 * Nunca falla (como cuando el árbol venía importado en el bundle): sin datos, devuelve una lista vacía y el menú
 * queda sin familias.
 * @returns {Promise<Array<{ code, name, slug, href, count, image, families: Array<{ code, name, slug, href, count, image, images }> }>>}
 */
export async function getMenuFamilies() {
  let products;
  try {
    ({ products } = await loadCatalog());
  } catch (e) {
    console.warn('[chint] Menú sin familias: no se pudieron leer los productos.', e);
    return [];
  }
  return ordered(tally(products, (p) => p.macro), names.macro).map((m) => {
    const slug = skuToSlug(m.code);
    return {
      code: m.code,
      name: macroName(m.code),
      slug,
      href: familyHref(slug),
      image: categoryImages[slug] ?? null,
      count: m.count,
      families: ordered(tally(m.products, (p) => p.family), names.familia).map((f) => ({
        code: f.code,
        name: familyName(f.code, m.code),
        slug: skuToSlug(f.code),
        href: familyHref(slug, skuToSlug(f.code)),
        count: f.count,
        image: f.image,
        images: f.images,
      })),
    };
  });
}
