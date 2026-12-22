// Stories de <chint-modal-product-downloads>. Plantilla: docs/storybook.md.
import { attrs } from '../../../.storybook/helpers.js';
import './modal-product-downloads.js';
import '../document-row/document-row.js';
import '../button/button.js';
import readme from './README.md?raw';

const IMG = 'https://s3.coresagroup.com/CHINT/B2B/925735.png';
const ROWS = [
  ['datasheet', 'Ficha técnica', 'PDF · 1,2 MB'], ['manual', 'Manual de instalación', 'PDF · 2,1 MB'],
  ['certificate', 'Certificados', 'PDF · 320 KB'], ['cad', 'Plano CAD 2D', 'DWG · 2,4 MB'],
];

const modal = ({ image, name, description, rows, ...props }) => `
  <chint-modal-product-downloads ${attrs(props)}>
    ${image ? `<img slot="image" src="${image}" alt="">` : ''}
    <span slot="name">${name}</span>
    ${description ? `<span slot="description">${description}</span>` : ''}
    ${rows.map(([icon, t, m]) => `<chint-document-row size="sm" icon="${icon}" href="#">${t}<span slot="meta">${m}</span></chint-document-row>`).join('')}
  </chint-modal-product-downloads>`;

/** Botón que abre el modal con show(). */
const withTrigger = (args) => {
  const wrap = document.createElement('div');
  wrap.innerHTML = `<chint-button size="md">Descargas</chint-button>${modal({ ...args, open: false })}`;
  wrap.querySelector('chint-button').addEventListener('click', () => wrap.querySelector('chint-modal-product-downloads').show());
  return wrap;
};

export default {
  title: '8 · Overlays/modal-product-downloads',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } }, layout: 'padded' },
  args: { 'show-image': true, image: IMG, name: 'NXC-25 110V 50/60Hz', description: 'Contactor 3 polos + Aux. 1NA', rows: ROWS },
  argTypes: {
    'show-image': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    image: { control: 'text', description: 'Slot image (URL). Sin imagen: placeholder/image' },
    name: { control: 'text', description: 'Slot name (nombre accesible del diálogo)' },
    description: { control: 'text', description: 'Slot description. Vacío: no se muestra' },
    rows: { control: 'object', description: 'Filas <chint-document-row>: [icono, título, meta]' },
  },
  render: withTrigger,
};

/** Un botón abre el modal (`show()`). Esc o clic en el scrim lo cierran. Probalo también a 390 px (bottom sheet). */
export const Playground = {};

/** Abierto desde un `play`, para verlo y revisarlo sin hacer clic. */
export const Open = {
  render: (args) => withTrigger(args),
  play: async ({ canvasElement }) => {
    await customElements.whenDefined('chint-modal-product-downloads');
    canvasElement.querySelector('chint-modal-product-downloads').show();
  },
};

/** Sin imagen (placeholder), sin descripción y nombre largo. */
export const Content = {
  args: { 'show-image': true, image: '', description: '', name: 'Interruptor automático de caja moldeada NM8N-250S 3P 250 A con regulación termomagnética' },
  render: withTrigger,
  play: Open.play,
};

/** Muchas descargas: el cuerpo se desplaza dentro del modal. */
export const ManyFiles = {
  args: { rows: Array.from({ length: 14 }, (_, i) => ROWS[i % 4].map((v, j) => (j === 1 ? `${v} ${i + 1}` : v))) },
  render: withTrigger,
  play: Open.play,
};

/** Sin ninguna descarga. */
export const Empty = {
  args: { rows: [] },
  render: withTrigger,
  play: Open.play,
};
