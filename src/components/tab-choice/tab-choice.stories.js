// Stories de <chint-tab-choice>. Va dentro de <chint-tab-list>. Plantilla: docs/storybook.md.
import { expect } from 'storybook/test';
import { attrs, box, press } from '../../../.storybook/helpers.js';
import '../tab-list/tab-list.js';
import './tab-choice.js';
import readme from './README.md?raw';

const choice = ({ label, ...props }) => `<chint-tab-choice slot="tabs" ${attrs(props)}>${label}</chint-tab-choice>`;
const list = (items) => `<chint-tab-list aria-label="Tipo de consulta">${items}</chint-tab-list>`;

export default {
  title: 'Navegación/tab-choice',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Consultas Técnicas', icon: 'wrench', glass: false, layout: 'horizontal', active: true, disabled: false },
  argTypes: {
    label: { control: 'text', description: 'Label (contenido)' },
    icon: { control: 'select', options: ['', 'wrench', 'briefcase', 'shield-check', 'file-text', 'mail'], description: 'Nombre de Lucide; sin ícono, solo el nombre' },
    glass: { control: 'boolean', description: 'Ícono de vidrio grande (src/base/icons-glass-sm.js)' },
    layout: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    active: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args) => list(choice(args)),
};

/** Una pestaña con todos los controles. */
export const Playground = {};

/** Layout × Selected. Hover y Focus son reales. */
export const Variants = {
  // La variante deshabilitada está exenta de contraste (WCAG 1.4.3, componentes inactivos).
  parameters: { a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } },
  render: () => ['horizontal', 'vertical'].map((layout) => `<p class="role-label" style="color:var(--chint-color-text-tertiary)">${layout}</p>` + list(
    choice({ label: 'Consultas Técnicas', icon: 'wrench', layout, active: true }) +
    choice({ label: 'Consultas Comerciales', icon: 'briefcase', layout }) +
    choice({ label: 'Garantía', icon: 'shield-check', layout, disabled: true }))).join('<div style="height:16px"></div>'),
};

/** glass: tarjeta con ícono de vidrio, en Horizontal y Vertical (09 Contacto). */
export const Glass = {
  render: () => ['horizontal', 'vertical'].map((layout) => list(
    choice({ label: 'Consultas Técnicas', icon: 'cog', glass: true, layout, active: true }) +
    choice({ label: 'Consultas Comerciales', icon: 'briefcase', glass: true, layout }) +
    choice({ label: '¡Trabajá con nosotros!', icon: 'users', glass: true, layout }))).join('<div style="height:16px"></div>'),
};

/** Sin ícono, nombre largo y sin texto. */
export const Content = {
  render: () => list(
    choice({ label: 'Solo texto', active: true }) +
    choice({ label: 'Consultas sobre garantía, devoluciones y servicio técnico', icon: 'wrench' }) +
    choice({ label: '', icon: 'mail' })),
};

/** Grilla de 2 × 2 en Vertical, como en Mobile (el reparto del ancho lo decide la página; acá, un contenedor de 340). */
export const Constraints = {
  render: () => box(340, list(
    ['wrench', 'briefcase', 'shield-check', 'file-text'].map((icon, i) =>
      choice({ label: ['Consultas Técnicas', 'Consultas Comerciales', 'Garantía', 'Trabajá con nosotros'][i], icon, layout: 'vertical', active: i === 0 })).join(''))),
};

/** Teclado: ArrowRight pasa la selección a la siguiente. */
export const Interaction = {
  render: () => list(choice({ label: 'Técnicas', icon: 'wrench', active: true }) + choice({ label: 'Comerciales', icon: 'briefcase' })),
  play: async ({ canvasElement }) => {
    const [a, b] = canvasElement.querySelectorAll('chint-tab-choice');
    a.focus();
    press('ArrowRight');
    await expect(b.hasAttribute('active')).toBe(true);
    await expect(a.hasAttribute('active')).toBe(false);
  },
};
