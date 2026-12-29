// Card de familia con foto de producto (referencia de diseño 1785:38), compartida por 05 Descargas («Explorá por familia»)
// (antes también en 01 Home, para comparar con el bento; se quitó el 2026-12-17). Fondo bg/subtle, nombre a la izquierda y número a la derecha arriba, foto del
// producto abajo cortada por el borde; con hover la card se pone azul de marca. Toda la card es un link.
// PROVISORIO: sin nodo de componente en Figma. TODO (diseño): card y tamaños.
import { icon } from '../../base/icons.js';

/** PROVISORIO: ruta de la demo; en producción las imágenes tienen que servirse desde jsDelivr o Webflow.
 *  TODO (equipo/datos): imagen de familia en la base y qué producto representa a cada una. */
export const FAMILY_IMAGE_BASE = '/demo/assets/familias';

const fmt = new Intl.NumberFormat('es-AR');

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) n.setAttribute(k, v === true ? '' : v);
  n.append(...children.flat().filter((c) => c != null));
  return n;
};

/** `f`: { name, slug, href, count }. `label(n)`: cantidad para el nombre accesible («247 descargas»). */
export function familyCard(f, label) {
  const img = el('img', { src: `${FAMILY_IMAGE_BASE}/${f.slug}.webp`, alt: '', width: 288, height: 288, loading: 'lazy' });
  const art = el('span', { class: 'fam-art' }, img);
  const placeholder = icon('placeholder-image');
  placeholder.classList.add('fam-placeholder');
  img.addEventListener('error', () => { img.remove(); art.append(placeholder); }, { once: true });
  return el('a', { class: 'fam-card', href: f.href, 'aria-label': `${f.name}, ${label(f.count)}` }, art,
    // Arriba: nombre a la izquierda y solo el número a la derecha (2026-12-17). La cantidad completa («247 descargas»)
    // va en el nombre accesible del link.
    el('span', { class: 'fam-text role-body-xl-strong', 'aria-hidden': 'true' },
      el('span', { class: 'fam-name' }, f.name),
      el('span', { class: 'fam-count' }, fmt.format(f.count))));
}
