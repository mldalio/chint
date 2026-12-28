// Stories de <chint-product-spec-row>. Plantilla: docs/storybook.md.
import { box } from '../../../.storybook/helpers.js';
import './product-spec-row.js';
import '../tooltip/tooltip.js';
import readme from './README.md?raw';

const row = ({ label, value, info }) => `
  <chint-product-spec-row>
    <span slot="label">${label}</span>
    ${info ? `<chint-tooltip slot="info"><span slot="title">${label}</span>${info}</chint-tooltip>` : ''}
    <span slot="value">${value}</span>
  </chint-product-spec-row>`;

export default {
  title: 'Contenido y datos/product-spec-row',
  tags: ['autodocs'],
  // Andamiaje: las filas van sueltas, sin la tabla de product/spec-group (role="row" pide un role="table").
  parameters: { docs: { description: { component: readme } }, a11y: { config: { rules: [{ id: 'aria-required-parent', enabled: false }] } } },
  args: { label: 'Tensión de bobina', value: '220 VCA', info: 'Tensión de alimentación de la bobina.' },
  argTypes: {
    label: { control: 'text', description: 'Slot label (característica)' },
    value: { control: 'text', description: 'Slot value (valor)' },
    info: { control: 'text', description: 'Slot info: texto del <chint-tooltip>. Vacío = sin ícono' },
  },
  render: (args) => `<div style="max-width:900px">${row(args)}</div>`,
};

export const Playground = {};

/** Con y sin explicación (ícono info). */
export const WithAndWithoutInfo = {
  render: () => `<div style="max-width:900px">
    ${row({ label: 'Tensión de bobina', value: '220 VCA', info: 'Tensión de alimentación de la bobina.' })}
    ${row({ label: 'Modelo', value: 'NXC-25' })}</div>`,
};

/** El ancho del contenedor no es el de la pantalla; el apilado Mobile sale por media query (ver con viewport 390). */
export const Widths = {
  render: () => [900, 560, 360].map((w) => box(w, row({ label: 'Tensión de bobina', value: '220 VCA', info: 'Tensión de alimentación de la bobina.' }))).join(''),
};

/** Texto largo en característica y valor, y fila vacía. */
export const Edge = {
  render: () => `<div style="max-width:700px">
    ${row({ label: 'Corriente nominal de empleo en categoría AC-3 a 380/400 V con carga inductiva', value: 'Bobina de recambio para contactor 220 VCA 50/60 Hz con supresor de sobretensión integrado', info: 'Dato largo.' })}
    <chint-product-spec-row></chint-product-spec-row></div>`,
};
