// Stories de <chint-dropdown-option>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './dropdown-option.js';
import '../dropdown-menu/dropdown-menu.js';
import readme from './README.md?raw';

// La opción es un item del listbox: se muestra dentro de un menú para que tenga su contexto.
const menuOf = (html) => `<div style="inline-size:300px;max-inline-size:100%"><chint-dropdown-menu aria-label="Ejemplo">${html}</chint-dropdown-menu></div>`;
const opt = ({ label, ...props }) => `<chint-dropdown-option slot="options" ${attrs(props)}>${label}</chint-dropdown-option>`;

export default {
  title: 'Controles y formularios/dropdown-option',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Fichas técnicas', value: 'fichas', selected: false, disabled: false, unavailable: false, 'show-meta': false },
  argTypes: {
    label: { control: 'text', description: 'Label (contenido)' },
    value: { control: 'text', description: 'Valor que envía el campo (por defecto, el texto)' },
    selected: { control: 'boolean', description: 'State=Selected. Una sola por menú' },
    disabled: { control: 'boolean', description: 'No se puede elegir' },
    unavailable: { control: 'boolean', description: 'No se puede elegir; muestra «No disponible» (slot meta)' },
    'show-meta': { control: 'boolean', description: 'Muestra siempre el slot meta (por ejemplo una cantidad)' },
    'hide-check': { control: 'boolean', description: 'Sin check en la elegida (filtros con cantidad): quedan el fondo y la negrita' },
  },
  render: (args) => menuOf(opt(args)),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Default, selected, disabled y unavailable. Hover, Pressed y Focus son reales: pasá el mouse o usá las flechas. */
export const States = {
  render: () => grid([
    ['default', menuOf(opt({ label: 'Fichas técnicas', value: 'a' }))],
    ['selected', menuOf(opt({ label: 'Fichas técnicas', value: 'a', selected: true }))],
    ['disabled', menuOf(opt({ label: 'Fichas técnicas', value: 'a', disabled: true }))],
    ['unavailable', menuOf(opt({ label: 'CAD', value: 'a', unavailable: true }))],
    ['unavailable · meta propio', menuOf(`<chint-dropdown-option slot="options" unavailable>CAD<span slot="meta">Sin stock</span></chint-dropdown-option>`)],
    ['show-meta · cantidad', menuOf(`<chint-dropdown-option slot="options" show-meta>Riel DIN<span slot="meta">252</span></chint-dropdown-option>`)],
  ], { min: 320 }),
};

/** Texto corto, largo y vacío; y en columna angosta. */
export const Content = {
  // Falso positivo: axe no ve el rol que el host recibe por ElementInternals (auditoría 05 §4.1).
  parameters: { a11y: { config: { rules: [{ id: 'aria-prohibited-attr', enabled: false }] } } },
  render: () => grid([
    ['corto', menuOf(opt({ label: 'CAD' }))],
    ['largo', menuOf(opt({ label: 'Certificado de conformidad con la norma IEC 60947-2 para interruptores automáticos' }))],
    ['largo · selected', menuOf(opt({ label: 'Certificado de conformidad con la norma IEC 60947-2 para interruptores automáticos', selected: true }))],
    ['vacío', menuOf(opt({ label: '' }))],
    ['columna de 180', box(180, menuOf(opt({ label: 'Certificado de conformidad con la norma IEC 60947-2', unavailable: true })))],
  ], { min: 320 }),
};
