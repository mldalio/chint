// Stories de <chint-code-guide>. Plantilla: docs/storybook.md.
import { box } from '../../../.storybook/helpers.js';
import './code-guide.js';
import '../card-product/card-product.js';
import '../tag-feature/tag-feature.js';
import readme from './README.md?raw';

// SKU con definición en src/data/nomenclatura.js (si no hay definición, show() devuelve false y no abre).
const SKU = 'NXB-63 2P C20 6kA';

const build = (sku) => {
  const wrap = document.createElement('div');
  wrap.style.padding = '24px';
  wrap.innerHTML = `${box(280, `
    <chint-card-product show-copy-code show-code-info href="#">
      <chint-tag-feature slot="pills">2P</chint-tag-feature><chint-tag-feature slot="pills">C</chint-tag-feature><chint-tag-feature slot="pills">20 A</chint-tag-feature>
      ${sku}
      <span slot="description">INTERRUPTOR TERMOMAGNÉTICO CHINT NXB-63 - 2P - Curva C - 20A - 6kA</span>
    </chint-card-product>`)}<chint-code-guide></chint-code-guide>`;
  const guide = wrap.querySelector('chint-code-guide');
  wrap.addEventListener('chint:code-info', (e) => {
    const card = e.target.closest('chint-card-product') || e.target;
    guide.show(sku, e.detail.button, card);
  });
  return wrap;
};

export default {
  title: '8 · Overlays/code-guide',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } }, layout: 'padded' },
  args: { sku: SKU },
  argTypes: { sku: { control: 'text', description: 'Código del producto: `show(sku, botón, card)` abre el panel solo si tiene definición en src/data/nomenclatura.js' } },
  render: ({ sku }) => build(sku),
};

/** Tocá el código subrayado de la card para abrir la guía (como en 04 Productos). Probalo también a 390 px (hoja inferior). */
export const Playground = {};

/** Abierta desde un `play` (llama a `show()` con la card como ancla). */
export const Open = {
  play: async ({ canvasElement }) => {
    await customElements.whenDefined('chint-code-guide');
    await customElements.whenDefined('chint-card-product');
    const guide = canvasElement.querySelector('chint-code-guide');
    const card = canvasElement.querySelector('chint-card-product');
    guide.show(SKU, card, card);
  },
};

/** Otra línea con definición. */
export const OtherSeries = {
  args: { sku: 'NXR-630 315A-630A' },
  play: async ({ canvasElement, args }) => {
    await customElements.whenDefined('chint-code-guide');
    const card = canvasElement.querySelector('chint-card-product');
    canvasElement.querySelector('chint-code-guide').show(args.sku, card, card);
  },
};

/** Un código sin definición: `show()` devuelve false y no abre nada (la página no muestra el botón). */
export const NoDefinition = {
  args: { sku: 'SKU-SIN-DEFINICION' },
  play: async ({ canvasElement, args }) => {
    await customElements.whenDefined('chint-code-guide');
    const card = canvasElement.querySelector('chint-card-product');
    const ok = canvasElement.querySelector('chint-code-guide').show(args.sku, card, card);
    canvasElement.insertAdjacentHTML('beforeend', `<p style="font:14px/24px 'Futura BT',sans-serif;padding:0 24px">show() devolvió <b>${ok}</b></p>`);
  },
};
