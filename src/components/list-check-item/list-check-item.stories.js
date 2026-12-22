// Stories de <chint-list-check-item>. Plantilla: docs/storybook.md.
import { box } from '../../../.storybook/helpers.js';
import './list-check-item.js';
import readme from './README.md?raw';

const list = (items) => `<ul role="list" style="list-style:none;margin:0;padding:0;display:grid;gap:var(--chint-space-gap-sm)">${items.map((t) => `<chint-list-check-item>${t}</chint-list-check-item>`).join('')}</ul>`;

export default {
  title: '5 · Contenido y datos/list-check-item',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { text: 'Encaja en 2 contactores: NXC-25 y NXC-32, del rango 25-38A.' },
  argTypes: { text: { control: 'text', description: 'Text (contenido)' } },
  render: ({ text }) => box(600, list([text])),
};

export const Playground = {};

/** Varios ítems dentro de un <ul role="list">. */
export const InList = {
  render: () => box(600, list(['Montaje en riel DIN', 'Bornes a tornillo', 'Protección IP20', 'Certificado IEC 60947'])),
};

export const Edge = {
  render: () => `${box(280, list(['Compatible con todos los contactores de la serie NXC de 6 a 95 A, incluidas las versiones con bobina de corriente continua y los bloques auxiliares laterales']))}
    ${box(280, list(['']))}`,
};
