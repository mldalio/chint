// Stories de <chint-filter-menu-row>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './filter-menu-row.js';
import readme from './README.md?raw';

const row = ({ label = 'Subfamilia', value = 'Disyuntor', ...props } = {}) =>
  `<chint-filter-menu-row ${attrs(props)}>${label}${value ? `<span slot="value">${value}</span>` : ''}</chint-filter-menu-row>`;

export default {
  title: 'Controles y formularios/filter-menu-row',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Subfamilia', value: 'Disyuntor', 'show-value': true },
  argTypes: {
    label: { control: 'text', description: 'Label (contenido): nombre del nivel o del filtro' },
    value: { control: 'text', description: 'Slot value: lo elegido' },
    'show-value': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    'title-icon': { control: 'select', options: ['', 'layout-grid', 'layers', 'package', 'columns-3', 'zap', 'activity', 'gauge', 'droplets', 'shield-check', 'zap-off', 'toggle-right', 'cog', 'radar'], description: 'Ícono decorativo delante del título' },
    'title-icon-type': { control: 'inline-radio', options: ['line', 'glass'], description: 'line: Lucide (20) · glass: vidrio (32)' },
  },
  render: ({ label, value, ...props }) => `<div style="width:360px">${row({ label, value, ...props })}</div>`,
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Con valor elegido y sin nada elegido (Pressed se ve al hacer clic sostenido). */
export const Variants = {
  render: () => grid([
    ['con valor', `<div style="width:360px">${row({ 'show-value': true })}</div>`],
    ['sin valor (show-value apagado)', `<div style="width:360px">${row({ label: 'Polos', value: '' })}</div>`],
    ['ícono glass (04 Productos)', `<div style="width:360px">${row({ 'show-value': true, 'title-icon': 'layers', 'title-icon-type': 'glass' })}</div>`],
    ['ícono de línea', `<div style="width:360px">${row({ 'show-value': true, 'title-icon': 'layers' })}</div>`],
    ['valor cargado, show-value apagado', `<div style="width:360px">${row()}</div>`],
  ], { min: 380 }),
};

/** Lista del panel de filtros: una fila por nivel y por filtro técnico. */
export const List = {
  render: () => `<div style="width:360px;display:grid;gap:4px">
    ${row({ label: 'Familia', value: 'Protección y maniobra', 'show-value': true })}
    ${row({ label: 'Subfamilia', value: 'Disyuntor', 'show-value': true })}
    ${row({ label: 'Polos', value: '' })}
    ${row({ label: 'Corriente', value: '16 A, 20 A, 25 A', 'show-value': true })}
  </div>`,
};

/** Etiqueta y valor largos: el valor se corta en una línea con «…». */
export const Content = {
  render: () => grid([
    ['valor largo', `<div style="width:360px">${row({ label: 'Corriente', value: '6 A, 10 A, 16 A, 20 A, 25 A, 32 A, 40 A, 50 A, 63 A', 'show-value': true })}</div>`],
    ['etiqueta larga', `<div style="width:360px">${row({ label: 'Corriente nominal asignada de empleo en categoría AC-3', value: '16 A', 'show-value': true })}</div>`],
  ], { min: 380 }),
};

/** El ancho del contenedor no es el de la pantalla. */
export const Constraints = {
  render: () => [240, 320, 420].map((w) => box(w, row({ label: 'Corriente', value: '6 A, 10 A, 16 A, 20 A, 25 A', 'show-value': true }))).join(''),
};
