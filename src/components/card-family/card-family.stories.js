// Stories de <chint-card-family>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './card-family.js';
import readme from './README.md?raw';
import img from '../../../demo/assets/familias/comando-motor.webp';

const card = ({ title, detail, image, ...props }) => `
  <chint-card-family ${attrs(props)}>
    ${title}
    ${detail ? `<span slot="detail">${detail}</span>` : ''}
    ${image ? `<img slot="image" src="${image}" alt="">` : ''}
  </chint-card-family>`;

export default {
  title: '6 · Cards y bloques/card-family',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Termomagnéticas', detail: '48 productos', size: 'sm', layout: 'trailing', 'show-image': true, placeholder: false, 'show-arrow': true, href: '#', image: img },
  argTypes: {
    title: { control: 'text', description: 'Title (contenido, slot por defecto)' },
    detail: { control: 'text', description: 'Slot detail. Vacío: la línea no se muestra' },
    size: { control: 'inline-radio', options: ['sm', 'md'], description: 'Size' },
    layout: { control: 'inline-radio', options: ['trailing', 'leading'], description: 'Layout: imagen al final o al principio' },
    'show-image': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    placeholder: { control: 'boolean', description: 'Sin imagen, dibuja placeholder/image en vez de ocultar el recuadro' },
    'show-arrow': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    href: { control: 'text', description: 'Toda la card es un <a>' },
    image: { control: 'text', description: 'Slot image (URL)' },
  },
  render: (args) => box(args.size === 'md' ? 360 : 320, card(args)),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Size × Layout, como en el set de Figma. */
export const Variants = {
  render: (args) => grid(['sm', 'md'].flatMap((size) => ['trailing', 'leading'].map((layout) =>
    [`${size} · ${layout}`, box(size === 'md' ? 360 : 320, card({ ...args, size, layout }))])), { min: 340, gap: 32 }),
};

/** Título largo, sin imagen (con y sin placeholder), sin detalle y sin flecha. */
export const Content = {
  render: (args) => grid([
    ['título largo', box(320, card({ ...args, title: 'Interruptores automáticos de caja moldeada con regulación termomagnética', detail: '1.248 productos' }))],
    ['sin imagen (se oculta)', box(320, card({ ...args, image: '' }))],
    ['sin imagen, con placeholder', box(320, card({ ...args, image: '', placeholder: true }))],
    ['sin detalle', box(320, card({ ...args, detail: '' }))],
    ['sin flecha ni imagen', box(320, card({ ...args, 'show-arrow': false, 'show-image': false }))],
  ], { min: 340, gap: 32 }),
};
