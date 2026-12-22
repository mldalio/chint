// Stories de <chint-product-group-header>. Plantilla: docs/storybook.md.
import { grid, box } from '../../../.storybook/helpers.js';
import { expect, userEvent } from 'storybook/test';
import './product-group-header.js';
import readme from './README.md?raw';

const header = ({ title, count, open, 'show-count': showCount }) =>
  `<chint-product-group-header ${open ? 'open' : ''} ${showCount ? 'show-count' : ''}>${title}${count ? `<span slot="count">${count}</span>` : ''}</chint-product-group-header>`;

export default {
  title: '5 · Contenido y datos/product-group-header',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Bobinas', count: '6', open: true, 'show-count': true },
  argTypes: {
    title: { control: 'text', description: 'Title (contenido)' },
    count: { control: 'text', description: 'Slot count' },
    open: { control: 'boolean', description: 'State Open · Closed' },
    'show-count': { control: 'boolean', description: 'Apagado por defecto (en Figma viene activado)' },
  },
  render: (args) => `<div style="max-width:700px">${header(args)}</div>`,
};

export const Playground = {};

/** State × Show count. */
export const Variants = {
  render: () => grid([
    ['open · con cantidad', header({ title: 'Bobinas', count: '6', open: true, 'show-count': true })],
    ['closed · con cantidad', header({ title: 'Bobinas', count: '6', open: false, 'show-count': true })],
    ['open · sin cantidad', header({ title: 'Bobinas', open: true })],
    ['closed · sin cantidad', header({ title: 'Bobinas', open: false })],
    ['show-count sin texto', header({ title: 'Bobinas', open: true, 'show-count': true })],
  ], { min: 320 }),
};

export const Edge = {
  render: () => box(320, header({ title: 'Contactos auxiliares de montaje lateral y frontal para contactores', count: '128', open: true, 'show-count': true })),
};

export const Toggle = {
  render: () => `<div style="max-width:700px">${header({ title: 'Bobinas', count: '6', open: false, 'show-count': true })}</div>`,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector('chint-product-group-header');
    const btn = el.shadowRoot.querySelector('button');
    await userEvent.click(btn);
    await expect(el.hasAttribute('open')).toBe(true);
    await userEvent.click(btn);
    await expect(el.hasAttribute('open')).toBe(false);
  },
};
