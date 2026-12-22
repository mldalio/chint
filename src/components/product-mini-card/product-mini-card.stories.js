// Stories de <chint-product-mini-card>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './product-mini-card.js';
import readme from './README.md?raw';

const IMG = 'https://s3.coresagroup.com/CHINT/B2B/925735.png';
const card = ({ name, link, image, ...props }) => `
  <chint-product-mini-card ${attrs(props)}>
    ${image ? `<img slot="image" src="${image}" alt="">` : ''}
    ${name}
    ${link ? `<span slot="link">${link}</span>` : ''}
  </chint-product-mini-card>`;

export default {
  title: 'Componentes — Blog/product-mini-card',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { name: 'Contactor CHINT NXC-25', link: 'Ver producto', image: IMG, href: '#' },
  argTypes: {
    name: { control: 'text', description: 'Name (contenido, slot por defecto)' },
    link: { control: 'text', description: 'Slot link («Ver producto»)' },
    image: { control: 'text', description: 'Slot image (URL). Sin foto, el recuadro queda vacío' },
    href: { control: 'text', description: 'Toda la card es un <a> a la ficha' },
    target: { control: 'text', description: 'target del link' },
  },
  render: (args) => box(320, card(args)),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Nombre largo, sin foto, sin link y ancho angosto. */
export const Content = {
  render: (args) => grid([
    ['nombre largo', box(320, card({ ...args, name: 'Interruptor automático de caja moldeada NM8N-250S 3P 250 A con regulación termomagnética' }))],
    ['sin foto', box(320, card({ ...args, image: '' }))],
    ['sin texto de link', box(320, card({ ...args, link: '' }))],
    ['ancho angosto (240)', box(240, card({ ...args }))],
  ], { min: 340, gap: 24 }),
};

/** Varias en una sidebar. */
export const Stack = {
  render: (args) => box(320, `<div style="display:grid;gap:var(--chint-space-gap-md)">${['NXC-25', 'NXR-25', 'F5-T2'].map((n) => card({ ...args, name: `Producto CHINT ${n}` })).join('')}</div>`),
};
