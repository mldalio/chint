// Stories de <chint-search-results-heading>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './search-results-heading.js';
import readme from './README.md?raw';

const heading = ({ title, description, ...props }) =>
  `<chint-search-results-heading ${attrs(props)}><h1 slot="title">${title}</h1><span slot="description">${description}</span></chint-search-results-heading>`;

export default {
  title: '3 · Acciones/search-results-heading',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Resultados para “Contactor”', description: '87 resultados en total', 'show-description': true },
  argTypes: {
    title: { control: 'text', description: 'Slot title: el <h1> de la página (el componente no crea encabezados)' },
    description: { control: 'text', description: 'Slot description' },
    'show-description': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
  },
  render: (args) => heading(args),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Con y sin descripción. */
export const Variants = {
  render: () => grid([
    ['con descripción', heading({ title: 'Resultados para “Contactor”', description: '87 resultados en total', 'show-description': true })],
    ['sin descripción', heading({ title: 'Resultados para “Contactor”', description: '87 resultados en total' })],
  ], { min: 420 }),
};

/** Mensaje sin resultados, título largo y títulos vacíos. */
export const Content = {
  render: () => grid([
    ['sin resultados', heading({ title: 'No encontramos resultados para “xyzabc”', description: 'Revisá la ortografía o probá con el código del producto.', 'show-description': true })],
    ['título largo', box(360, heading({ title: 'Resultados para “Interruptor automático termomagnético 3P 25A curva C”', description: '12 resultados en total', 'show-description': true }))],
    ['vacío', `<chint-search-results-heading show-description><h1 slot="title"></h1><span slot="description"></span></chint-search-results-heading>`],
  ], { min: 420 }),
};
