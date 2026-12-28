// Stories de <chint-chip-filter>. Plantilla: docs/storybook.md.
import { expect, userEvent } from 'storybook/test';
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './chip-filter.js';
import readme from './README.md?raw';

const chip = ({ label, count, ...props }) =>
  `<chint-chip-filter ${attrs(props)}>${label}${props['show-count'] ? `<span slot="count">${count}</span>` : ''}</chint-chip-filter>`;

export default {
  title: 'Controles y formularios/chip-filter',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Termomagnéticas', count: '(12)', 'show-count': true, 'show-close': true, selected: false, disabled: false, size: 'md' },
  argTypes: {
    label: { control: 'text', description: 'Label (contenido)' },
    count: { control: 'text', description: 'Slot count, por ejemplo (12)' },
    'show-count': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    'show-close': { control: 'boolean', description: 'La cruz solo se ve en Selected. En Figma viene activado' },
    selected: { control: 'boolean', description: 'Alterna con cada clic (aria-pressed) y emite change' },
    disabled: { control: 'boolean' },
    size: { control: 'inline-radio', options: ['md', 'sm'], description: 'En Figma son idénticos' },
  },
  render: (args) => chip(args),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Size × con y sin cantidad. */
export const Variants = {
  render: () => grid(['md', 'sm'].flatMap((size) => [
    [`${size} · solo etiqueta`, chip({ label: 'Termomagnéticas', size })],
    [`${size} · con cantidad`, chip({ label: 'Termomagnéticas', size, 'show-count': true, count: '(12)' })],
  ]), { min: 200 }),
};

/** Default, selected (con y sin cruz) y disabled. Hover, Pressed y Focus son reales: pasá el mouse, hacé clic o usá Tab. */
export const States = {
  render: () => grid([
    ['default', chip({ label: 'Termomagnéticas', 'show-count': true, count: '(12)' })],
    ['selected', chip({ label: 'Termomagnéticas', 'show-count': true, count: '(12)', selected: true })],
    ['selected · con cruz', chip({ label: 'Termomagnéticas', 'show-count': true, count: '(12)', selected: true, 'show-close': true })],
    ['selected · solo etiqueta', chip({ label: 'Termomagnéticas', selected: true, 'show-close': true })],
    ['disabled', chip({ label: 'Termomagnéticas', 'show-count': true, count: '(12)', disabled: true })],
    ['selected + disabled', chip({ label: 'Termomagnéticas', selected: true, disabled: true, 'show-close': true })],
  ], { min: 220 }),
};

/** Etiqueta larga y vacía, y columna angosta. */
export const Content = {
  // Andamiaje: incluye un caso sin texto a propósito (sin nombre accesible).
  parameters: { a11y: { config: { rules: [{ id: 'button-name', enabled: false }, { id: 'target-size', enabled: false }] } } },
  render: () => grid([
    ['corta', chip({ label: '2P' })],
    ['larga', chip({ label: 'Interruptores automáticos termomagnéticos para riel DIN', 'show-count': true, count: '(1234)', 'show-close': true, selected: true })],
    ['vacía', chip({ label: '' })],
    ['columna de 160', box(160, chip({ label: 'Interruptores automáticos termomagnéticos', 'show-count': true, count: '(12)' }))],
  ], { min: 240 }),
};

/** Un clic alterna `selected` y emite `change`. */
export const Interaction = {
  render: () => chip({ label: 'Termomagnéticas', 'show-count': true, count: '(12)', 'show-close': true }),
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector('chint-chip-filter');
    let changes = 0;
    c.addEventListener('change', () => changes++);
    // Clic en el botón interno: el host no recibe el clic en el centro de su caja.
    const b = c.shadowRoot.querySelector('button');
    await userEvent.click(b);
    await expect(c.hasAttribute('selected')).toBe(true);
    await userEvent.click(b);
    await expect(c.hasAttribute('selected')).toBe(false);
    await expect(changes).toBe(2);
  },
};
