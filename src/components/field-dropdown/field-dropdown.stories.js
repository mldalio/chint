// Stories de <chint-field-dropdown>. Plantilla: docs/storybook.md.
import { expect, waitFor } from 'storybook/test';
import { attrs, grid, box, focusInside, press } from '../../../.storybook/helpers.js';
import './field-dropdown.js';
import readme from './README.md?raw';

const OPTIONS = [['todos', 'Todos los contenidos'], ['fichas', 'Fichas técnicas'], ['manuales', 'Manuales'], ['cad', 'CAD']];
const option = ([value, text], extra = '') => `<chint-dropdown-option slot="options" value="${value}" ${extra}>${text}</chint-dropdown-option>`;

const dropdown = ({ label, options = OPTIONS.map((o) => option(o)).join(''), ...props }) =>
  `<chint-field-dropdown ${attrs(props)}><span slot="label">${label}</span>${options}</chint-field-dropdown>`;

// El menú abierto flota debajo del control: se reserva el alto para que se vea completo.
const room = (html, height = 300) => `<div style="min-height:${height}px;min-width:320px">${html}</div>`;

export default {
  title: 'Controles y formularios/field-dropdown',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Tipo de contenido', 'show-label': true, 'label-inside': false, size: 'md', type: 'field', fill: false, open: false, name: 'tipo' },
  argTypes: {
    label: { control: 'text', description: 'Slot label (siempre es el nombre accesible)' },
    'show-label': { control: 'boolean', description: 'Etiqueta arriba. En Figma viene activado; en código arranca apagado' },
    'label-inside': { control: 'boolean', description: '«Etiqueta: Valor» dentro del control. Usar uno u otro' },
    type: { control: 'inline-radio', options: ['field', 'text', 'chip'], description: 'field: caja con borde. text: solo «valor ⌄», sin caja ni etiqueta visible (el «Ordenar por» de los listados); la etiqueta sigue siendo el nombre accesible' },
    'text-label': { control: 'boolean', description: 'Con type=text y label-inside: muestra la etiqueta, sin dos puntos («Ordenar por  Recomendados ⌄»)' },
    size: { control: 'inline-radio', options: ['md', 'sm'], description: 'md 58 (formularios) · sm 48 (barra de resultados)' },
    fill: { control: 'boolean', description: 'Relleno gris plano (bg/subtle) sin borde ni sombra, como los campos del formulario de Contacto; hover y foco pasan a blanco. Un formulario puede pedir otro gris con --chint-field-fill. Sin propiedad en Figma todavía' },
    open: { control: 'boolean' },
    filter: { control: 'boolean', description: 'Filtro de una página: con valor elegido, línea y texto azul. Se quita eligiendo la primera opción (valor vacío)' },
    searchable: { control: 'boolean', description: 'Buscador dentro del menú' },
    sheet: { control: 'boolean', description: 'Por debajo de 1024, las opciones se abren desde abajo' },
    name: { control: 'text', description: 'Nombre del campo en un <form>' },
  },
  render: (args) => room(dropdown(args)),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/**
 * Todos los ejes de diseño del componente: `size` (md · sm), etiqueta arriba o dentro, `fill` y `type`.
 *
 * - **fill**: relleno gris plano (decisión 2026-12-18), como los campos del formulario de 09 Contacto (`bg/subtle`); hover y foco pasan a blanco con el anillo suave de search/bar. Sin propiedad en Figma todavía (TODO diseño).
 * - **type text**: sin caja, solo «valor ⌄» (el orden de results/toolbar, decisión 2026-12-21).
 */
export const Variants = {
  render: () => room(grid([
    ['md · etiqueta arriba', dropdown({ label: 'Tipo de contenido', 'show-label': true })],
    ['md · etiqueta dentro', dropdown({ label: 'Ordenar', 'label-inside': true })],
    ['sm · etiqueta dentro', dropdown({ label: 'Ordenar', 'label-inside': true, size: 'sm' })],
    ['sm · etiqueta arriba', dropdown({ label: 'Tipo de contenido', 'show-label': true, size: 'sm' })],
    ['md · fill (formulario de Contacto)', dropdown({ label: 'Provincia', 'show-label': true, fill: true })],
    ['type text · solo «valor ⌄» (el orden de los listados)', dropdown({ label: 'Ordenar por', 'label-inside': true, type: 'text',
      options: option(['relevancia', 'Más relevantes'], 'selected') + option(['az', 'Nombre A–Z']) })],
    ['type text · text-label (04 Productos)', dropdown({ label: 'Ordenar por', 'label-inside': true, type: 'text', 'text-label': true,
      options: option(['recomendados', 'Recomendados'], 'selected') + option(['az', 'Nombre A–Z']) })],
  ], { min: 300, cellHeight: 120 }), 0),
};

/**
 * Filtros de 05 Descargas (2026-12-29, sin Figma).
 *
 * - **filter**: con un valor elegido, línea y texto azul. Se quita eligiendo la primera opción («Todas…»); las opciones van con `hide-check`.
 * - **type chip**: la variante de la fila que se desliza en Mobile y Tablet.
 * - **searchable**: buscador dentro del menú.
 * - **sheet**: por debajo de 1024 las opciones se abren desde abajo en un panel modal, con título y Cerrar (probar con viewport Mobile).
 */
export const Filters = {
  // Falso positivo: axe no ve el rol que la opción recibe por ElementInternals (auditoría 05 §4.1).
  parameters: { a11y: { config: { rules: [{ id: 'aria-required-children', enabled: false }] } } },
  render: () => {
    const picked = option(['', 'Todas las familias'], 'hide-check') + OPTIONS.slice(1).map((o, i) => option(o, i === 0 ? 'selected hide-check' : 'hide-check')).join('');
    const none = option(['', 'Todas las familias'], 'selected hide-check') + OPTIONS.slice(1).map((o) => option(o, 'hide-check')).join('');
    return room(grid([
      ['filter · sin elegir', dropdown({ label: 'Familia', 'show-label': true, size: 'sm', filter: true, options: none })],
      ['filter · elegido', dropdown({ label: 'Familia', 'show-label': true, size: 'sm', filter: true, options: picked })],
      ['chip · sin elegir', dropdown({ label: 'Familia', type: 'chip', sheet: true, options: none })],
      ['chip · elegido', dropdown({ label: 'Familia', type: 'chip', sheet: true, options: picked })],
      ['searchable · abierto', dropdown({ label: 'Familia', 'show-label': true, size: 'sm', filter: true, searchable: true, open: true, options: picked })],
    ], { min: 300, gap: 24, cellHeight: 340 }), 0);
  },
};

/** Cerrado, abierto, con opciones no disponibles y deshabilitadas. */
export const States = {
  render: () => room(grid([
    ['cerrado', dropdown({ label: 'Tipo', 'show-label': true })],
    ['abierto', dropdown({ label: 'Tipo', 'show-label': true, open: true })],
    ['con valor elegido', dropdown({ label: 'Tipo', 'show-label': true, options: OPTIONS.map((o, i) => option(o, i === 1 ? 'selected' : '')).join('') })],
    ['opción no disponible', dropdown({ label: 'Tipo', 'show-label': true, open: true, options: OPTIONS.map((o) => option(o, o[0] === 'cad' ? 'unavailable' : '')).join('') })],
    ['opción deshabilitada', dropdown({ label: 'Tipo', 'show-label': true, open: true, options: OPTIONS.map((o) => option(o, o[0] === 'manuales' ? 'disabled' : '')).join('') })],
    ['fill · abierto', dropdown({ label: 'Provincia', 'show-label': true, fill: true, open: true })],
    ['fill · error', dropdown({ label: 'Provincia', 'show-label': true, fill: true, 'aria-invalid': 'true' })],
    ['type text · abierto', `<div style="display:flex;justify-content:flex-end">${dropdown({ label: 'Ordenar por', 'label-inside': true, type: 'text', open: true, options: option(['relevancia', 'Más relevantes'], 'selected') + option(['az', 'Nombre A–Z']) + option(['za', 'Nombre Z–A']) })}</div>`],
  ], { min: 300, gap: 24, cellHeight: 340 }), 0),
};

/** Etiqueta y opciones largas, y listas muy cortas o muy largas (el menú muestra hasta 6 y scrollea). */
export const Content = {
  render: () => {
    const many = Array.from({ length: 14 }, (_, i) => option([`op${i}`, `Opción número ${i + 1}`])).join('');
    return room(grid([
      ['etiqueta larga', dropdown({ label: 'Tipo de documento técnico que querés consultar', 'show-label': true })],
      ['opción larga', dropdown({ label: 'Tipo', 'show-label': true, open: true, options: option(['a', 'Certificado de conformidad con la norma IEC 60947-2 para interruptores automáticos']) + option(['b', 'Corto']) })],
      ['una sola opción', dropdown({ label: 'Tipo', 'show-label': true, options: option(['a', 'Única opción']) })],
      ['14 opciones (scroll)', dropdown({ label: 'Tipo', 'show-label': true, open: true, options: many })],
    ], { min: 300, gap: 24, cellHeight: 430 }), 0);
  },
};

/** El ancho del contenedor no es el de la pantalla: el valor largo se corta con «…». */
export const Constraints = {
  render: () => room([160, 240, 360].map((w) => box(w, dropdown({ label: 'Tipo', 'show-label': true,
    options: option(['a', 'Certificado de conformidad con la norma IEC 60947-2'], 'selected') + option(['b', 'Corto']) }))).join(''), 420),
};

/**
 * Secuencia automática: flecha abajo abre el menú, flecha y Enter eligen, el valor llega al <form>; Esc cierra.
 * (Enter sobre el botón del control abre por comportamiento nativo del navegador: no se simula acá.)
 */
export const Interaction = {
  render: () => `<form style="min-height:300px;min-width:320px">${dropdown({ label: 'Tipo', 'show-label': true, name: 'tipo' })}</form>`,
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector('chint-field-dropdown');
    const control = field.shadowRoot.querySelector('button');
    const expanded = (v) => waitFor(() => expect(control.getAttribute('aria-expanded')).toBe(v));
    focusInside(field);
    await expect(field.shadowRoot.activeElement).toBe(control);
    press('ArrowDown');
    await expanded('true');
    press('ArrowDown');
    press('Enter');
    await expanded('false');
    await expect(new FormData(canvasElement.querySelector('form')).get('tipo')).toBe('fichas');
    press('ArrowDown');
    await expanded('true');
    press('Escape');
    await expanded('false');
    await expect(field.shadowRoot.activeElement).toBe(control);
  },
};
