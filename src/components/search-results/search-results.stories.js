// Stories de <chint-search-results>. Plantilla: docs/storybook.md.
import { attrs, grid } from '../../../.storybook/helpers.js';
import './search-results.js';
import '../search-suggestion/search-suggestion.js';
import '../search/search.js';
import readme from './README.md?raw';

const ITEMS = [
  ['NXC-25 220V 50/60Hz', 'Comando motor · Contactores · 25 A'],
  ['NXC-32 220V 50/60Hz', 'Comando motor · Contactores · 32 A'],
  ['NXC-40 24V CC', 'Comando motor · Contactores · 40 A'],
];
const suggestion = ([name, meta], props = '') =>
  `<chint-search-suggestion show-thumbnail href="#" ${props}>${name}<span slot="meta">${meta}</span></chint-search-suggestion>`;
const footer = `<chint-search slot="footer" href="#">Ver todos los resultados para “contactor”</chint-search>`;
const panel = ({ items = ITEMS.map((i) => suggestion(i)).join(''), ...props } = {}) =>
  `<div style="inline-size:440px;max-inline-size:100%"><chint-search-results ${attrs(props)}>${items}${props['show-footer'] ? footer : ''}</chint-search-results></div>`;

export default {
  title: '3 · Acciones/search-results',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { 'show-footer': true },
  argTypes: { 'show-footer': { control: 'boolean', description: 'Slot footer con <chint-search>. En Figma viene activado; en código arranca apagado' } },
  render: (args) => panel(args),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Con y sin pie «Ver todos los resultados». */
export const Variants = {
  render: () => grid([
    ['con pie', panel({ 'show-footer': true })],
    ['sin pie', panel()],
  ], { min: 460 }),
};

/** Cargando, una sola sugerencia, tamaño sm y sin resultados (vacío). */
export const Content = {
  render: () => grid([
    ['cargando', panel({ items: [1, 2, 3].map(() => `<chint-search-suggestion show-thumbnail loading></chint-search-suggestion>`).join(''), 'show-footer': true })],
    ['una sugerencia', panel({ items: suggestion(ITEMS[0]) })],
    ['sugerencias sm', panel({ items: ITEMS.map((i) => suggestion(i, 'size="sm"')).join(''), 'show-footer': true })],
    ['nombres largos', panel({ items: suggestion(['Interruptor automático termomagnético NXB-63 3P 25A curva C 6kA riel DIN', 'Protección y maniobra · Interruptores termomagnéticos · Corriente nominal 25 A']), 'show-footer': true })],
    ['vacío (sin hijos)', panel({ items: '' })],
  ], { min: 460 }),
};
