// Stories de <chint-button-icon>. Plantilla: docs/storybook.md.
import { expect, userEvent } from 'storybook/test';
import { attrs, grid } from '../../../.storybook/helpers.js';
import './button-icon.js';
import readme from './README.md?raw';

const btn = (props) => `<chint-button-icon ${attrs(props)}></chint-button-icon>`;
const ICONS = ['search', 'menu', 'x', 'arrow-up-right', 'download'];

export default {
  title: '3 · Acciones/button-icon',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { type: 'primary', size: 'md', icon: 'search', 'aria-label': 'Buscar', open: false, disabled: false, href: '' },
  argTypes: {
    type: { control: 'inline-radio', options: ['primary', 'secondary', 'tertiary'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'], description: 'sm 32 · md 48 · lg 56 (por defecto sm)' },
    icon: { control: 'select', options: ICONS, description: 'Icon (swap): nombre de Lucide de src/base/icons.js' },
    'aria-label': { control: 'text', description: 'Obligatorio: el botón no tiene texto visible' },
    open: { control: 'boolean', description: 'El panel que controla está abierto (aspecto de Pressed)' },
    disabled: { control: 'boolean' },
    href: { control: 'text', description: 'Con href es un <a>; sin href, un <button>' },
  },
  render: (args) => btn(args),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Type × Size, como en el set de Figma. */
export const Variants = {
  render: () => grid(['primary', 'secondary', 'tertiary'].flatMap((type) =>
    ['sm', 'md', 'lg'].map((size) => [`${type} · ${size}`, btn({ type, size, icon: 'search', 'aria-label': 'Buscar' })])), { min: 120 }),
};

/** Disabled, open y link. Hover, Pressed y Focus son reales: pasá el mouse, hacé clic o usá Tab. */
export const States = {
  render: () => grid(['primary', 'secondary', 'tertiary'].flatMap((type) => [
    [`${type} · default`, btn({ type, size: 'md', icon: 'menu', 'aria-label': 'Menú' })],
    [`${type} · open`, btn({ type, size: 'md', icon: 'menu', 'aria-label': 'Menú', open: true })],
    [`${type} · disabled`, btn({ type, size: 'md', icon: 'menu', 'aria-label': 'Menú', disabled: true })],
    [`${type} · link (href)`, btn({ type, size: 'md', icon: 'arrow-up-right', 'aria-label': 'Abrir', href: '#' })],
  ]), { min: 140 }),
};

/** Distintos íconos (el nombre es el de Lucide). */
export const Icons = {
  render: () => grid(ICONS.map((icon) => [icon, btn({ type: 'secondary', size: 'md', icon, 'aria-label': icon })]), { min: 120 }),
};

/** El componente no abre nada: quien lo usa escucha el clic y alterna `open`. Acá se simula esa alternancia. */
export const Toggle = {
  render: () => `<chint-button-icon type="secondary" size="md" icon="menu" aria-label="Menú"></chint-button-icon>`,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector('chint-button-icon');
    b.addEventListener('click', () => b.toggleAttribute('open'));
    await userEvent.click(b);
    await expect(b.hasAttribute('open')).toBe(true);
    await userEvent.click(b);
    await expect(b.hasAttribute('open')).toBe(false);
  },
};
