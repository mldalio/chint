// Stories de <chint-search>. Plantilla: docs/storybook.md.
import { grid, box } from '../../../.storybook/helpers.js';
import './search.js';
import readme from './README.md?raw';

export default {
  title: 'Acciones/search',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Ver todos los resultados para “contactor”', href: '#' },
  argTypes: {
    label: { control: 'text', description: 'Label (contenido)' },
    href: { control: 'text', description: 'Página de resultados con el término (TODO: URL, docs/urls.md)' },
  },
  render: ({ label, href }) => `<chint-search href="${href}">${label}</chint-search>`,
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Default y Hover (real: pasá el mouse). Sin href no es un link. */
export const States = {
  render: () => grid([
    ['con href', `<chint-search href="#">Ver todos los resultados para “contactor”</chint-search>`],
    ['sin href', `<chint-search>Ver todos los resultados para “contactor”</chint-search>`],
  ], { min: 420 }),
};

/** Texto corto, largo y vacío; y en columnas angostas. */
export const Content = {
  // Andamiaje: incluye un caso sin texto a propósito (sin nombre accesible).
  parameters: { a11y: { config: { rules: [{ id: 'link-name', enabled: false }] } } },
  render: () => `
    <chint-search href="#">Ver todos</chint-search>
    <chint-search href="#">Ver todos los resultados para “interruptor automático termomagnético 3P 25A curva C”</chint-search>
    <chint-search href="#"></chint-search>
    ${[200, 320].map((w) => box(w, `<chint-search href="#">Ver todos los resultados para “contactor”</chint-search>`)).join('')}`,
};
