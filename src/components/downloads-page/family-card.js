// Card de familia con foto de producto (referencia de diseño 1785:38), compartida por 05 Descargas («Buscá por familia»)
// (antes también en 01 Home, para comparar con el bento; se quitó el 2026-12-17). Fondo bg/subtle, «Nombre · 247 descargas» arriba, foto del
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

/** `f`: { name, slug, href, count }. `label(n)`: cantidad para el nombre accesible («247 descargas»). `unit(n)`: la palabra
 *  que va chica después del número («descargas»). */
export function familyCard(f, label, unit) {
  const img = el('img', { src: `${FAMILY_IMAGE_BASE}/${f.slug}.webp`, alt: '', width: 288, height: 288, loading: 'lazy' });
  const art = el('span', { class: 'fam-art' }, img);
  const placeholder = icon('placeholder-image');
  placeholder.classList.add('fam-placeholder');
  img.addEventListener('error', () => { img.remove(); art.append(placeholder); }, { once: true });
  return el('a', { class: 'fam-card', href: f.href, 'aria-label': `${f.name}, ${label(f.count)}` }, art,
    // «Riel DIN · 247 descargas» en una línea, alineado a la izquierda (2026-12-17): el número en el tamaño del nombre
    // (más liviano y en gris) y la palabra chica. El número sigue al nombre y corta el largo de la línea.
    el('span', { class: 'fam-text role-body-xl-strong', 'aria-hidden': 'true' },
      // El «·» queda pegado al nombre (espacio duro); número y palabra no se separan: si no entran, bajan juntos.
      el('span', { class: 'fam-name' }, f.name), '\u00a0', el('span', { class: 'fam-count' }, '·'), ' ',
      el('span', { class: 'fam-qty' },
        el('span', { class: 'fam-count' }, fmt.format(f.count)), ' ',
        el('span', { class: 'fam-unit role-body-sm' }, unit(f.count)))));
}
