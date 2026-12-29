// Stories de <chint-menu-family>. Plantilla: docs/storybook.md.
import { expect } from 'storybook/test';
import { attrs, grid, box, focusInside } from '../../../.storybook/helpers.js';
import './menu-family.js';
import readme from './README.md?raw';

const item = ({ label, ...props }) => `<chint-menu-family ${attrs(props)}>${label}</chint-menu-family>`;
const FAMILIES = ['Riel DIN', 'Comando y señalización', 'Automatización', 'Energía solar'];

export default {
  title: 'Navegación/menu-family',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Riel DIN', device: 'desktop', selected: false, href: '#' },
  argTypes: {
    label: { control: 'text', description: 'Label (contenido): nombre de la familia' },
    device: { control: 'inline-radio', options: ['desktop', 'mobile'] },
    selected: { control: 'boolean', description: 'Familia cuyas subfamilias se muestran (aria-current)' },
    href: { control: 'text', description: 'Con href es un <a>; sin href, un <button>' },
  },
  render: (args) => `<div style="width:280px">${item(args)}</div>`,
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Device × Selected. Hover y Pressed (Mobile) son reales. */
export const Variants = {
  render: () => ['desktop', 'mobile'].map((device) => box(280, `<div style="display:grid;gap:8px">
    ${item({ label: 'Riel DIN', device, href: '#' })}
    ${item({ label: 'Comando y señalización', device, href: '#', selected: true })}
    ${item({ label: 'Botón sin href', device })}
  </div>`)).join(''),
};

/** Columna de familias como en el mega menú (Desktop) y como en el Nivel 1 del drawer (Mobile). */
export const Column = {
  render: () => ['desktop', 'mobile'].map((device) => box(280, `<div style="display:grid;gap:4px">
    ${FAMILIES.map((f, i) => item({ label: f, device, href: '#', selected: device === 'desktop' && i === 1 })).join('')}
  </div>`)).join(''),
};

/** Nombre largo y sin texto, en una columna de 280. */
export const Content = {
  // Andamiaje: incluye un caso sin texto a propósito (sin nombre accesible).
  parameters: { a11y: { config: { rules: [{ id: 'link-name', enabled: false }] } } },
  render: () => ['desktop', 'mobile'].map((device) => box(280, `<div style="display:grid;gap:8px">
    ${item({ label: 'Dispositivos de protección contra sobretensiones y descargas atmosféricas', device, href: '#' })}
    ${item({ label: '', device, href: '#' })}
  </div>`)).join(''),
};

/** Foco de teclado en el link interno. */
export const Interaction = {
  render: () => `<div style="width:280px">${item({ label: 'Riel DIN', href: '#' })}</div>`,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('chint-menu-family');
    const inner = focusInside(host);
    await expect(host.shadowRoot.activeElement).toBe(inner);
  },
};
