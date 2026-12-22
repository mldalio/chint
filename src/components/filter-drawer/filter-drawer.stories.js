// Stories de <chint-filter-drawer>. Plantilla: docs/storybook.md.
// Es un <dialog> modal (top layer): cerrado no se ve nada, así que las stories lo abren con un botón o con `play`.
// Bottom sheet en Mobile (≤ 767) y panel lateral desde 768: probar con los viewports de la barra de Storybook.
import { expect, waitFor } from 'storybook/test';
import { attrs } from '../../../.storybook/helpers.js';
import './filter-drawer.js';
import '../filter-group/filter-group.js';
import '../filter-option/filter-option.js';
import '../button/button.js';
import readme from './README.md?raw';

const opts = (name, items, selected = []) => items.map(([v, l, n]) =>
  `<chint-filter-option slot="options" name="${name}" value="${v}" show-count ${selected.includes(v) ? 'selected' : ''}>${l} <span slot="count">${n}</span></chint-filter-option>`).join('');

const GROUPS = [
  ['Formato', 'formato', [['pdf', 'PDF', 36], ['dwg', 'DWG', 12], ['zip', 'ZIP', 4]]],
  ['Idioma', 'idioma', [['es', 'Español', 40], ['en', 'Inglés', 18]]],
  ['Tipo de documento', 'tipo', [['ficha', 'Ficha técnica', 30], ['manual', 'Manual', 15], ['cert', 'Certificado', 7]]],
];

const groups = (n = 3, selected = {}) => GROUPS.slice(0, n).map(([t, name, items], i) =>
  `<chint-filter-group slot="groups" type="box" ${i === 0 ? 'open' : ''}><span slot="title">${t}</span>${opts(name, items, selected[name] ?? [])}</chint-filter-group>`).join('');

const drawer = ({ id = 'filtros', title = 'Filtros', clear = 'Borrar filtros', apply = 'Ver 36 resultados', body = groups(), ...props } = {}) =>
  `<chint-filter-drawer id="${id}" ${attrs(props)}>
    <span slot="title">${title}</span>${body}
    <span slot="clear-label">${clear}</span><span slot="apply-label">${apply}</span>
  </chint-filter-drawer>`;

/** Botón que abre el drawer con show(), como lo hace la barra de resultados. */
const withTrigger = (html, id = 'filtros') => `
  <chint-button type="secondary" size="md" id="abrir-${id}">Filtros</chint-button>
  ${html}
  <script>document.getElementById('abrir-${id}').addEventListener('click', () => document.getElementById('${id}').show());</script>`;

// Los <script> insertados por innerHTML no corren: se engancha el clic por JS con un decorador.
const opener = (Story, { args }) => {
  const root = document.createElement('div');
  root.innerHTML = Story();
  const btn = root.querySelector('[id^="abrir-"]');
  const dlg = root.querySelector('chint-filter-drawer');
  btn?.addEventListener('click', () => dlg.show());
  root.querySelector('script')?.remove();
  return root;
};

export default {
  title: '4 · Controles y formularios/filter-drawer',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  decorators: [opener],
  args: { title: 'Filtros', 'clear-label': 'Borrar filtros', 'apply-label': 'Ver 36 resultados', 'show-footer': true },
  argTypes: {
    title: { control: 'text', description: 'Slot title (nombre accesible del diálogo)' },
    'clear-label': { control: 'text', description: 'Slot clear-label (button Tertiary md)' },
    'apply-label': { control: 'text', description: 'Slot apply-label (button Primary md). La página actualiza la cantidad' },
    'show-footer': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado. Sin pie, el drawer es de navegación' },
    open: { control: 'boolean', description: 'Abierto = `showModal()`. También `show()` y `close()`' },
  },
  render: ({ title, 'clear-label': clear, 'apply-label': apply, ...props }) => withTrigger(drawer({ title, clear, apply, ...props })),
};

/** Botón «Filtros» que abre el drawer. Esc, clic en el fondo o el botón Cerrar lo cierran. */
export const Playground = {};

/** Con grupos elegidos y el botón «Ver N resultados» con otra cantidad. */
export const WithSelection = {
  args: { 'apply-label': 'Ver 12 resultados' },
  render: ({ 'apply-label': apply, ...props }) => withTrigger(drawer({ apply, 'show-footer': true, body: groups(3, { formato: ['pdf'], idioma: ['es'] }) })),
};

/** Sin pie (`show-footer` apagado): drawer de navegación, bottom sheet de subfamilias con filter/option None con `href`. */
export const Navigation = {
  render: () => withTrigger(drawer({
    title: 'Subfamilias',
    body: `<chint-filter-group slot="groups" type="box" open><span slot="title">Subfamilia</span>
      <chint-filter-option slot="options" control="none" href="#disyuntores" show-count>Disyuntores <span slot="count">120</span></chint-filter-option>
      <chint-filter-option slot="options" control="none" href="#guardamotores" show-count selected>Guardamotores <span slot="count">34</span></chint-filter-option>
    </chint-filter-group>`,
  })),
};

/** Contenido largo: el cuerpo se desplaza y el encabezado y el pie quedan fijos (alto máximo 88 % en Mobile). */
export const LongContent = {
  render: () => {
    const many = Array.from({ length: 8 }, (_, i) =>
      `<chint-filter-group slot="groups" type="box" open><span slot="title">Atributo técnico ${i + 1}</span>${opts(`l${i}`, [['a', 'Opción A', 10], ['b', 'Opción B', 4], ['c', 'Opción con un texto bastante largo para probar el corte', 2]])}</chint-filter-group>`).join('');
    return withTrigger(drawer({ title: 'Filtros avanzados del catálogo de productos', 'show-footer': true, body: many }));
  },
};

/** Sin grupos. */
export const Empty = {
  render: () => withTrigger(drawer({ 'show-footer': true, body: '' })),
};

/** Secuencia automática: se abre con show(), «Borrar filtros» destilda y emite `chint:clear`, «Ver resultados» emite `chint:apply` y cierra. Queda cerrado al final. */
export const Interaction = {
  args: { 'show-footer': true },
  render: () => withTrigger(drawer({ 'show-footer': true, body: groups(2, { formato: ['pdf', 'dwg'] }) })),
  play: async ({ canvasElement }) => {
    const dlg = canvasElement.querySelector('chint-filter-drawer');
    const events = [];
    for (const t of ['chint:clear', 'chint:apply', 'toggle']) dlg.addEventListener(t, (e) => events.push(t + (e.detail ? `:${e.detail.open}` : '')));
    dlg.show();
    await waitFor(() => expect(dlg.shadowRoot.querySelector('dialog').open).toBe(true));
    const selected = () => [...dlg.querySelectorAll('chint-filter-option')].filter((o) => o.hasAttribute('selected')).length;
    await expect(selected()).toBe(2);
    dlg.shadowRoot.querySelector('.clear').click();
    await waitFor(() => expect(selected()).toBe(0));
    dlg.shadowRoot.querySelector('.apply').click();
    await waitFor(() => expect(dlg.shadowRoot.querySelector('dialog').open).toBe(false));
    await expect(events).toContain('chint:clear');
    await expect(events).toContain('chint:apply');
  },
};

/** El drawer abierto al cargar la story, para revisarlo (y en Mobile / Tablet con los viewports). */
export const Open = {
  render: () => drawer({ 'show-footer': true }),
  play: async ({ canvasElement }) => {
    canvasElement.querySelector('chint-filter-drawer').show();
  },
};
