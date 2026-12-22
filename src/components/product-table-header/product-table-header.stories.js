// Stories de <chint-product-table-header>. Plantilla: docs/storybook.md.
import { box } from '../../../.storybook/helpers.js';
import './product-table-header.js';
import readme from './README.md?raw';

export default {
  title: '5 · Contenido y datos/product-table-header',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Eléctricas' },
  argTypes: { title: { control: 'text', description: 'Title (contenido, slot por defecto)' } },
  render: ({ title }) => `<div style="max-width:900px"><chint-product-table-header>${title}</chint-product-table-header></div>`,
};

export const Playground = {};

/** Texto plano o un encabezado de la página (el componente no crea encabezados). */
export const Content = {
  render: () => `<div style="display:grid;gap:16px;max-width:900px">
    <chint-product-table-header>Generales</chint-product-table-header>
    <chint-product-table-header><h3 style="margin:0;font:inherit">Eléctricas</h3></chint-product-table-header>
    <chint-product-table-header></chint-product-table-header></div>`,
};

export const Constraints = {
  render: () => [900, 320].map((w) => box(w, `<chint-product-table-header>Características eléctricas del circuito de mando y de potencia</chint-product-table-header>`)).join(''),
};
