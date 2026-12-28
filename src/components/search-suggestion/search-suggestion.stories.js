// Stories de <chint-search-suggestion>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './search-suggestion.js';
import readme from './README.md?raw';

const item = ({ name, meta, ...props }) =>
  `<chint-search-suggestion ${attrs(props)}>${name ?? ''}${meta ? `<span slot="meta">${meta}</span>` : ''}</chint-search-suggestion>`;
const list = (html) => `<div role="list" style="inline-size:420px;max-inline-size:100%">${html}</div>`;

export default {
  title: 'Acciones/search-suggestion',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { name: 'NXC-25 220V 50/60Hz', meta: 'Comando motor · Contactores · 25 A', size: 'md', 'show-thumbnail': true, loading: false, href: '#' },
  argTypes: {
    name: { control: 'text', description: 'Name (contenido)' },
    meta: { control: 'text', description: 'Slot meta' },
    size: { control: 'inline-radio', options: ['md', 'sm'], description: 'md en Desktop; sm en Mobile y Tablet' },
    'show-thumbnail': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    loading: { control: 'boolean', description: 'Esqueleto, sin link' },
    href: { control: 'text', description: 'Ficha del producto: todo el ítem es un <a>' },
  },
  render: (args) => list(item(args)),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Size × miniatura. */
export const Variants = {
  render: () => grid(['md', 'sm'].flatMap((size) => [
    [`${size} · con miniatura`, list(item({ name: 'NXC-25 220V 50/60Hz', meta: 'Contactores · 25 A', size, 'show-thumbnail': true, href: '#' }))],
    [`${size} · sin miniatura`, list(item({ name: 'NXC-25 220V 50/60Hz', meta: 'Contactores · 25 A', size, href: '#' }))],
  ]), { min: 440 }),
};

/** Default, loading y sin link. Hover y Focus son reales: pasá el mouse o usá Tab. */
export const States = {
  render: () => grid([
    ['con link', list(item({ name: 'NXC-25 220V 50/60Hz', meta: 'Contactores', 'show-thumbnail': true, href: '#' }))],
    ['sin href', list(item({ name: 'NXC-25 220V 50/60Hz', meta: 'Contactores', 'show-thumbnail': true }))],
    ['loading md', list(item({ 'show-thumbnail': true, loading: true }))],
    ['loading sm', list(item({ size: 'sm', 'show-thumbnail': true, loading: true }))],
  ], { min: 440 }),
};

/** Nombre largo, sin meta y sin imagen (placeholder). */
export const Content = {
  // Andamiaje: incluye un caso sin texto a propósito (sin nombre accesible).
  parameters: { a11y: { config: { rules: [{ id: 'link-name', enabled: false }] } } },
  render: () => grid([
    ['nombre y meta largos', list(item({ name: 'Interruptor automático termomagnético NXB-63 3P 25A curva C 6kA riel DIN', meta: 'Protección y maniobra · Interruptores termomagnéticos · Corriente nominal 25 A · 3 polos', 'show-thumbnail': true, href: '#' }))],
    ['sin meta', list(item({ name: 'NXC-25', 'show-thumbnail': true, href: '#' }))],
    ['vacío', list(item({ 'show-thumbnail': true, href: '#' }))],
  ], { min: 440 }),
};

/** El ancho del contenedor no es el de la pantalla. */
export const Constraints = {
  // Andamiaje: sugerencias sueltas, sin la lista de search/results.
  parameters: { a11y: { config: { rules: [{ id: 'aria-required-parent', enabled: false }] } } },
  render: () => [240, 320].map((w) => box(w, item({ name: 'Interruptor automático termomagnético NXB-63 3P 25A', meta: 'Protección y maniobra · Interruptores', 'show-thumbnail': true, href: '#', size: 'sm' }))).join(''),
};
