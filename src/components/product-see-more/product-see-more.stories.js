// Stories de <chint-product-see-more>. Plantilla: docs/storybook.md.
import { box } from '../../../.storybook/helpers.js';
import { expect, userEvent } from 'storybook/test';
import './product-see-more.js';
import readme from './README.md?raw';

export default {
  title: '5 · Contenido y datos/product-see-more',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { text: 'Ver las 6 bobinas ↓', open: false },
  argTypes: {
    text: { control: 'text', description: 'Text (contenido)' },
    open: { control: 'boolean', description: 'aria-expanded; abierto muestra «Ver menos ↑»' },
  },
  render: ({ text, open }) => `<div style="max-width:700px"><chint-product-see-more ${open ? 'open' : ''}>${text}</chint-product-see-more></div>`,
};

export const Playground = {};

export const Closed = {};
export const Open = { args: { open: true } };

/** Texto del estado abierto propio (slot `open-label`) y texto largo. */
export const Edge = {
  render: () => `${box(700, `<chint-product-see-more open>Ver las 24 bobinas ↓<span slot="open-label">Ocultar bobinas ↑</span></chint-product-see-more>`)}
    ${box(280, `<chint-product-see-more>Ver los 128 productos compatibles con esta familia ↓</chint-product-see-more>`)}`,
};

/** Clic alterna `open` (y emite `toggle`). */
export const Toggle = {
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector('chint-product-see-more');
    const btn = el.shadowRoot.querySelector('button');
    await userEvent.click(btn);
    await expect(el.hasAttribute('open')).toBe(true);
    await userEvent.click(btn);
    await expect(el.hasAttribute('open')).toBe(false);
  },
};
