// Stories de <chint-control-radio>. Plantilla: docs/storybook.md.
import { expect, userEvent, waitFor } from 'storybook/test';
import { attrs, grid } from '../../../.storybook/helpers.js';
import './control-radio.js';
import readme from './README.md?raw';

const radio = ({ label = 'Opción', ...props }) =>
  `<label style="display:inline-flex;align-items:center;gap:var(--chint-space-gap-sm)"><chint-control-radio ${attrs(props)}></chint-control-radio> ${label}</label>`;
const group = (name, checked, extra = {}) => `<div role="radiogroup" aria-label="Curva" style="display:grid;gap:8px">
  ${['B', 'C', 'D'].map((v) => radio({ name, value: v, label: `Curva ${v}`, checked: v === checked, ...extra })).join('')}</div>`;

export default {
  title: 'Controles y formularios/control-radio',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Curva C', checked: false, disabled: false, name: 'curva', value: 'C' },
  argTypes: {
    label: { control: 'text', description: 'Texto del <label> que lo envuelve (no es parte del componente)' },
    checked: { control: 'boolean', description: 'Marcar uno desmarca los otros del mismo name' },
    disabled: { control: 'boolean' },
    name: { control: 'text', description: 'Agrupa y define lo que se envía' },
    value: { control: 'text' },
  },
  render: (args) => radio(args),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Checked × disabled. Hover, Pressed y Focus son reales: pasá el mouse, hacé clic o usá Tab. */
export const States = {
  // Falso positivo: axe no ve el rol que el host recibe por ElementInternals (auditoría 05 §4.1).
  parameters: { a11y: { config: { rules: [{ id: 'aria-prohibited-attr', enabled: false }] } } },
  render: () => grid([
    ['apagado', radio({ name: 'a', value: '1' })],
    ['marcado', radio({ name: 'b', value: '1', checked: true })],
    ['disabled', radio({ name: 'c', value: '1', disabled: true })],
    ['marcado + disabled', radio({ name: 'd', value: '1', checked: true, disabled: true })],
    ['sin label (solo el círculo)', `<chint-control-radio name="e" value="1" aria-label="Seleccionar"></chint-control-radio>`],
  ], { min: 200 }),
};

/** Grupo por `name`: el marcado, con una opción deshabilitada y con label largo. */
export const Group = {
  render: () => grid([
    ['grupo', group('g1', 'C')],
    ['grupo con una deshabilitada', `<div role="radiogroup" aria-label="Curva" style="display:grid;gap:8px">
      ${radio({ name: 'g2', value: 'B', label: 'Curva B' })}${radio({ name: 'g2', value: 'C', label: 'Curva C', checked: true })}${radio({ name: 'g2', value: 'D', label: 'Curva D', disabled: true })}</div>`],
    ['label largo (columna de 240)', `<div style="inline-size:240px"><label style="display:flex;align-items:flex-start;gap:var(--chint-space-gap-sm)"><chint-control-radio name="g3" value="1"></chint-control-radio> Interruptores automáticos termomagnéticos para riel DIN de 3 polos</label></div>`],
  ], { min: 260 }),
};

/** Elegir uno desmarca los otros del grupo y el valor llega al <form>. */
export const Interaction = {
  render: () => `<form>${group('curva', 'C')}</form>`,
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    const [b, c, d] = canvasElement.querySelectorAll('chint-control-radio');
    await expect(new FormData(form).get('curva')).toBe('C');
    await userEvent.click(d);
    await waitFor(() => expect(d.hasAttribute('checked')).toBe(true));
    await expect(c.hasAttribute('checked')).toBe(false);
    await expect(b.hasAttribute('checked')).toBe(false);
    await expect(new FormData(form).get('curva')).toBe('D');
  },
};
