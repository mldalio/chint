// Card de familia con foto de producto (referencia de diseño 1785:38), compartida por 05 Descargas («Buscá por familia»)
// y 01 Home (comparación con el bento, exploración 2026-12-17). Fondo bg/subtle, nombre y cantidad («247 productos», debajo y más chica) arriba, foto del
// producto abajo cortada por el borde; con hover la card se pone azul de marca. Toda la card es un link.
// PROVISORIO: sin nodo de componente en Figma. TODO (diseño): card y tamaños.
import { icon } from '../../base/icons.js';

/** PROVISORIO: ruta de la demo; en producción las imágenes tienen que servirse desde jsDelivr o Webflow.
 *  TODO (equipo/datos): imagen de familia en la base y qué producto representa a cada una. */
export const FAMILY_IMAGE_BASE = '/demo/assets/familias';

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) n.setAttribute(k, v === true ? '' : v);
  n.append(...children.flat().filter((c) => c != null));
  return n;
};

/** `f`: { name, slug, href, count }. `label(n)`: texto de la cantidad («247 descargas» en Descargas, «247 productos» en Home), visible y en el nombre accesible. */
export function familyCard(f, label) {
  const img = el('img', { src: `${FAMILY_IMAGE_BASE}/${f.slug}.webp`, alt: '', width: 288, height: 288, loading: 'lazy' });
  const art = el('span', { class: 'fam-art' }, img);
  const placeholder = icon('placeholder-image');
  placeholder.classList.add('fam-placeholder');
  img.addEventListener('error', () => { img.remove(); art.append(placeholder); }, { once: true });
  return el('a', { class: 'fam-card', href: f.href, 'aria-label': `${f.name}, ${label(f.count)}` }, art,
    // Nombre arriba y la cantidad debajo, más chica y centrados (2026-12-17).
    el('span', { class: 'fam-text', 'aria-hidden': 'true' },
      el('span', { class: 'fam-name role-body-xl-strong' }, f.name), el('span', { class: 'fam-count role-body' }, label(f.count))));
}
