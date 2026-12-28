// Stories de <chint-tab-list>. Plantilla: docs/storybook.md.
import { expect, fn } from 'storybook/test';
import { box, press } from '../../../.storybook/helpers.js';
import './tab-list.js';
import '../tab/tab.js';
import '../tab-choice/tab-choice.js';
import readme from './README.md?raw';

const PANELS = ['Especificaciones', 'Accesorios', 'Compatibilidad', 'Documentos'];
const tabs = ({ size = 'md', active = 0, disabled = -1 } = {}) => PANELS.map((l, i) =>
  `<chint-tab slot="tabs" size="${size}"${i === active ? ' active' : ''}${i === disabled ? ' disabled' : ''}>${l}</chint-tab>`).join('');

export default {
  title: 'Navegación/tab-list',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { size: 'md', 'aria-label': 'Ficha' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'], description: 'Size de los <chint-tab> hijos' },
    'aria-label': { control: 'text', description: 'Nombre del grupo' },
  },
  render: (args) => `<chint-tab-list aria-label="${args['aria-label']}">${tabs({ size: args.size })}</chint-tab-list>`,
};

/** Una lista con todos los controles. Flechas, Inicio y Fin mueven y activan. */
export const Playground = {};

/** La lista con cada Size de tab. */
export const Sizes = {
  render: () => ['sm', 'md', 'lg'].map((size) => `<p class="role-label" style="color:var(--chint-color-text-tertiary)">${size}</p>
    <chint-tab-list aria-label="Size ${size}">${tabs({ size })}</chint-tab-list>`).join(''),
};

/** Segunda pestaña activa y una deshabilitada (la lista la salta con el teclado). */
export const States = {
  render: () => `<chint-tab-list aria-label="Ficha">${tabs({ active: 1, disabled: 2 })}</chint-tab-list>`,
};

/** Con tab/choice no lleva línea inferior y separa las pestañas con `space/gap/sm-md`. */
export const WithTabChoice = {
  render: () => `<chint-tab-list aria-label="Tipo de consulta">
    <chint-tab-choice slot="tabs" icon="wrench" active>Consultas Técnicas</chint-tab-choice>
    <chint-tab-choice slot="tabs" icon="briefcase">Consultas Comerciales</chint-tab-choice>
    <chint-tab-choice slot="tabs" icon="shield-check">Garantía</chint-tab-choice>
  </chint-tab-list>`,
};

/** En 260 px las pestañas que no entran se desplazan en horizontal. Una sola pestaña también es válida. */
export const Constraints = {
  render: () => box(260, `<chint-tab-list aria-label="Angosta">${tabs()}</chint-tab-list>`)
    + `<chint-tab-list aria-label="Una sola"><chint-tab slot="tabs" size="md" active>Única</chint-tab></chint-tab-list>`,
};

/** Teclado: ArrowRight activa la siguiente, End la última, Home la primera, y se emite `change`. */
export const Interaction = {
  render: () => `<chint-tab-list aria-label="Ficha">${tabs({ disabled: 1 })}</chint-tab-list>`,
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('chint-tab-list');
    const all = [...list.querySelectorAll('chint-tab')];
    const onChange = fn();
    list.addEventListener('change', onChange);
    all[0].focus();
    press('ArrowRight');
    await expect(all[2].hasAttribute('active')).toBe(true); // salta la deshabilitada
    await expect(onChange).toHaveBeenCalled();
    press('End');
    await expect(all[3].hasAttribute('active')).toBe(true);
    press('Home');
    await expect(all[0].hasAttribute('active')).toBe(true);
  },
};
