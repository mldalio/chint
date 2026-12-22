// Stories de <chint-variant-table-row>. Plantilla: docs/storybook.md.
import { expect, waitFor } from 'storybook/test';
import { attrs, grid, box, focusInside, press } from '../../../.storybook/helpers.js';
import './variant-table-row.js';
import readme from './README.md?raw';

const cell = (slot, text) => (text === undefined ? '' : `<span slot="${slot}">${text}</span>`);
const row = ({ code = 'NXB-63 2P C20 6kA', a = ['20 A', '2P', 'C', '6 kA'], ...props } = {}) =>
  `<chint-variant-table-row ${attrs(props)}>${cell('code', code)}${a.map((t, i) => cell(`attr-${i + 1}`, t)).join('')}</chint-variant-table-row>`;
const header = (props = {}) => row({ type: 'header', code: 'Código', a: ['Corriente', 'Polos', 'Curva', 'Poder de corte'], ...props });
const group = (html) => `<div role="radiogroup" aria-label="Todas las variantes" style="min-width:640px">${html}</div>`;

const DATA = [
  ['NXB-63 1P C10 6kA', ['10 A', '1P', 'C', '6 kA']],
  ['NXB-63 2P C20 6kA', ['20 A', '2P', 'C', '6 kA']],
  ['NXB-63 3P D32 10kA', ['32 A', '3P', 'D', '10 kA']],
  ['NXB-63 4P C40 6kA', ['40 A', '4P', 'C', '6 kA']],
];
const rows = (extra, { selected = 1, name = 'variante' } = {}) => DATA.map(([code, a], i) => row({ type: 'row', name, value: code, code, a, selected: i === selected, ...extra })).join('');

export default {
  title: '4 · Controles y formularios/variant-table-row',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { type: 'row', code: 'NXB-63 2P C20 6kA', 'attr-1': '20 A', 'attr-2': '2P', 'attr-3': 'C', 'attr-4': '6 kA', 'show-attr-3': true, 'show-attr-4': true, selected: false, name: 'variante', value: 'NXB-63-2P-C20' },
  argTypes: {
    type: { control: 'inline-radio', options: ['header', 'row'], description: 'Header es solo visual (aria-hidden)' },
    code: { control: 'text', description: 'Slot code' },
    'attr-1': { control: 'text' }, 'attr-2': { control: 'text' }, 'attr-3': { control: 'text' }, 'attr-4': { control: 'text' },
    'show-attr-3': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado. Usar los mismos en header y filas' },
    'show-attr-4': { control: 'boolean', description: 'Ídem' },
    selected: { control: 'boolean', description: 'Una por grupo (`name`)' },
    name: { control: 'text' },
    value: { control: 'text' },
  },
  render: ({ code, 'attr-1': a1, 'attr-2': a2, 'attr-3': a3, 'attr-4': a4, ...props }) => group(row({ code, a: [a1, a2, a3, a4], ...props })),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Type × cantidad de atributos visibles (2, 3 o 4). */
export const Variants = {
  render: () => grid([
    ['header · 4 atributos', group(header({ 'show-attr-3': true, 'show-attr-4': true }))],
    ['header · 3 atributos', group(header({ 'show-attr-3': true }))],
    ['header · 2 atributos', group(header())],
    ['row · 4 atributos', group(row({ type: 'row', name: 'v1', value: 'a', 'show-attr-3': true, 'show-attr-4': true }))],
    ['row · 2 atributos', group(row({ type: 'row', name: 'v2', value: 'a' }))],
  ], { min: 660 }),
};

/** Selected y las demás (Hover con el mouse). */
export const States = {
  render: () => grid([
    ['row default', group(row({ type: 'row', name: 's1', value: 'a', 'show-attr-3': true, 'show-attr-4': true }))],
    ['row selected', group(row({ type: 'row', name: 's2', value: 'a', 'show-attr-3': true, 'show-attr-4': true, selected: true }))],
  ], { min: 660 }),
};

/** Tabla completa: header + filas dentro de un radiogroup, con una elegida. */
export const Table = {
  render: () => group(header({ 'show-attr-3': true, 'show-attr-4': true }) + rows({ 'show-attr-3': true, 'show-attr-4': true })),
};

/** Textos largos, celdas vacías y tabla sin filas. */
export const Content = {
  render: () => grid([
    ['textos largos', group(row({ type: 'row', name: 'c1', value: 'a', code: 'NXB-63 4P C40 6kA con protección diferencial regulable y bobina de disparo', a: ['40 A nominales de empleo', '4 polos', 'Curva C', 'Poder de corte de 6 kA a 400 V'], 'show-attr-3': true, 'show-attr-4': true }))],
    ['celdas vacías', group(row({ type: 'row', name: 'c2', value: 'a', code: 'NXB-63', a: ['', '', '', ''], 'show-attr-3': true, 'show-attr-4': true }))],
    ['solo header', group(header({ 'show-attr-3': true, 'show-attr-4': true }))],
  ], { min: 660 }),
};

/** El ancho del contenedor no es el de la pantalla; en Mobile el contenedor puede desplazarse en horizontal (sin variante Mobile propia). */
export const Constraints = {
  render: () => [360, 560, 800].map((w) => box(w, `<div role="radiogroup" aria-label="Variantes" style="overflow-x:auto">${header({ 'show-attr-3': true, 'show-attr-4': true })}${rows({ 'show-attr-3': true, 'show-attr-4': true }, { name: `w${w}` })}</div>`)).join(''),
};

/** Secuencia automática: las flechas eligen la fila siguiente y el valor llega al <form>. */
export const Interaction = {
  render: () => `<form>${group(header({ 'show-attr-3': true, 'show-attr-4': true }) + rows({ 'show-attr-3': true, 'show-attr-4': true }, { selected: 0 }))}</form>`,
  play: async ({ canvasElement }) => {
    const rowsEl = canvasElement.querySelectorAll('chint-variant-table-row[type="row"]');
    focusInside(rowsEl[0]);
    press('ArrowDown');
    await waitFor(() => expect(rowsEl[1].hasAttribute('selected')).toBe(true));
    await expect(new FormData(canvasElement.querySelector('form')).get('variante')).toBe('NXB-63 2P C20 6kA');
  },
};
