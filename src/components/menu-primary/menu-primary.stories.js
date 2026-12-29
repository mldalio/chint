// Stories de <chint-menu-primary>. Plantilla: docs/storybook.md.
import { expect } from 'storybook/test';
import { attrs, grid, box, focusInside } from '../../../.storybook/helpers.js';
import './menu-primary.js';
import readme from './README.md?raw';

const item = ({ label, ...props }) => `<chint-menu-primary ${attrs(props)}>${label}</chint-menu-primary>`;

export default {
  title: 'Navegación/menu-primary',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Productos', device: 'desktop', submenu: true, open: false, current: false, href: '', disabled: undefined },
  argTypes: {
    label: { control: 'text', description: 'Label (contenido)' },
    device: { control: 'inline-radio', options: ['desktop', 'mobile'] },
    submenu: { control: 'boolean', description: 'En Figma viene encendido; en código arranca apagado' },
    open: { control: 'boolean', description: 'Submenú desplegado' },
    current: { control: 'boolean', description: 'Página actual (aria-current="page")' },
    href: { control: 'text', description: 'Con href es un <a>; sin href, un <button>' },
    disabled: { table: { disable: true } },
  },
  render: (args) => item(args),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Device × estado de datos. Hover, Pressed y Focus son reales: pasá el mouse, hacé clic o usá Tab. */
export const Variants = {
  render: () => ['desktop', 'mobile'].map((device) => grid([
    ['default', item({ label: 'Descargas', device, href: '#' })],
    ['submenu', item({ label: 'Productos', device, submenu: true })],
    ['submenu · open', item({ label: 'Productos', device, submenu: true, open: true })],
    ['current', item({ label: 'Descargas', device, href: '#', current: true })],
    ['current + submenu', item({ label: 'Productos', device, href: '#', submenu: true, current: true })],
  ], { min: 200 })).join('<div style="height:24px"></div>'),
};

/** Como lo usa el navbar: una fila de ítems en la barra. */
export const Row = {
  render: () => `<div style="display:flex;gap:var(--chint-space-gap-lg)">
    ${item({ label: 'Productos', submenu: true })}
    ${item({ label: 'Descargas', href: '#', current: true })}
    ${item({ label: 'Blog', href: '#' })}
    ${item({ label: 'Nosotros', href: '#' })}
    ${item({ label: 'Contacto', href: '#' })}
  </div>`,
};

/** Etiqueta larga y sin texto. */
export const Content = {
  // Andamiaje: incluye un caso sin texto a propósito (sin nombre accesible).
  parameters: { a11y: { config: { rules: [{ id: 'link-name', enabled: false }] } } },
  render: () => grid([
    ['etiqueta larga', item({ label: 'Soluciones de protección y control eléctrico', href: '#' })],
    ['sin texto (vacío)', item({ label: '', href: '#' })],
  ], { min: 240 }),
};

/** En un contenedor angosto. */
export const Constraints = {
  render: () => [120, 220].map((w) => box(w, item({ label: 'Soluciones de protección y control', href: '#', device: 'mobile' }))).join(''),
};

/** El foco de teclado llega al link interno y el ítem con submenú expone aria-expanded. */
export const Interaction = {
  render: () => `<div style="display:flex;gap:16px">${item({ label: 'Productos', submenu: true, open: true })}${item({ label: 'Blog', href: '#' })}</div>`,
  play: async ({ canvasElement }) => {
    const [withSub, link] = canvasElement.querySelectorAll('chint-menu-primary');
    const inner = focusInside(link);
    await expect(link.shadowRoot.activeElement).toBe(inner);
    await expect(withSub.shadowRoot.querySelector('[aria-expanded]').getAttribute('aria-expanded')).toBe('true');
  },
};
