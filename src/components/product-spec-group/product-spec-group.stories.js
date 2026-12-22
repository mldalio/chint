// Stories de <chint-product-spec-group>. Plantilla: docs/storybook.md.
import { box } from '../../../.storybook/helpers.js';
import { expect, userEvent } from 'storybook/test';
import './product-spec-group.js';
import '../product-spec-row/product-spec-row.js';
import '../tooltip/tooltip.js';
import readme from './README.md?raw';

const row = (label, value, info) => `
  <chint-product-spec-row slot="rows">
    <span slot="label">${label}</span>
    ${info ? `<chint-tooltip slot="info"><span slot="title">${label}</span>${info}</chint-tooltip>` : ''}
    <span slot="value">${value}</span>
  </chint-product-spec-row>`;

const DEFAULT_ROWS = [
  ['Modelo', 'Contactor NXC-25'], ['Tensión de bobina', '220 VCA', 'Tensión de alimentación de la bobina.'],
  ['Corriente nominal', '25 A'], ['Polos', '3P'],
];
const group = ({ title, open, rows = DEFAULT_ROWS }) =>
  `<chint-product-spec-group ${open ? 'open' : ''}><h3 slot="title">${title}</h3>${rows.map((r) => row(...r)).join('')}</chint-product-spec-group>`;

export default {
  title: '5 · Contenido y datos/product-spec-group',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Generales', open: true },
  argTypes: {
    title: { control: 'text', description: 'Slot title (h3 de la página)' },
    open: { control: 'boolean', description: 'Acordeón abierto (apagado por defecto en código; la ficha lo enciende)' },
  },
  render: (args) => `<div style="max-width:900px">${group(args)}</div>`,
};

export const Playground = {};

export const Open = { render: () => `<div style="max-width:900px">${group({ title: 'Generales', open: true })}</div>` };
export const Closed = { render: () => `<div style="max-width:900px">${group({ title: 'Generales', open: false })}</div>` };

/** Muchas filas (sin tope en código). */
export const ManyRows = {
  render: () => `<div style="max-width:900px">${group({ title: 'Eléctricas', open: true,
    rows: Array.from({ length: 14 }, (_, i) => [`Característica ${i + 1}`, `Valor ${i + 1}`]) })}</div>`,
};

/** Sin filas y con textos largos, en columna angosta. */
export const Edge = {
  render: () => `${box(900, group({ title: 'Grupo sin filas', open: true, rows: [] }))}
    ${box(360, group({ title: 'Características del circuito de mando y señalización auxiliar', open: true,
      rows: [['Corriente nominal de empleo en categoría AC-3', 'Bobina de recambio con supresor de sobretensión integrado', 'Dato largo.']] }))}`,
};

/** Abre y cierra con el clic en el encabezado. */
export const Toggle = {
  render: () => `<div style="max-width:900px">${group({ title: 'Generales', open: false })}</div>`,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector('chint-product-spec-group');
    const btn = el.shadowRoot.querySelector('button');
    await userEvent.click(btn);
    await expect(el.hasAttribute('open')).toBe(true);
    await userEvent.click(btn);
    await expect(el.hasAttribute('open')).toBe(false);
  },
};
