// Stories de <chint-variant-selector>. Plantilla: docs/storybook.md.
import { expect, waitFor } from 'storybook/test';
import { attrs, grid, box, focusInside, press } from '../../../.storybook/helpers.js';
import './variant-selector.js';
import '../variant-option/variant-option.js';
import '../field-dropdown/field-dropdown.js';
import readme from './README.md?raw';

const options = (name, values, { selected, unavailable = [] } = {}) => values.map((v) =>
  `<chint-variant-option slot="control" name="${name}" value="${v}" ${selected === v ? 'selected' : ''} ${unavailable.includes(v) ? 'unavailable' : ''}>${v} VCA</chint-variant-option>`).join('');

const selector = ({ attribute = 'Tensión de bobina:', control = options('tension', ['24', '110', '220', '380'], { selected: '220', unavailable: ['380'] }), value = '', hint = '', ...props } = {}) =>
  `<chint-variant-selector ${attrs(props)}><span slot="attribute">${attribute}</span>${value ? `<span slot="value">${value}</span>` : ''}${control}${hint ? `<span slot="hint">${hint}</span>` : ''}</chint-variant-selector>`;

const dropdown = (name, values, selected) =>
  `<chint-field-dropdown slot="control" name="${name}">${values.map((v) => `<chint-dropdown-option slot="options" value="${v}" ${v === selected ? 'selected' : ''}>${v} A</chint-dropdown-option>`).join('')}</chint-field-dropdown>`;

const wrap = (html, w = 420) => `<div style="width:${w}px;min-height:0">${html}</div>`;

export default {
  title: '4 · Controles y formularios/variant-selector',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { attribute: 'Tensión de bobina:', hint: '', 'show-value': true, 'show-control': true, 'show-hint': false },
  argTypes: {
    attribute: { control: 'text', description: 'Slot attribute (con los dos puntos, como en Figma)' },
    hint: { control: 'text', description: 'Slot hint: por qué una opción no está disponible' },
    'show-value': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    'show-control': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    'show-hint': { control: 'boolean' },
  },
  render: ({ attribute, hint, ...props }) => wrap(selector({ attribute, hint: hint || 'La tensión de 380 VCA no existe con la corriente elegida.', ...props })),
};

/** Una instancia con todos los controles (con variant/option en el slot control). */
export const Playground = {};

/** Tipo de control: hasta 6 opciones cortas con variant/option, más de 6 con field/dropdown, o sin control (un solo valor). */
export const Variants = {
  render: () => grid([
    ['variant/option', wrap(selector({ 'show-value': true, 'show-control': true }))],
    ['field/dropdown (más de 6 opciones)', `<div style="min-height:260px">${wrap(selector({ attribute: 'Corriente nominal:', control: dropdown('corriente', ['10', '16', '20', '25', '32', '40', '50', '63'], '16'), 'show-value': true, 'show-control': true }))}</div>`],
    ['un solo valor (sin control)', wrap(selector({ attribute: 'Frecuencia:', control: '', value: '50/60 Hz', 'show-value': true }))],
  ], { min: 440, cellHeight: 0 }),
};

/** Show value / show control / show hint apagados y encendidos. */
export const States = {
  render: () => grid([
    ['solo control (sin valor)', wrap(selector({ 'show-control': true }))],
    ['valor + control', wrap(selector({ 'show-value': true, 'show-control': true }))],
    ['con hint', wrap(selector({ 'show-value': true, 'show-control': true, 'show-hint': true, hint: 'La tensión de 380 VCA no existe con la corriente elegida.' }))],
    ['nada elegido', wrap(selector({ 'show-value': true, 'show-control': true, control: options('t2', ['24', '110', '220']) }))],
    ['opciones no disponibles', wrap(selector({ 'show-value': true, 'show-control': true, control: options('t3', ['24', '110', '220', '380'], { selected: '24', unavailable: ['110', '220', '380'] }) }))],
  ], { min: 440 }),
};

/** Atributo largo, muchas opciones (envuelven), sin opciones y sin textos. */
export const Content = {
  render: () => grid([
    ['atributo largo', wrap(selector({ attribute: 'Corriente nominal asignada de empleo en categoría AC-3 a 400 V:', 'show-value': true, 'show-control': true }))],
    ['seis opciones', wrap(selector({ control: options('t4', ['6', '12', '24', '48', '110', '220'], { selected: '48' }), 'show-value': true, 'show-control': true }))],
    ['sin opciones', wrap(selector({ control: '', 'show-value': true, 'show-control': true }))],
    ['sin atributo', wrap(selector({ attribute: '', 'show-value': true, 'show-control': true }))],
  ], { min: 440 }),
};

/** El ancho del contenedor no es el de la pantalla: las opciones envuelven. */
export const Constraints = {
  render: () => [200, 320, 480].map((w) => box(w, selector({ control: options(`w${w}`, ['24', '110', '220', '380'], { selected: '220' }), 'show-value': true, 'show-control': true }))).join(''),
};

/** Secuencia automática: al elegir otra opción el valor del encabezado la sigue. */
export const Interaction = {
  render: () => wrap(selector({ control: options('tension', ['24', '110', '220'], { selected: '24' }), 'show-value': true, 'show-control': true })),
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector('chint-variant-selector');
    const first = el.querySelector('chint-variant-option');
    const text = () => el.shadowRoot.textContent;
    await waitFor(() => expect(text()).toContain('24 VCA'));
    focusInside(first);
    press('ArrowRight');
    await waitFor(() => expect(text()).toContain('110 VCA'));
  },
};
