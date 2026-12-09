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
 * Agrupa por `keyOf` y cuenta. La base no tiene imagen de familia: `image` es la del primer producto que tiene una
 * (decisión 2026-12-09: no se buscan otras; si esa URL no carga, quien la muestra dibuja el placeholder).
 */
const tally = (list, keyOf) => {
  const map = new Map();
  for (const p of list) {
    const code = keyOf(p);
    if (!code) continue;
    if (!map.has(code)) map.set(code, { code, count: 0, image: null, products: [] });
    const e = map.get(code);
    e.count += 1;
    if (!e.image && p.image) e.image = p.image;
    e.products.push(p);
  }
  return [...map.values()];
};

/**
 * Nunca falla (como cuando el árbol venía importado en el bundle): sin datos, devuelve una lista vacía y el menú
 * queda sin familias.
 * @returns {Promise<Array<{ code, name, slug, href, count, image, families: Array<{ code, name, slug, href, count, image }> }>>}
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
      })),
    };
  });
}
