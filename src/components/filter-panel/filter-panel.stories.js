// Stories de <chint-filter-panel>. Plantilla: docs/storybook.md.
import { expect, waitFor } from 'storybook/test';
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './filter-panel.js';
import '../filter-group/filter-group.js';
import '../filter-option/filter-option.js';
import readme from './README.md?raw';

const opts = (name, items, selected = []) => items.map(([v, l, n]) =>
  `<chint-filter-option slot="options" name="${name}" value="${v}" show-count ${selected.includes(v) ? 'selected' : ''}>${l} <span slot="count">${n}</span></chint-filter-option>`).join('');

const groups = ({ selected = {}, type, count = 3 } = {}) => [
  ['Formato', 'formato', [['pdf', 'PDF', 36], ['dwg', 'DWG', 12], ['zip', 'ZIP', 4]]],
  ['Idioma', 'idioma', [['es', 'Español', 40], ['en', 'Inglés', 18]]],
  ['Tipo de documento', 'tipo', [['ficha', 'Ficha técnica', 30], ['manual', 'Manual', 15], ['cert', 'Certificado', 7]]],
].slice(0, count).map(([t, n, items], i, arr) =>
  `<chint-filter-group slot="groups" open ${type ? `type="${type}"` : ''} ${!type && i < arr.length - 1 ? 'show-divider' : ''}><span slot="title">${t}</span>${opts(n, items, selected[n] ?? [])}</chint-filter-group>`).join('');

const panel = ({ title = 'Filtrar', clear = 'Limpiar filtros', body = groups(), ...props } = {}) =>
  `<chint-filter-panel ${attrs(props)}><span slot="title">${title}</span><span slot="clear-label">${clear}</span>${body}</chint-filter-panel>`;

const col = (html, w = 280) => `<div style="width:${w}px">${html}</div>`;

export default {
  title: '4 · Controles y formularios/filter-panel',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Filtrar', 'clear-label': 'Limpiar filtros', 'show-header': true, 'show-clear': true },
  argTypes: {
    title: { control: 'text', description: 'Slot title' },
    'clear-label': { control: 'text', description: 'Slot clear-label' },
    'show-header': { control: 'boolean', description: 'Encabezado y divisor. En Figma viene activado; en código arranca apagado (en el drawer va apagado)' },
    'show-clear': { control: 'boolean', description: 'Acción «Limpiar filtros» del encabezado' },
  },
  render: ({ title, 'clear-label': clear, ...props }) => col(panel({ title, clear, ...props })),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Con y sin encabezado, con y sin «Limpiar filtros». */
export const Variants = {
  render: () => grid([
    ['encabezado + limpiar', col(panel({ 'show-header': true, 'show-clear': true }))],
    ['encabezado sin limpiar', col(panel({ 'show-header': true }))],
    ['sin encabezado (como en el drawer)', col(panel({ body: groups({ type: 'box' }) }))],
  ], { min: 300 }),
};

/** Con opciones elegidas y grupos cerrados. */
export const States = {
  render: () => grid([
    ['con elegidas', col(panel({ 'show-header': true, 'show-clear': true, body: groups({ selected: { formato: ['pdf'], idioma: ['es'] } }) }))],
    ['un grupo cerrado', col(panel({ 'show-header': true, body: groups().replace('slot="groups" open', 'slot="groups"') }))],
  ], { min: 300 }),
};

/** Muchos grupos, un solo grupo y panel vacío. */
export const Content = {
  render: () => {
    const many = Array.from({ length: 6 }, (_, i) =>
      `<chint-filter-group slot="groups" open ${i < 5 ? 'show-divider' : ''}><span slot="title">Atributo ${i + 1}</span>${opts(`m${i}`, [['a', 'Opción A', 10], ['b', 'Opción B', 4]])}</chint-filter-group>`).join('');
    return grid([
      ['seis grupos', col(panel({ 'show-header': true, 'show-clear': true, body: many }))],
      ['un grupo', col(panel({ 'show-header': true, body: groups({ count: 1 }) }))],
      ['sin grupos', col(panel({ 'show-header': true, 'show-clear': true, body: '' }))],
    ], { min: 300 });
  },
};

/** El ancho lo da la columna: 280 en Desktop. */
export const Constraints = {
  render: () => [220, 280, 400].map((w) => box(w, panel({ 'show-header': true, 'show-clear': true }))).join(''),
};

/** Secuencia automática: «Limpiar filtros» destilda todas las opciones y emite un solo `chint:clear`. */
export const Interaction = {
  render: () => col(panel({ 'show-header': true, 'show-clear': true, body: groups({ selected: { formato: ['pdf', 'dwg'], idioma: ['es'] } }) })),
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector('chint-filter-panel');
    let fired = 0;
    el.addEventListener('chint:clear', () => fired++);
    await expect(el.options.filter((o) => o.hasAttribute('selected')).length).toBe(3);
    el.clear();
    await waitFor(() => expect(el.options.filter((o) => o.hasAttribute('selected')).length).toBe(0));
    await expect(fired).toBe(1);
  },
};
