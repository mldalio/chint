// Stories de <chint-filter-group-header>. Plantilla: docs/storybook.md.
// Normalmente lo arma <chint-filter-group>; acá se ve suelto.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './filter-group-header.js';
import readme from './README.md?raw';

const header = ({ title = 'Cantidad de polos', ...props } = {}) => `<chint-filter-group-header ${attrs(props)}>${title}</chint-filter-group-header>`;

export default {
  title: 'Controles y formularios/filter-group-header',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Cantidad de polos', open: false },
  argTypes: {
    title: { control: 'text', description: 'Title (contenido, slot por defecto)' },
    open: { control: 'boolean', description: 'State: Expanded = `open`, Collapsed = sin `open`. En Figma viene Expanded; en código arranca cerrado. El elemento no lo cambia solo: lo maneja filter/group' },
    icon: { control: 'select', options: ['', 'plus'], description: 'plus: + y − en lugar de la flecha' },
    'title-icon': { control: 'select', options: ['', 'layout-grid', 'layers', 'package', 'columns-3', 'zap', 'activity', 'gauge', 'droplets', 'shield-check', 'zap-off', 'toggle-right', 'cog', 'radar'], description: 'Ícono decorativo delante del título' },
    'title-icon-type': { control: 'inline-radio', options: ['line', 'glass'], description: 'line: Lucide (20) · glass: vidrio (32)' },
  },
  render: ({ title, ...props }) => `<div style="width:280px">${header({ title, ...props })}</div>`,
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** State: Collapsed (chevron-down) y Expanded (chevron-up). */
export const States = {
  render: () => grid([
    ['Collapsed', `<div style="width:280px">${header()}</div>`],
    ['Expanded (open)', `<div style="width:280px">${header({ open: true })}</div>`],
    ['icon=plus · Collapsed', `<div style="width:280px">${header({ icon: 'plus' })}</div>`],
    ['icon=plus · Expanded', `<div style="width:280px">${header({ icon: 'plus', open: true })}</div>`],
  ], { min: 300 }),
};

/** Íconos de las secciones de filtros de 04 Productos, en sus dos estilos. */
export const TitleIcons = {
  render: () => grid(['layout-grid', 'layers', 'package', 'columns-3', 'zap', 'activity', 'gauge', 'droplets', 'shield-check', 'zap-off', 'toggle-right', 'cog', 'radar'].flatMap((name) => ['glass', 'line'].map((type) =>
    [`${name} · ${type}`, `<div style="width:280px">${header({ title: 'Título', icon: 'plus', 'title-icon': name, 'title-icon-type': type })}</div>`])), { min: 300 }),
};

/** Título largo y vacío. */
export const Content = {
  // Andamiaje: incluye un caso sin texto a propósito (sin nombre accesible).
  parameters: { a11y: { config: { rules: [{ id: 'button-name', enabled: false }] } } },
  render: () => grid([
    ['título largo', `<div style="width:240px">${header({ title: 'Corriente nominal asignada de empleo en categoría AC-3 a 400 V' })}</div>`],
    ['título vacío', `<div style="width:240px">${header({ title: '' })}</div>`],
  ], { min: 280 }),
};

/** El ancho del contenedor no es el de la pantalla. */
export const Constraints = {
  render: () => [160, 240, 320].map((w) => box(w, header({ title: 'Corriente nominal asignada', open: true }))).join(''),
};
