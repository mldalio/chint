// Stories de <chint-product-accessory-block>. Plantilla: docs/storybook.md.
import './product-accessory-block.js';
import '../product-accessory-row/product-accessory-row.js';
import readme from './README.md?raw';

export default {
  title: '5 · Contenido y datos/product-accessory-block',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
};

const rows = `
  <chint-product-accessory-row href="#"><span slot="code">AX-3X/02</span>Contacto auxiliar de montaje superior p/NXC series · 2NC</chint-product-accessory-row>
  <chint-product-accessory-row href="#"><span slot="code">AX-3X/11</span>Contacto auxiliar de montaje superior p/NXC series · 1NA + 1NC</chint-product-accessory-row>`;

export const Playground = {
  render: () => `<div style="max-width:900px"><chint-product-accessory-block><span slot="title">Contacto auxiliar frontal</span>${rows}</chint-product-accessory-block></div>`,
};

/** Sin imagen y con descripción larga. */
export const Edge = {
  render: () => `<div style="max-width:420px"><chint-product-accessory-block><span slot="title">Contacto auxiliar frontal</span>${rows}</chint-product-accessory-block></div>`,
};
