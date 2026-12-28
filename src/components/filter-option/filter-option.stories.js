// Stories de <chint-filter-option>. Plantilla: docs/storybook.md.
import { expect, waitFor } from 'storybook/test';
import { attrs, grid, box, focusInside, press } from '../../../.storybook/helpers.js';
import './filter-option.js';
import readme from './README.md?raw';

const option = ({ label = '2 polos', count = '8', ...props }) =>
  `<chint-filter-option ${attrs(props)}>${label}${count !== '' ? ` <span slot="count">${count}</span>` : ''}</chint-filter-option>`;

export default {
  title: 'Controles y formularios/filter-option',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: '2 polos', count: '8', control: 'checkbox', 'show-count': true, 'show-icon': false, icon: 'file-text', selected: false, disabled: false, name: 'polos', value: '2' },
  argTypes: {
    label: { control: 'text', description: 'Label (contenido, slot por defecto)' },
    count: { control: 'text', description: 'Slot count' },
    control: { control: 'inline-radio', options: ['checkbox', 'radio', 'none'], description: 'Checkbox: selección múltiple · Radio y None: selección única por `name`' },
    'show-count': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    'show-icon': { control: 'boolean', description: 'Ícono `icon/md` antes de la etiqueta' },
    icon: { control: 'select', options: ['file-text', 'book-open', 'wrench', 'shield-check', 'layout-grid'], description: 'Nombre de `src/base/icons.js` (con show-icon)' },
    selected: { control: 'boolean' },
    disabled: { control: 'boolean', description: 'Opción sin resultados' },
    name: { control: 'text' },
    value: { control: 'text' },
  },
  render: ({ label, count, ...props }) => `<div style="width:280px">${option({ label, count, ...props })}</div>`,
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Control × selected: Checkbox, Radio y None (None Selected se resalta con bg/brand-subtle). */
export const Variants = {
  render: () => grid(['checkbox', 'radio', 'none'].flatMap((c) => [
    [`${c} · default`, `<div style="width:260px">${option({ control: c, name: `v-${c}`, value: 'a', 'show-count': true })}</div>`],
    [`${c} · selected`, `<div style="width:260px">${option({ control: c, name: `v-${c}`, value: 'b', 'show-count': true, selected: true })}</div>`],
  ]), { min: 280 }),
};

/** Estados de datos: selected, disabled (sin resultados), sin cantidad e ícono. Hover y foco se ven con mouse y teclado. */
export const States = {
  render: () => grid([
    ['checkbox selected', option({ name: 's1', 'show-count': true, selected: true })],
    ['checkbox disabled', option({ name: 's2', 'show-count': true, disabled: true, count: '0' })],
    ['checkbox selected + disabled', option({ name: 's3', 'show-count': true, selected: true, disabled: true })],
    ['radio disabled', option({ control: 'radio', name: 's4', 'show-count': true, disabled: true, count: '0' })],
    ['none disabled', option({ control: 'none', name: 's5', 'show-count': true, disabled: true, count: '0' })],
    ['sin cantidad', option({ name: 's6', count: '' })],
    ['count cargado pero show-count apagado', option({ name: 's7' })],
  ], { min: 260 }),
};

/** Show icon: ícono `icon/md` en cada control; en None Selected pasa a `icon/brand`. */
export const WithIcon = {
  render: () => grid([
    ['checkbox', option({ label: 'Fichas técnicas', name: 'i1', 'show-count': true, 'show-icon': true, icon: 'file-text' })],
    ['radio', option({ control: 'radio', label: 'Manuales', name: 'i2', 'show-count': true, 'show-icon': true, icon: 'book-open' })],
    ['none', option({ control: 'none', label: 'Certificados', name: 'i3', 'show-count': true, 'show-icon': true, icon: 'shield-check' })],
    ['none selected', option({ control: 'none', label: 'Certificados', name: 'i4', 'show-count': true, 'show-icon': true, icon: 'shield-check', selected: true })],
  ], { min: 260 }),
};

