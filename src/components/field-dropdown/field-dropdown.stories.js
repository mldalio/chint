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
  title: '4 · Controles y formularios/field-dropdown',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Tipo de contenido', 'show-label': true, 'label-inside': false, size: 'md', fill: false, open: false, name: 'tipo' },
  argTypes: {
    label: { control: 'text', description: 'Slot label (siempre es el nombre accesible)' },
    'show-label': { control: 'boolean', description: 'Etiqueta arriba. En Figma viene activado; en código arranca apagado' },
    'label-inside': { control: 'boolean', description: '«Etiqueta: Valor» dentro del control. Usar uno u otro' },
    size: { control: 'inline-radio', options: ['md', 'sm'], description: 'md 58 (formularios) · sm 48 (barra de resultados)' },
    fill: { control: 'boolean', description: 'Relleno gris plano sin borde ni sombra. bg/soft por defecto («Ordenar por»); un formulario puede pedir otro gris con --chint-field-fill (Contacto). Sin propiedad en Figma todavía' },
    open: { control: 'boolean' },
    name: { control: 'text', description: 'Nombre del campo en un <form>' },
  },
  render: (args) => room(dropdown(args)),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Size × etiqueta arriba o dentro, como en el set de Figma. */
export const Variants = {
  render: () => room(grid([
    ['md · etiqueta arriba', dropdown({ label: 'Tipo de contenido', 'show-label': true })],
    ['md · etiqueta dentro', dropdown({ label: 'Ordenar', 'label-inside': true })],
    ['sm · etiqueta dentro', dropdown({ label: 'Ordenar', 'label-inside': true, size: 'sm' })],
    ['sm · etiqueta arriba', dropdown({ label: 'Tipo de contenido', 'show-label': true, size: 'sm' })],
  ], { min: 300, cellHeight: 120 }), 0),
};

/**
 * Fill: relleno gris plano (decisión 2026-12-18). Las cards son de línea, así que los controles van en gris; hover y
 * foco pasan a blanco con el anillo suave de search/bar. Hay dos grises:
 *
 * - **Controles de la barra de resultados** («Ordenar por», junto a control/view-switcher `fill`): `color/bg/soft`
 *   (#f9f9f9), el mismo de la caja de filtros (filter/group Box). Es el valor por defecto de `fill`.
 * - **Campos de formulario** (09 Contacto: field/text y field/dropdown): `color/bg/subtle` (#f3f3f3), un escalón más
 *   oscuro, porque sobre la tarjeta blanca `bg/soft` se ve muy claro. El formulario lo define con `--chint-field-fill`
 *   y el desplegable lo hereda.
 *
 * Sin propiedad en Figma todavía (TODO diseño).
 */
export const Fill = {
  render: () => {
    const form = (html) => `<div style="--chint-field-fill:var(--chint-color-bg-subtle)">${html}</div>`;
    return room(grid([
      ['barra de resultados · bg/soft (por defecto)', dropdown({ label: 'Ordenar por', 'label-inside': true, size: 'sm', fill: true })],
      ['formulario · --chint-field-fill (Contacto)', form(dropdown({ label: 'Provincia', 'show-label': true, fill: true }))],
      ['caja de filtros (bg/soft), para comparar', `<div style="box-sizing:border-box;inline-size:300px;block-size:58px;border-radius:var(--chint-radius-lg);background:var(--chint-color-bg-soft)"></div>`],
      ['formulario · abierto', form(dropdown({ label: 'Provincia', 'show-label': true, fill: true, open: true }))],
      ['formulario · error', form(dropdown({ label: 'Provincia', 'show-label': true, fill: true, 'aria-invalid': 'true' }))],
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

/** Type=text (2026-12-21): sin caja, para controles de poco peso como el orden de results/toolbar. */
export const Text = {
  render: () => `
    <div style="display:flex;justify-content:flex-end;min-block-size:200px">
      <chint-field-dropdown type="text" label-inside name="orden-texto">
        <span slot="label">Ordenar por</span>
        <chint-dropdown-option slot="options" value="relevancia" selected>Más relevantes</chint-dropdown-option>
        <chint-dropdown-option slot="options" value="az">Nombre A–Z</chint-dropdown-option>
        <chint-dropdown-option slot="options" value="za">Nombre Z–A</chint-dropdown-option>
      </chint-field-dropdown>
    </div>`,
};
