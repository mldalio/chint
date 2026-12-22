// Stories de <chint-product-related-group>. Plantilla: docs/storybook.md.
import { attrs, box } from '../../../.storybook/helpers.js';
import './product-related-group.js';
import '../product-related-row/product-related-row.js';
import '../tag-feature/tag-feature.js';
import readme from './README.md?raw';

const IMG = 'https://s3.coresagroup.com/CHINT/B2B/925735.png';
const NAMES = ['Contacto auxiliar frontal 1NA+1NC', 'Contacto auxiliar lateral 1NA', 'Contacto auxiliar lateral 1NC', 'Bloque temporizador 0,1–30 s', 'Enclavamiento mecánico', 'Supresor de sobretensión', 'Kit de bornes', 'Tapa precintable', 'Base para riel DIN'];

const row = (name, i, { image = true, pills = true } = {}) => `
  <chint-product-related-row href="#" show-arrow>
    ${pills ? `<chint-tag-feature slot="pills">${i % 2 ? 'Lateral' : 'Frontal'}</chint-tag-feature>` : ''}
    ${image ? `<img slot="image" src="${IMG}" alt="">` : ''}
    ${name}<span slot="detail">NXC-AUX-${i + 10}</span>
  </chint-product-related-row>`;

const group = ({ title, seeMore, count, open, expanded, image = true, pills = true }) => `
  <chint-product-related-group ${attrs({ open, expanded })}>
    <span slot="title">${title}</span>
    ${seeMore ? `<span slot="see-more">${seeMore}</span>` : ''}
    ${NAMES.slice(0, count).map((n, i) => row(n, i, { image, pills })).join('')}
  </chint-product-related-group>`;

export default {
  title: '9 · Ficha de producto/product-related-group',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Contactos auxiliares', seeMore: 'Ver los 9 contactos auxiliares ↓', count: 9, open: true, expanded: false },
  argTypes: {
    title: { control: 'text', description: 'Slot title' },
    seeMore: { control: 'text', description: 'Slot see-more (se muestra solo con más de 3 filas)' },
    count: { control: { type: 'number', min: 0, max: 9 }, description: 'Cantidad de filas hijas (product/related-row). Se ven 3 hasta expandir' },
    open: { control: 'boolean', description: 'State (Open · Closed): acordeón' },
    expanded: { control: 'boolean', description: 'Lista completa (lo alterna el pie)' },
  },
  render: (args) => box(720, group(args)),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Abierto, cerrado y expandido. */
export const States = {
  render: (args) => [
    ['open (3 de 9)', { open: true }], ['closed', { open: false }], ['expanded (9 filas)', { open: true, expanded: true }],
  ].map(([l, p]) => `<p style="font:12px 'Futura BT',sans-serif;margin:16px 0 0">${l}</p>${box(720, group({ ...args, ...p }))}`).join(''),
};

/** Con 3 filas o menos no hay pie «Ver más». */
export const FewRows = {
  render: (args) => [1, 3].map((count) => box(720, group({ ...args, count, title: `${count} fila${count > 1 ? 's' : ''}` }))).join(''),
};

/** Sin filas, sin imagen y sin chips. */
export const Content = {
  render: (args) => [
    box(720, group({ ...args, count: 0, title: 'Sin accesorios' })),
    box(720, group({ ...args, count: 4, title: 'Sin imagen', image: false })),
    box(720, group({ ...args, count: 4, title: 'Sin chips', pills: false })),
    box(360, group({ ...args, count: 4, title: 'Título largo de un grupo de accesorios compatibles con la serie NXC' })),
  ].join(''),
};

/** Ancho Mobile (390). */
export const Mobile = { render: (args) => box(390, group(args)) };
