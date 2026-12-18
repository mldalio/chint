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
    size: { control: 'inline-radio', options: ['md', 'sm'], description: 'md 64 (navbar, Descargas, Blog) · sm 48, 56 desde 1024 (results/toolbar). Las dos blancas y elevadas' },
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

/** Layout × Size. Hoy solo existen md y sm con Horizontal y Compact (Figma: Layout Horizontal · Compact, Size md · sm). Todas blancas con `elevation/card` (decisión 2026-12-18). */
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

/**
 * Dónde se usa. Todas las barras de búsqueda son blancas y elevadas, igual que la del navbar (decisión 2026-12-18):
 * sobre `bg/page` y sobre `bg/subtle`. Para comparar, a la derecha un campo de formulario de 09 Contacto, que sí
 * queda en gris plano (vive dentro de `<chint-contact-page>`; acá se dibuja solo como referencia).
 */
export const Usage = {
  render: () => {
    // Mismo gris que contact-page.css (TODO tokens: semántico color/bg/field). Solo para la comparación.
    const field = `<div style="box-sizing:border-box;block-size:58px;display:flex;align-items:center;padding-inline:var(--chint-space-padding-md);border-radius:var(--chint-radius-lg);background:color-mix(in srgb, var(--chint-color-bg-soft) 50%, var(--chint-color-bg-subtle));color:var(--chint-color-text-tertiary);font:var(--chint-type-body-size)/var(--chint-type-body-leading) var(--chint-font-family-sans)">Nombre y apellido</div>`;
    const band = (bg, html) => `<div style="box-sizing:border-box;inline-size:420px;max-inline-size:100%;background:var(--chint-color-bg-${bg});padding:var(--chint-space-padding-xl)">${html}</div>`;
    return grid([
      ['navbar · Descargas (md) sobre bg/page', band('page', bar({ name: 'q' }))],
      ['04 Productos · results/toolbar (sm)', band('page', bar({ name: 'q', size: 'sm', placeholder: 'Buscar en Disyuntor por código o descripción' }))],
      ['08 Blog · columna de filtros (md)', band('page', box(280, bar({ name: 'q', placeholder: 'Buscar' })))],
      ['sobre bg/subtle (md)', band('subtle', bar({ name: 'q', value: 'contactor' }))],
      ['campo de formulario (09 Contacto): gris plano', band('page', field)],
    ], { min: 340, gap: 24 });
  },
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
