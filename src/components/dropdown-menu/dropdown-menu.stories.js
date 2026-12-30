// Stories de <chint-dropdown-menu>. Plantilla: docs/storybook.md.
import { expect, waitFor } from 'storybook/test';
import { grid, focusInside, press } from '../../../.storybook/helpers.js';
import './dropdown-menu.js';
import '../dropdown-option/dropdown-option.js';
import readme from './README.md?raw';

const OPTIONS = [['todos', 'Todos los contenidos'], ['fichas', 'Fichas técnicas'], ['manuales', 'Manuales'], ['cad', 'CAD']];
const opt = ([value, text], extra = '') => `<chint-dropdown-option slot="options" value="${value}" ${extra}>${text}</chint-dropdown-option>`;
const menu = (options, label = 'Tipo de contenido') =>
  `<div style="inline-size:320px;max-inline-size:100%"><chint-dropdown-menu aria-label="${label}">${options}</chint-dropdown-menu></div>`;
const base = () => OPTIONS.map((o, i) => opt(o, i === 0 ? 'selected' : '')).join('');

export default {
  title: 'Controles y formularios/dropdown-menu',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { 'aria-label': 'Tipo de contenido', count: 4 },
  argTypes: {
    'aria-label': { control: 'text', description: 'Nombre de la lista (el campo pone su etiqueta)' },
    count: { control: { type: 'number', min: 0, max: 20 }, description: 'Cantidad de opciones (libre; con más de 6, desplazamiento interno)' },
  },
  render: ({ count, 'aria-label': label }) =>
    menu(Array.from({ length: count }, (_, i) => opt([`o${i}`, `Opción número ${i + 1}`], i === 0 ? 'selected' : '')).join(''), label),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Opción elegida, no disponible y deshabilitada dentro del menú. */
export const States = {
  render: () => grid([
    ['con opción elegida', menu(base())],
    ['sin elegida', menu(OPTIONS.map((o) => opt(o)).join(''))],
    ['unavailable', menu(OPTIONS.map((o) => opt(o, o[0] === 'cad' ? 'unavailable' : '')).join(''))],
    ['disabled', menu(OPTIONS.map((o) => opt(o, o[0] === 'manuales' ? 'disabled' : '')).join(''))],
  ], { min: 340 }),
};

/** Una opción, vacío y más de 6 opciones (scroll interno, alto máximo 6). */
export const Content = {
  // Falso positivo: axe no ve el rol que el host recibe por ElementInternals (auditoría 05 §4.1).
  parameters: { a11y: { config: { rules: [{ id: 'aria-prohibited-attr', enabled: false }] } } },
  render: () => {
    const many = Array.from({ length: 14 }, (_, i) => opt([`op${i}`, `Opción número ${i + 1}`], i === 2 ? 'selected' : '')).join('');
    return grid([
      ['una opción', menu(opt(['a', 'Única opción']))],
      ['opción larga', menu(opt(['a', 'Certificado de conformidad con la norma IEC 60947-2 para interruptores automáticos']) + opt(['b', 'Corto']))],
      ['vacío (sin opciones)', menu('')],
      ['14 opciones (scroll)', menu(many)],
    ], { min: 340 });
  },
};

/** `searchable`: buscador arriba de las opciones, que filtra en el lugar; sin coincidencias, «Sin resultados». */
export const Searchable = {
  // Falso positivo: axe no ve el rol que la opción recibe por ElementInternals (auditoría 05 §4.1).
  parameters: { a11y: { config: { rules: [{ id: 'aria-required-children', enabled: false }] } } },
  render: () => `<div style="inline-size:320px;max-inline-size:100%"><chint-dropdown-menu aria-label="Familia" searchable search-label="Buscar familia">${
    ['Riel DIN', 'Caja moldeada', 'Contactores', 'Guardamotores', 'Relés', 'Variadores', 'Medidores', 'Pulsadores']
      .map((text, i) => opt([`f${i}`, text], i === 0 ? 'selected' : '')).join('')}</chint-dropdown-menu></div>`,
};

/** Flechas mueven el foco, Fin salta a la última y Enter elige: emite `change` con la opción. */
export const Interaction = {
  render: () => menu(base()),
  play: async ({ canvasElement }) => {
    const m = canvasElement.querySelector('chint-dropdown-menu');
    let detail;
    m.addEventListener('change', (e) => { detail = e.detail; });
    const options = [...m.querySelectorAll('chint-dropdown-option')];
    options[0].focus();
    press('ArrowDown');
    await waitFor(() => expect(document.activeElement).toBe(options[1]));
    press('Enter');
    await waitFor(() => expect(detail?.option).toBe(options[1]));
    await expect(options[1].hasAttribute('selected') || options[1].selected).toBeTruthy();
  },
};
