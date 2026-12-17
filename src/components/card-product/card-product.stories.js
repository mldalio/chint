// Stories de <chint-card-product>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './card-product.js';
import '../tag-feature/tag-feature.js';
import '../code-guide/code-guide.js';
import readme from './README.md?raw';

const DESC = 'CONTACTOR CHINT NXC-25 - In:25A - 3-POLOS + Aux: 1NA+1NC - Bob: 220VCA';
const IMG = 'https://s3.coresagroup.com/CHINT/B2B/925735.png';

// Las pills y la descripción llegan por slot, igual que en las páginas.
const card = ({ name, description, pills, image, ...props }) => `
  <chint-card-product ${attrs(props)}>
    ${image ? `<img slot="image" src="${image}" alt="">` : ''}
    ${(pills || []).map((p) => `<chint-tag-feature slot="pills">${p}</chint-tag-feature>`).join('')}
    ${name}
    ${description ? `<span slot="description">${description}</span>` : ''}
  </chint-card-product>`;

export default {
  title: '6 · Cards y bloques/card-product',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { layout: 'desktop', name: 'NXC-25 220V 50/60Hz', description: DESC, pills: ['3P', '25 A', '220 VCA'], image: IMG,
    'show-copy-code': true, 'show-code-info': false, 'show-downloads': true, href: '#' },
  argTypes: {
    layout: { control: 'inline-radio', options: ['desktop', 'mobile-1-column', 'mobile-2-columns'], description: 'Layout (no es un breakpoint: lo elige el listado)' },
    name: { control: 'text', description: 'Name (contenido, slot por defecto)' },
    description: { control: 'text', description: 'Slot description' },
    pills: { control: 'object', description: 'Slot pills: hasta 4 <chint-tag-feature>' },
    image: { control: 'text', description: 'Slot image (URL). Vacío: placeholder/image' },
    'show-copy-code': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    'show-code-info': { control: 'boolean', description: '«Cómo leer el código» (sin nodo en Figma): el código va subrayado y abre la guía. La página lo enciende solo si el código tiene definición' },
    'show-downloads': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    href: { control: 'text', description: '«Ver producto» es el link a la ficha' },
  },
  render: (args) => box(args.layout === 'desktop' ? 280 : 390, card(args)),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Layout (Desktop · Mobile 1 column · Mobile 2 columns), como en el set de Figma. */
export const Layouts = {
  render: (args) => grid([
    ['desktop (280)', box(280, card({ ...args, layout: 'desktop' }))],
    ['mobile-1-column (390)', box(390, card({ ...args, layout: 'mobile-1-column' }))],
    ['mobile-2-columns (190)', box(190, card({ ...args, layout: 'mobile-2-columns' }))],
  ], { min: 200, gap: 40 }),
};

/** Texto largo, sin imagen, sin pills ni descripción, y con 4 pills (el máximo de Figma). */
export const Content = {
  render: (args) => grid([
    ['nombre largo', box(280, card({ ...args, name: 'NXMS-1000H/3300 1000A CAJA MOLDEADA CON REGULACIÓN TERMOMAGNÉTICA', description: DESC + ' - ' + DESC }))],
    ['sin imagen', box(280, card({ ...args, image: '' }))],
    ['sin pills ni descripción', box(280, card({ ...args, pills: [], description: '' }))],
    ['4 pills', box(280, card({ ...args, pills: ['3P', '25 A', '220 VCA', '50/60 Hz'] }))],
    ['sin acciones', box(280, card({ ...args, 'show-copy-code': false, 'show-downloads': false }))],
  ], { min: 300, gap: 40 }),
};

/** «Cómo leer el código»: el código subrayado emite `chint:code-info` y la página abre <chint-code-guide> con la nomenclatura del SKU (src/data/nomenclatura.js). */
export const CodeGuide = {
  args: { 'show-code-info': true, 'show-copy-code': true },
  render: (args) => {
    const wrap = document.createElement('div');
    wrap.innerHTML = box(280, card({ ...args, name: 'NXB-63 2P C20 6kA', pills: ['2P', 'C', '20 A'], description: 'INTERRUPTOR TERMOMAGNÉTICO CHINT NXB-63 - 2P - Curva C - 20A - 6kA' })) + '<chint-code-guide></chint-code-guide>';
    const guide = wrap.querySelector('chint-code-guide');
    wrap.addEventListener('chint:code-info', (e) => {
      const c = e.target.closest('chint-card-product') || e.target;
      guide.show('NXB-63 2P C20 6kA', e.detail.button, c);
    });
    return wrap;
  },
};
