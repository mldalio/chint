// Stories de <chint-control-checkbox>. Plantilla: docs/storybook.md.
import { expect, userEvent, waitFor } from 'storybook/test';
import { attrs, grid, press } from '../../../.storybook/helpers.js';
import './control-checkbox.js';
import readme from './README.md?raw';

const cb = ({ label = 'Opción', ...props }) =>
  `<label style="display:inline-flex;align-items:center;gap:var(--chint-space-gap-sm)"><chint-control-checkbox ${attrs(props)}></chint-control-checkbox> ${label}</label>`;

export default {
  title: 'Controles y formularios/control-checkbox',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: '2 polos', checked: false, disabled: false, name: 'polos', value: '2' },
  argTypes: {
    label: { control: 'text', description: 'Texto del <label> que lo envuelve (no es parte del componente)' },
    checked: { control: 'boolean', description: 'También .checked' },
    disabled: { control: 'boolean', description: 'También desde un <fieldset disabled>' },
    name: { control: 'text', description: 'Nombre que envía en un <form>' },
    value: { control: 'text', description: 'Valor que envía (por defecto: on)' },
  },
  render: (args) => cb(args),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Checked × disabled. Hover, Pressed y Focus son reales: pasá el mouse, hacé clic o usá Tab. */
export const States = {
  // Falso positivo: axe no ve el rol que el host recibe por ElementInternals (auditoría 05 §4.1).
  parameters: { a11y: { config: { rules: [{ id: 'aria-prohibited-attr', enabled: false }] } } },
  render: () => grid([
    ['apagado', cb({})],
    ['tildado', cb({ checked: true })],
    ['disabled', cb({ disabled: true })],
    ['tildado + disabled', cb({ checked: true, disabled: true })],
    ['sin label (solo la casilla)', `<chint-control-checkbox aria-label="Seleccionar"></chint-control-checkbox>`],
    ['en <fieldset disabled>', `<fieldset disabled style="border:0;padding:0;margin:0">${cb({ checked: true })}</fieldset>`],
  ], { min: 200 }),
};

/** Label largo (el control no se achica) y label vacío. */
export const Content = {
  render: () => `<div style="inline-size:260px;display:grid;gap:12px">
    <label style="display:flex;align-items:flex-start;gap:var(--chint-space-gap-sm)"><chint-control-checkbox checked></chint-control-checkbox> Interruptores automáticos termomagnéticos para riel DIN de 3 polos y curva C</label>
    ${cb({ label: '' })}
  </div>`,
};

/** Clic y Espacio tildan; el valor llega al <form> y reset lo destilda. */
export const Interaction = {
  render: () => `<form>${cb({ name: 'polos', value: '2', label: '2 polos' })}</form>`,
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    const c = canvasElement.querySelector('chint-control-checkbox');
    const data = () => new FormData(form).get('polos');
    await userEvent.click(c);
    await waitFor(() => expect(c.hasAttribute('checked')).toBe(true));
    await expect(data()).toBe('2');
    c.focus();
    press(' ');
    await waitFor(() => expect(c.hasAttribute('checked')).toBe(false));
    await expect(data()).toBe(null);
  },
};
