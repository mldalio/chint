// Stories de <chint-stat-item>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './stat-item.js';
import readme from './README.md?raw';

const stat = ({ value, label, description, ...props }) => `
  <chint-stat-item ${attrs(props)}>
    <span slot="value">${value}</span>
    <span slot="label">${label}</span>
    ${description ? `<span slot="description">${description}</span>` : ''}
  </chint-stat-item>`;

export default {
  title: 'Contenido y datos/stat-item',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { type: 'card', value: '+1.300', label: 'productos disponibles', description: 'Descripción breve del dato.', 'show-description': false, 'regular-label': false, 'neutral-value': false },
  argTypes: {
    type: { control: 'inline-radio', options: ['card', 'divider'], description: 'Type' },
    value: { control: 'text', description: 'Slot value' },
    label: { control: 'text', description: 'Slot label' },
    description: { control: 'text', description: 'Slot description (se ve con show-description)' },
    'show-description': { control: 'boolean', description: 'Apagado por defecto' },
    'neutral-value': { control: 'boolean', description: 'Value en color/text/primary en vez de text/brand (prueba 07 Nosotros)' },
    'regular-label': { control: 'boolean', description: 'Label en role/body en vez de role/body-strong (datos destacados de la ficha)' },
  },
  render: (args) => box(320, stat(args)),
};

export const Playground = {};

/** Type × Show description. */
export const Variants = {
  render: () => grid([
    ['card', box(260, stat({ value: '+1.300', label: 'productos disponibles' }))],
    ['card · show-description', box(260, stat({ value: '+1.300', label: 'productos disponibles', description: 'Entre interruptores, contactores y relés.', 'show-description': true }))],
    ['card · regular-label', box(260, stat({ value: '25 A', label: 'Corriente nominal', 'regular-label': true }))],
    ['divider', box(260, stat({ type: 'divider', value: '1984', label: 'Fundación' }))],
    ['divider · show-description', box(260, stat({ type: 'divider', value: '1984', label: 'Fundación', description: 'Descripción breve del dato.', 'show-description': true }))],
  ], { min: 300 }),
};

/** En una fila, cada ítem toma el ancho de su columna. */
export const InRow = {
  render: () => `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--chint-space-gap-md);max-width:800px">
    ${stat({ value: '+30', label: 'años de trayectoria' })}${stat({ value: '+1.300', label: 'productos disponibles' })}${stat({ value: '+500', label: 'empleados' })}</div>`,
};

/** Textos largos y ancho angosto. */
export const Edge = {
  render: () => box(200, stat({ type: 'divider', value: '+1.234.567.890', label: 'unidades vendidas en toda Latinoamérica desde nuestra fundación', description: 'Descripción larga que no entra en una sola línea del ancho de la columna.', 'show-description': true })),
};
