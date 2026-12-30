// Migas de una portada (foto o azul de marca): «Inicio / <página>» en color/text/inverse, como 04 Productos.
// Las usan 05 Descargas, 07 Nosotros, 08 Blog y 09 Contacto (2026-12-30). La página ubica .hero-crumbs en su portada.
import './breadcrumbs.js';

const link = (tag, text, href) => {
  const n = document.createElement(tag);
  if (href) n.setAttribute('href', href);
  n.textContent = text;
  return n;
};

/** Primer nivel de todas las migas del sitio. */
export const homeCrumb = () => link('a', 'Inicio', '/');

/** @param {string} label nombre de la página actual */
export function heroCrumbs(label) {
  const box = document.createElement('div');
  box.className = 'hero-crumbs';
  const crumbs = document.createElement('chint-breadcrumbs');
  crumbs.append(homeCrumb(), link('span', label));
  box.append(crumbs);
  return box;
}

export const heroCrumbsCss = `
.hero-crumbs {
  --chint-color-text-tertiary: var(--chint-color-text-inverse);
  --chint-color-text-disabled: var(--chint-color-text-inverse);
  --chint-color-text-brand: var(--chint-color-text-inverse);
  --chint-color-text-link-hover: var(--chint-color-text-inverse);
  --chint-color-border-focus: var(--chint-color-text-inverse);
  min-block-size: var(--chint-type-body-sm-leading);
}
@media (hover: hover) and (pointer: fine) { .hero-crumbs a:hover { text-decoration: underline; } }
`;