/** Con `href` y control none: la fila es un link de navegación (subfamilias de 04 Productos); `selected` = página actual. */
export const AsLink = {
  // Andamiaje: opciones de navegación sueltas, sin la lista de la página.
  parameters: { a11y: { config: { rules: [{ id: 'aria-required-children', enabled: false }] } } },
  render: () => `<div style="width:280px" role="list">
    <chint-filter-option control="none" href="#disyuntores" show-count>Disyuntores <span slot="count">120</span></chint-filter-option>
    <chint-filter-option control="none" href="#guardamotores" show-count selected>Guardamotores <span slot="count">34</span></chint-filter-option>
    <chint-filter-option control="none" href="#contactores" show-count>Contactores <span slot="count">58</span></chint-filter-option>
  </div>`,
};

/** Texto largo, cantidad grande y etiqueta vacía. */
export const Content = {
  render: () => grid([
    ['etiqueta larga', `<div style="width:240px">${option({ label: 'Interruptor automático de caja moldeada con protección diferencial regulable', name: 'c1', 'show-count': true, count: '1234' })}</div>`],
    ['etiqueta larga · none', `<div style="width:240px">${option({ control: 'none', label: 'Interruptor automático de caja moldeada con protección diferencial regulable', name: 'c2', 'show-count': true, count: '1234' })}</div>`],
    ['cantidad grande', `<div style="width:240px">${option({ label: 'Sin límite', name: 'c3', 'show-count': true, count: '12345' })}</div>`],
    ['etiqueta vacía', `<div style="width:240px">${option({ label: '', name: 'c4', 'show-count': true })}</div>`],
  ], { min: 280 }),
};

/** El ancho del contenedor no es el de la pantalla. */
export const Constraints = {
  render: () => [160, 240, 320].map((w) => box(w, option({ label: 'Corriente nominal de 63 A, curva C', name: `w${w}`, 'show-count': true, count: '42' }))).join(''),
};

/** Grupo de radios: selección única por `name`. */
export const RadioGroup = {
  render: () => `<div role="radiogroup" aria-label="Curva" style="width:260px">
    <chint-filter-option control="radio" name="curva" value="B" show-count>Curva B <span slot="count">10</span></chint-filter-option>
    <chint-filter-option control="radio" name="curva" value="C" show-count selected>Curva C <span slot="count">30</span></chint-filter-option>
    <chint-filter-option control="radio" name="curva" value="D" show-count disabled>Curva D <span slot="count">0</span></chint-filter-option>
  </div>`,
};

/** Secuencia automática: espacio alterna el checkbox; en el grupo de radios las flechas mueven y marcan saltando la deshabilitada. */
export const Interaction = {
  render: () => `<form style="width:260px;display:grid;gap:16px">
    <div role="group" aria-label="Polos">
      <chint-filter-option name="polos" value="1" show-count>1 polo <span slot="count">12</span></chint-filter-option>
    </div>
    <div role="radiogroup" aria-label="Curva">
      <chint-filter-option control="radio" name="curva" value="B" show-count selected>Curva B <span slot="count">10</span></chint-filter-option>
      <chint-filter-option control="radio" name="curva" value="C" show-count disabled>Curva C <span slot="count">0</span></chint-filter-option>
      <chint-filter-option control="radio" name="curva" value="D" show-count>Curva D <span slot="count">5</span></chint-filter-option>
    </div>
  </form>`,
  play: async ({ canvasElement }) => {
    const [polo, b, , d] = canvasElement.querySelectorAll('chint-filter-option');
    const form = canvasElement.querySelector('form');
    focusInside(polo);
    press(' ');
    await waitFor(() => expect(polo.hasAttribute('selected')).toBe(true));
    await expect(new FormData(form).get('polos')).toBe('1');
    focusInside(b);
    press('ArrowDown');
    await waitFor(() => expect(d.hasAttribute('selected')).toBe(true));
    await expect(new FormData(form).get('curva')).toBe('D');
  },
};
