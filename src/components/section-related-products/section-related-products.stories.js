// Stories de <chint-section-related-products>. Plantilla: docs/storybook.md.
import { attrs } from '../../../.storybook/helpers.js';
import './section-related-products.js';
import '../card-product/card-product.js';
import '../tag-feature/tag-feature.js';
import readme from './README.md?raw';

const IMG = 'https://s3.coresagroup.com/CHINT/B2B/925735.png';
const NAMES = ['NXC-25 220V 50/60Hz', 'NXC-32 220V 50/60Hz', 'NXC-40 220V 50/60Hz', 'NXC-50 220V 50/60Hz', 'NXC-65 220V 50/60Hz', 'NXC-80 220V 50/60Hz', 'NXC-95 220V 50/60Hz', 'NXC-115 220V 50/60Hz', 'NXC-150 220V 50/60Hz', 'NXC-185 220V 50/60Hz', 'NXC-225 220V 50/60Hz', 'NXC-265 220V 50/60Hz'];

const card = (name, i, withImage = true) => `
  <chint-card-product show-copy-code href="#">
    ${withImage ? `<img slot="image" src="${IMG}" alt="">` : ''}
    <chint-tag-feature slot="pills">3P</chint-tag-feature><chint-tag-feature slot="pills">${25 + i * 5} A</chint-tag-feature>
    ${name}
    <span slot="description">CONTACTOR CHINT - In: ${25 + i * 5}A - 3-POLOS + Aux: 1NA+1NC - Bob: 220VCA</span>
  </chint-card-product>`;

const section = ({ title, count, link, controls, bleed, images = true }) => `
  <chint-section-related-products ${attrs({ href: '#', 'show-link': link, controls, bleed })}>
    <h2 slot="title">${title}</h2>
    ${NAMES.slice(0, count).map((n, i) => card(n, i, images)).join('')}
  </chint-section-related-products>`;

export default {
  title: 'Ficha de producto/section-related-products',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } }, layout: 'fullscreen' },
  args: { title: 'Productos relacionados', count: 12, link: true, controls: 'bottom', bleed: false },
  argTypes: {
    title: { control: 'text', description: 'Slot title (h2 de la página)' },
    count: { control: { type: 'number', min: 0, max: 12 }, description: 'Cantidad de <chint-card-product> hijas (5 · 3 · 1 por página según el ancho)' },
    link: { control: 'boolean', description: '`show-link`: «Ver todos» (con `href`)' },
    controls: { control: 'inline-radio', options: ['bottom', 'top'], description: 'Dónde van las flechas' },
    bleed: { control: 'boolean', description: 'Exploración (sin nodo en Figma): el carrusel llega a los bordes y la siguiente card asoma' },
  },
  render: section,
};

/** Una instancia con todos los controles. Cambiá el ancho del viewport para ver 5 · 3 · 1 cards por página. */
export const Playground = {};

/** `controls`: bottom (la ficha, con «Ver todos» arriba) y top (Destacados de 01 Home, sin link). */
export const ControlsPosition = {
  render: (args) => `
    <p style="font:12px 'Futura BT',sans-serif;margin:16px;color:#5a5a5a">controls="bottom" · con «Ver todos»</p>
    ${section({ ...args, controls: 'bottom', link: true })}
    <p style="font:12px 'Futura BT',sans-serif;margin:16px;color:#5a5a5a">controls="top" · sin link</p>
    ${section({ ...args, controls: 'top', link: false, title: 'Destacados' })}`,
};

/** Menos cards que una página: no hay flechas ni puntos. */
export const FewCards = {
  render: (args) => [1, 3, 5].map((count) => section({ ...args, count, title: `${count} card${count > 1 ? 's' : ''}` })).join(''),
};

/** Sin cards (la banda queda con su encabezado). */
export const Empty = { args: { count: 0 } };

/** Sin imagen en las cards (placeholder). */
export const NoImage = { render: (args) => section({ ...args, images: false }) };

/** `max-dots="3"`: como mucho tres puntos, aunque haya más páginas (carrusel de familias de 05 Descargas). */
export const MaxDots = {
  render: (args) => section(args).replace('<chint-section-related-products ', '<chint-section-related-products max-dots="3" '),
};

/** Exploración con `bleed`: el carrusel llega a los bordes. */
export const Bleed = { args: { bleed: true } };
