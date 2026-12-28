// Árbol de familias del catálogo para el mega menú, el drawer, 01 Home y 07 Nosotros.
// Nivel 1 = macro_familia · Nivel 2 = familia, con la cantidad de productos.
//
// Con Typesense el árbol viaja en el bundle (menu-familias.json, scripts/familias.mjs): el menú no espera
// el catálogo. Nombres, orden y fotos de categoría se aplican acá, así un cambio de nombre no exige
// regenerar el archivo. Modo fixture: se arma del catálogo local, que ya está en el disco.
import { source } from './typesense.config.js';
import { loadCatalog } from './catalogo.js';
import { skuToSlug } from './slug.js';
import names from './nombres-familias.json';
import menu from './menu-familias.json';
import { macroName, familyName } from './nombres.js';
// PROVISORIO: imagen de cada categoría (01 Home) exportada de Figma. TODO (datos): imagen de cada categoría en la base.
import categoryImages from '../../demo/fixtures/imagenes-categorias.json';
// Imagen de cada categoría en el bento de 01 Home: collage de 3 productos de la base (decisión 2026-12-16). TODO (datos): URL definitiva de los PNG.
import categoryCollages from '../../demo/fixtures/collages-categorias.json';

// PROVISORIO: dos fotos sueltas por línea para el bento de 01 Home (2026-12-28; demo/explorar/collage-tool/pares.mjs).
// TODO (datos): URL definitiva de los PNG.
import categoryPairs from '../../demo/fixtures/pares-categorias.json';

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

/** Productos del catálogo → filas { code, count, families: [{ code, count, image }] }, sin nombres ni orden. */
function rowsFromProducts(products) {
  return tally(products, (p) => p.macro).map((m) => ({
    code: m.code,
    count: m.count,
    families: tally(m.products, (p) => p.family).map((f) => ({ code: f.code, count: f.count, image: f.image })),
  }));
}

/** Filas del árbol → lo que consumen el navbar, la Home, Nosotros y el blog. */
function present(rows) {
  return ordered(rows, names.macro).map((m) => {
    const slug = skuToSlug(m.code);
    return {
      code: m.code,
      name: macroName(m.code),
      slug,
      href: familyHref(slug),
      image: categoryImages[slug] ?? null,
      collage: categoryCollages[slug] ?? null,
      pair: categoryPairs[slug] ?? null,
      count: m.count,
      families: ordered(m.families, names.familia).map((f) => ({
        code: f.code,
        name: familyName(f.code, m.code),
        slug: skuToSlug(f.code),
        href: familyHref(slug, skuToSlug(f.code)),
        count: f.count,
        image: f.image ?? null,
      })),
    };
  });
}

/**
 * Nunca falla: sin datos, devuelve una lista vacía y el menú queda sin familias.
 * Con Typesense resuelve en el acto (el árbol ya está en el bundle).
 * @returns {Promise<Array<{ code, name, slug, href, count, image, collage, families: Array<{ code, name, slug, href, count, image }> }>>}
 */
export async function getMenuFamilies() {
  try {
    if (source === 'typesense') return present(menu.macros ?? []);
    const { products } = await loadCatalog();
    return present(rowsFromProducts(products));
  } catch (e) {
    console.warn('[chint] Menú sin familias: no se pudieron leer los productos.', e);
    return [];
  }
}
