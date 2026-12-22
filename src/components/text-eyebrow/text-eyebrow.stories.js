// Stories de <chint-text-eyebrow>. Plantilla: docs/storybook.md.
import { box } from '../../../.storybook/helpers.js';
import './text-eyebrow.js';
import readme from './README.md?raw';

export default {
  title: '5 · Contenido y datos/text-eyebrow',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Nosotros' },
  argTypes: { label: { control: 'text', description: 'Label (contenido, caja normal: la mayúscula la pone el estilo)' } },
  render: ({ label }) => `<chint-text-eyebrow>${label}</chint-text-eyebrow>`,
};

export const Playground = {};

/** Encima de un título, como se usa en las páginas. */
export const WithHeading = {
  render: () => `<div style="display:grid;gap:8px;max-width:600px"><chint-text-eyebrow>Nosotros</chint-text-eyebrow><h2 style="margin:0">Más de 30 años en energía eléctrica</h2></div>`,
};

/** Texto corto, largo y vacío. */
export const Edge = {
  render: () => `<div style="display:grid;gap:16px;justify-items:start">
    <chint-text-eyebrow>Blog</chint-text-eyebrow>
    ${box(240, `<chint-text-eyebrow>Novedades técnicas de la industria eléctrica en Argentina</chint-text-eyebrow>`)}
    <chint-text-eyebrow></chint-text-eyebrow></div>`,
};
