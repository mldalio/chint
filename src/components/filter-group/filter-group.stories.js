// Stories de <chint-filter-group>. Plantilla: docs/storybook.md.
import { expect, waitFor } from 'storybook/test';
import { attrs, grid, box, focusInside } from '../../../.storybook/helpers.js';
import './filter-group.js';
import '../filter-option/filter-option.js';
import readme from './README.md?raw';

const POLES = [['1', '1 polo', 12], ['2', '2 polos', 8], ['3', '3 polos', 20], ['4', '4 polos', 6]];

const opts = (items = POLES, { control = 'checkbox', name = 'polos', selected = [], disabled = [] } = {}) =>
  items.map(([v, l, n]) => `<chint-filter-option slot="options" control="${control}" name="${name}" value="${v}" show-count ${selected.includes(v) ? 'selected' : ''} ${disabled.includes(v) ? 'disabled' : ''}>${l} <span slot="count">${n}</span></chint-filter-option>`).join('');

const group = ({ title = 'Cantidad de polos', options = opts(), ...props } = {}) =>
  `<chint-filter-group ${attrs(props)}><span slot="title">${title}</span>${options}</chint-filter-group>`;

const wrap = (html, w = 300) => `<div style="width:${w}px">${html}</div>`;

export default {
  title: 'Controles y formularios/filter-group',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Cantidad de polos', type: 'divider', open: true, 'show-divider': false, 'max-options': '', 'show-search': false },
  argTypes: {
    title: { control: 'text', description: 'Slot title (nombre accesible del grupo)' },
    type: { control: 'inline-radio', options: ['divider', 'box'], description: 'Box: cada grupo en su caja, sin divisor' },
    open: { control: 'boolean', description: 'Show options + State del header. En Figma viene abierto; en código arranca cerrado' },
    'show-divider': { control: 'boolean', description: 'Solo Type=Divider. Apagarlo en el último grupo' },
    'max-options': { control: 'number', description: 'Tope de opciones visibles; el resto sale con «Ver más (n)»' },
    'show-search': { control: 'boolean', description: 'Buscador arriba de las opciones (solo con 9 o más)' },
    icon: { control: 'select', options: ['', 'plus'], description: 'plus: + y − en lugar de la flecha' },
    'title-icon': { control: 'select', options: ['', 'layout-grid', 'layers', 'package', 'columns-3', 'zap', 'activity', 'gauge', 'droplets', 'shield-check', 'zap-off', 'toggle-right', 'cog', 'radar'], description: 'Ícono decorativo delante del título' },
    'title-icon-type': { control: 'inline-radio', options: ['line', 'glass'], description: 'line: Lucide (20) · glass: vidrio (32)' },
  },
  render: ({ title, ...props }) => wrap(group({ title, ...props })),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Type × abierto/cerrado. */
export const Variants = {
  render: () => grid([
    ['divider · abierto', wrap(group({ open: true, 'show-divider': true }))],
    ['divider · cerrado', wrap(group({ 'show-divider': true }))],
    ['box · abierto', wrap(group({ type: 'box', open: true }))],
    ['box · cerrado', wrap(group({ type: 'box' }))],
    ['icon=plus + ícono glass (04 Productos)', wrap(group({ open: true, icon: 'plus', 'title-icon': 'columns-3', 'title-icon-type': 'glass' }))],
    ['icon=plus + ícono de línea', wrap(group({ icon: 'plus', 'title-icon': 'columns-3' }))],
  ], { min: 320 }),
};

/** Tipos de opción dentro del grupo: checkbox, radio (radiogroup), con una elegida y una deshabilitada. */
export const States = {
  render: () => grid([
    ['checkbox con selección', wrap(group({ open: true, options: opts(POLES, { selected: ['2'], disabled: ['4'] }) }))],
    ['radio (selección única)', wrap(group({ title: 'Curva', open: true, options: opts([['B', 'Curva B', 10], ['C', 'Curva C', 30], ['D', 'Curva D', 0]], { control: 'radio', name: 'curva', selected: ['C'], disabled: ['D'] }) }))],
    ['none (lista resaltada)', wrap(group({ title: 'Tipo de contenido', open: true, options: opts([['a', 'Artículos', 12], ['v', 'Videos', 5]], { control: 'none', name: 'tipo', selected: ['a'] }) }))],
  ], { min: 320 }),
};

/** `max-options`: se ven las primeras N y «Ver más (n)» despliega el resto en el lugar; lo elegido de más abajo queda a la vista en su lugar. */
export const MaxOptions = {
  render: () => {
    const many = Array.from({ length: 12 }, (_, i) => [String(i + 1), `${(i + 1) * 5} A`, 40 - i * 3]);
    return grid([
      ['max-options=5', wrap(group({ title: 'Corriente', open: true, 'max-options': 5, options: opts(many, { name: 'a' }) }))],
      ['max-options=5 con una elegida más abajo', wrap(group({ title: 'Corriente', open: true, 'max-options': 5, options: opts(many, { name: 'b', selected: ['9'] }) }))],
      ['textos propios (slots more y less)', wrap(group({ title: 'Corriente', open: true, 'max-options': 3, options: opts(many, { name: 'c' }) + '<span slot="more">Mostrar todas</span><span slot="less">Mostrar menos</span>' }))],
      ['menos opciones que el tope: sin botón', wrap(group({ title: 'Polos', open: true, 'max-options': 8 }))],
    ], { min: 320 });
  },
};

/** `show-search`: con 9 opciones o más, buscador arriba de las opciones; filtra en el lugar y, con texto, muestra todas las coincidencias. */
export const Search = {
  render: () => {
    const many = Array.from({ length: 14 }, (_, i) => [String(i + 1), `${(i + 1) * 2.5} A`.replace('.', ','), 40 - i * 2]);
    return grid([
      ['14 opciones con max-options=8', wrap(group({ title: 'Corriente', type: 'box', open: true, 'max-options': 8, 'show-search': true, options: opts(many, { name: 's1' }) }))],
      ['menos de 9 opciones: sin buscador', wrap(group({ title: 'Polos', type: 'box', open: true, 'show-search': true }))],
    ], { min: 320 });
  },
};

/** Cantidad libre de opciones, títulos largos, sin opciones. */
export const Content = {
  render: () => grid([
    ['título largo', wrap(group({ title: 'Corriente nominal asignada de empleo en categoría AC-3 a 400 V', open: true }))],
    ['opciones con texto largo', wrap(group({ open: true, options: opts([['1', 'Interruptor automático de caja moldeada con protección diferencial regulable', 3], ['2', 'Corto', 1]]) }))],
    ['sin opciones', wrap(group({ open: true, options: '' }))],
    ['una sola opción', wrap(group({ open: true, options: opts([['1', '1 polo', 12]]) }))],
  ], { min: 320 }),
};

/** El ancho del contenedor no es el de la pantalla (280 es la columna lateral de 04 Productos). */
export const Constraints = {
  render: () => [200, 280, 400].map((w) => box(w, group({ type: 'box', open: true }))).join(''),
};

/** Secuencia automática: Enter en el encabezado abre y cierra el grupo y emite `toggle`. */
export const Interaction = {
  render: () => wrap(group({ open: false })),
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector('chint-filter-group');
    const events = [];
    el.addEventListener('toggle', (e) => events.push(e.detail.open));
    const header = el.shadowRoot.querySelector('chint-filter-group-header');
    focusInside(header);
    header.shadowRoot.querySelector('button').click();
    await waitFor(() => expect(el.hasAttribute('open')).toBe(true));
    header.shadowRoot.querySelector('button').click();
    await waitFor(() => expect(el.hasAttribute('open')).toBe(false));
    await expect(events).toEqual([true, false]);
  },
};
