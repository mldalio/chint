// Stories de <chint-search-bar>. Plantilla: la de button y field-dropdown (docs/storybook.md, pendiente de escribir).
import { expect, waitFor } from 'storybook/test';
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './search-bar.js';
import readme from './README.md?raw';

const bar = (props) => `<chint-search-bar ${attrs(props)}></chint-search-bar>`;

export default {
  title: '3 · Acciones/search-bar',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { layout: 'horizontal', size: 'md', placeholder: '', value: '', name: 'q', 'aria-label': '', 'clear-label': '' },
  argTypes: {
    layout: { control: 'inline-radio', options: ['horizontal', 'compact'], description: 'Compact para Mobile; lo elige quien usa la barra (cambia también el placeholder)' },
    size: { control: 'inline-radio', options: ['md', 'sm'], description: 'md 64 (buscador principal) · sm 48 (results/toolbar)' },
    placeholder: { control: 'text', description: 'Vacío = el de Figma «Buscá por código, modelo o familia»' },
    value: { control: 'text', description: 'Valor inicial (con texto aparece Limpiar)' },
    name: { control: 'text', description: 'name del <input>' },
    'aria-label': { control: 'text', description: 'Nombre accesible (no hay etiqueta visible). Vacío = «Buscar»' },
    'clear-label': { control: 'text', description: 'aria-label de Limpiar. Vacío = «Limpiar»' },
  },
  render: (args) => `<div style="max-width:720px">${bar(args)}</div>`,
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Layout × Size. Hoy solo existen md y sm con Horizontal y Compact (Figma: Layout Horizontal · Compact, Size md · sm). */
export const Variants = {
  render: () => grid([
    ['horizontal · md (64)', bar({ name: 'q' })],
    ['horizontal · sm (48)', bar({ name: 'q', size: 'sm' })],
    ['compact · md', bar({ name: 'q', layout: 'compact', placeholder: 'Código o modelo' })],
    ['compact · sm', bar({ name: 'q', layout: 'compact', size: 'sm', placeholder: 'Código o modelo' })],
  ], { min: 340, gap: 24 }),
};

/** Empty, Filled y Typing. Focus y Typing salen de :focus-within: acá se muestran con la interacción (ver Interaction). */
export const States = {
  render: () => grid([
    ['empty', bar({ name: 'q' })],
    ['filled (borde default)', bar({ name: 'q', value: 'contactor' })],
    ['empty · sm', bar({ name: 'q', size: 'sm' })],
    ['filled · sm', bar({ name: 'q', size: 'sm', value: 'contactor' })],
    ['filled · compact', bar({ name: 'q', layout: 'compact', value: 'contactor' })],
  ], { min: 340, gap: 24 }),
};

/** Placeholder largo, texto largo y etiquetas propias. */
export const Content = {
  render: () => grid([
    ['placeholder largo', bar({ placeholder: 'Buscá productos por código, modelo, familia, serie, corriente nominal o tensión' })],
    ['texto largo', bar({ value: 'Interruptor termomagnético NXB-63 1P C6 6kA curva C para riel DIN con contactos auxiliares y bobina de disparo' })],
    ['sin placeholder (vacío)', bar({ placeholder: ' ' })],
    ['etiquetas en otro idioma', bar({ 'aria-label': 'Search products', 'clear-label': 'Clear', value: 'contactor', placeholder: 'Search by code or model' })],
  ], { min: 340, gap: 24 }),
};

/** El ancho del contenedor no es el de la pantalla: 160 es una columna estrecha; 280, la columna de filtros del Blog. */
export const Constraints = {
  render: () => [160, 280, 480].map((w) => box(w, bar({ value: 'Interruptor termomagnético NXB-63 1P C6' }))).join('')
    + box(280, bar({ size: 'sm', placeholder: 'Buscar en Disyuntor por código o descripción' })),
};

/**
 * Escribir muestra Limpiar; enviar el formulario (Enter) emite `chint:search-submit` con el texto; vaciar oculta Limpiar.
 */
export const Interaction = {
  render: () => `<div style="max-width:480px">${bar({ name: 'q' })}</div>`,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('chint-search-bar');
    const root = host.shadowRoot;
    const submits = [];
    host.addEventListener('chint:search-submit', (e) => submits.push(e.detail.query));
    // El primer enfocable de la barra es el <input> (focusInside busca botones o links).
    const input = root.querySelector('input');
    input.focus();
    await expect(root.activeElement).toBe(input);
    await expect(root.querySelector('.clear').hidden).toBe(true);
    // userEvent no escribe dentro del Shadow DOM: se simula el texto y el envío del <form> (lo que hace Enter).
    input.value = 'contactor';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await waitFor(() => expect(root.querySelector('.clear').hidden).toBe(false));
    root.querySelector('form').requestSubmit();
    await waitFor(() => expect(submits).toEqual(['contactor']));
    host.value = '';
    await expect(root.querySelector('.clear').hidden).toBe(true);
  },
};
