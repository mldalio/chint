// Stories de <chint-card-product>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './card-product.js';
import '../tag-feature/tag-feature.js';
import '../code-guide/code-guide.js';
import readme from './README.md?raw';

const DESC = 'CONTACTOR CHINT NXC-25 - In:25A - 3-POLOS + Aux: 1NA+1NC - Bob: 220VCA';
const IMG = 'https://s3.coresagroup.com/CHINT/B2B/925735.png';

// Las pills y la descripción llegan por slot, igual que en las páginas.
const card = ({ name, description, pills, image, badge, ...props }) => `
  <chint-card-product ${attrs(props)}>
    ${image ? `<img slot="image" src="${image}" alt="">` : ''}
    ${badge ? `<chint-tag-feature slot="badge" tone="accent">${badge}</chint-tag-feature>` : ''}
    ${(pills || []).map((p) => `<chint-tag-feature slot="pills">${p}</chint-tag-feature>`).join('')}
    ${name}
    ${description ? `<span slot="description">${description}</span>` : ''}
  </chint-card-product>`;

export default {
  title: 'Cards y bloques/card-product',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { layout: 'desktop', name: 'NXC-25 220V 50/60Hz', description: DESC, pills: ['3P', '25 A', '220 VCA'], image: IMG,
    'show-copy-code': true, 'show-downloads': true, href: '#' },
  argTypes: {
    layout: { control: 'inline-radio', options: ['desktop', 'mobile-1-column', 'mobile-2-columns'], description: 'Layout (no es un breakpoint: lo elige el listado)' },
    name: { control: 'text', description: 'Name (contenido, slot por defecto)' },
    description: { control: 'text', description: 'Slot description' },
    pills: { control: 'object', description: 'Slot pills: hasta 3 <chint-tag-feature> (atributos)' },
    image: { control: 'text', description: 'Slot image (URL). Vacío: placeholder/image' },
    badge: { control: 'text', description: 'Slot badge: chip arriba a la izquierda de la imagen, por ejemplo «Nuevo»' },
    'show-copy-code': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    'show-downloads': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    href: { control: 'text', description: '«Ver producto» es el link a la ficha' },
    'reserve-pills': { control: 'boolean', description: 'Sin pills, reserva su fila (nombres alineados en la grilla)' },
  },
  render: (args) => box(args.layout === 'desktop' ? 280 : 390, card(args)),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Layout (Desktop · Mobile 1 column · Mobile 2 columns), como en el set de Figma. */
export const Variants = {
  render: (args) => grid([
    ['desktop (280)', box(280, card({ ...args, layout: 'desktop' }))],
    ['mobile-1-column (390)', box(390, card({ ...args, layout: 'mobile-1-column' }))],
    ['mobile-2-columns (190)', box(190, card({ ...args, layout: 'mobile-2-columns' }))],
  ], { min: 390, gap: 40 }),
};

/** Texto largo, sin imagen, sin pills ni descripción, y con 3 pills (el máximo, 2026-12-23; Figma tiene 4). */
export const Content = {
  render: (args) => grid([
    ['nombre largo', box(280, card({ ...args, name: 'NXMS-1000H/3300 1000A CAJA MOLDEADA CON REGULACIÓN TERMOMAGNÉTICA', description: DESC + ' - ' + DESC }))],
    ['sin imagen', box(280, card({ ...args, image: '' }))],
    ['sin pills ni descripción', box(280, card({ ...args, pills: [], description: '' }))],
    ['3 pills', box(280, card({ ...args, pills: ['3P', '25 A', '220 VCA'] }))],
    ['sin acciones', box(280, card({ ...args, 'show-copy-code': false, 'show-downloads': false }))],
  ], { min: 300, gap: 40 }),
};

/** Chip «Nuevo» arriba a la izquierda de la imagen (slot badge), en los tres layouts. */
export const Badge = {
  args: { badge: 'Nuevo' },
  render: (args) => grid([
    ['desktop (280)', box(280, card({ ...args, layout: 'desktop' }))],
    ['mobile-1-column (390)', box(390, card({ ...args, layout: 'mobile-1-column' }))],
    ['mobile-2-columns (190)', box(190, card({ ...args, layout: 'mobile-2-columns' }))],
    ['sin imagen', box(280, card({ ...args, image: '' }))],
  ], { min: 390, gap: 40 }),
};
