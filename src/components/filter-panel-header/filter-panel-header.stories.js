// Stories de <chint-filter-panel-header>. Plantilla: docs/storybook.md.
import { expect } from 'storybook/test';
import { attrs, grid, box, focusInside } from '../../../.storybook/helpers.js';
import './filter-panel-header.js';
import readme from './README.md?raw';

const header = ({ title = 'Filtrar', clear = 'Limpiar filtros', ...props } = {}) =>
  `<chint-filter-panel-header ${attrs(props)}>${title}${clear ? `<span slot="clear-label">${clear}</span>` : ''}</chint-filter-panel-header>`;

export default {
  title: 'Controles y formularios/filter-panel-header',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Filtrar', clear: 'Limpiar filtros', 'show-clear': true },
  argTypes: {
    title: { control: 'text', description: 'Title (contenido, slot por defecto)' },
    clear: { control: 'text', description: 'Slot clear-label' },
    'show-clear': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
  },
  render: ({ title, clear, ...props }) => `<div style="width:320px">${header({ title, clear, ...props })}</div>`,
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Show clear encendido y apagado. */
export const Variants = {
  render: () => grid([
    ['show-clear', `<div style="width:320px">${header({ 'show-clear': true })}</div>`],
    ['sin show-clear', `<div style="width:320px">${header()}</div>`],
  ], { min: 340 }),
};

/** Título y acción largos, y sin textos. */
export const Content = {
  // Andamiaje: incluye un caso sin texto a propósito (sin nombre accesible).
  parameters: { a11y: { config: { rules: [{ id: 'button-name', enabled: false }] } } },
  render: () => grid([
    ['textos largos', `<div style="width:320px">${header({ title: 'Filtrar los productos del catálogo por sus características', clear: 'Limpiar todos los filtros aplicados', 'show-clear': true })}</div>`],
    ['sin título', `<div style="width:320px">${header({ title: '', 'show-clear': true })}</div>`],
    ['sin texto de acción', `<div style="width:320px">${header({ clear: '', 'show-clear': true })}</div>`],
  ], { min: 340 }),
};

/** El ancho del contenedor no es el de la pantalla. */
export const Constraints = {
  render: () => [200, 280, 400].map((w) => box(w, header({ 'show-clear': true }))).join(''),
};

/** Activar «Limpiar filtros» con el teclado emite `chint:clear`. */
export const Interaction = {
  render: () => `<div style="width:320px">${header({ 'show-clear': true })}</div>`,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector('chint-filter-panel-header');
    let fired = 0;
    el.addEventListener('chint:clear', () => fired++);
    focusInside(el).click();
    await expect(fired).toBe(1);
  },
};
