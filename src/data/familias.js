// Árbol de familias del catálogo para el mega menú y el drawer.
// Hoy lee demo/fixtures/familias.json (generado por scripts/familias.mjs desde el CSV); con Typesense
// será una consulta facetada por Macro_Familia y Familia. La interfaz (getMenuFamilies) no cambia.
import data from '../../demo/fixtures/familias.json';
import names from './nombres-familias.json';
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
 * @returns {Promise<Array<{ code, name, slug, href, count, image, families: Array<{ code, name, slug, href, count, image }> }>>}
 */
export async function getMenuFamilies() {
  return ordered(data, names.macro).map((m) => ({
    code: m.code,
    name: names.macro[m.code] ?? m.code,
    slug: m.slug,
    href: familyHref(m.slug),
    image: categoryImages[m.slug] ?? null,
    count: m.count,
    families: ordered(m.families, names.familia).map((f) => ({
      code: f.code,
      name: names.familia[f.code] ?? f.code,
      slug: f.slug,
      href: familyHref(m.slug, f.slug),
      count: f.count,
      image: f.image,
    })),
  }));
}
