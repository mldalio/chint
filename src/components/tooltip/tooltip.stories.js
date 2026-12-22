// Stories de <chint-tooltip>. Plantilla: docs/storybook.md.
import { attrs, grid, focusInside } from '../../../.storybook/helpers.js';
import './tooltip.js';
import readme from './README.md?raw';

const TEXT = 'Corriente máxima de cortocircuito que el interruptor puede cortar sin dañarse.';
const tip = ({ title, text, ...props }) => `
  <chint-tooltip ${attrs(props)}>${title ? `<span slot="title">${title}</span>` : ''}${text}</chint-tooltip>`;
// La burbuja flota (top layer): se deja aire alrededor.
const stage = (html) => `<div style="padding:120px 160px;min-height:120px">${html}</div>`;

export default {
  title: '8 · Overlays/tooltip',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { position: 'auto', title: 'Poder de corte (Icn)', text: TEXT },
  argTypes: {
    position: { control: 'inline-radio', options: ['auto', 'top', 'bottom'], description: 'Position. Auto: top con mouse, bottom con pantalla táctil' },
    title: { control: 'text', description: 'Slot title (nombra al botón si no hay aria-label)' },
    text: { control: 'text', description: 'Text (contenido)' },
    'aria-label': { control: 'text', description: 'Nombre del botón del ícono' },
  },
  render: (args) => stage(tip(args)),
};

/** Una instancia con todos los controles. Pasá el mouse o enfocá el ícono con el teclado. */
export const Playground = {};

/** Position: top · bottom. Pasá el mouse o enfocá cada ícono para abrirlos (la burbuja flota en el top layer). */
export const Positions = {
  render: () => stage(grid([
    ['top', tip({ position: 'top', title: 'Poder de corte (Icn)', text: TEXT })],
    ['bottom', tip({ position: 'bottom', title: 'Poder de corte (Icn)', text: TEXT })],
  ], { min: 200, gap: 160 })),
};

/** Sin título y con texto largo. */
export const Content = {
  render: () => stage(grid([
    ['sin título (aria-label)', tip({ 'aria-label': 'Más información', text: TEXT })],
    ['texto largo (máx. 280)', tip({ title: 'Tensión asignada de aislamiento (Ui)', text: TEXT + ' ' + TEXT + ' ' + TEXT })],
  ], { min: 200, gap: 160 })),
};

/** Abierto desde un botón: el tooltip se abre con `show()`. */
export const OpenFromButton = {
  render: () => {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'padding:120px 160px;display:flex;gap:24px;align-items:center';
    wrap.innerHTML = `<button type="button" style="font:inherit;padding:8px 16px">Abrir tooltip</button>${tip({ position: 'top', title: 'Poder de corte (Icn)', text: TEXT })}`;
    wrap.querySelector('button').addEventListener('click', () => {
      const t = wrap.querySelector('chint-tooltip');
      t.hasAttribute('open') ? t.hide() : t.show();
    });
    return wrap;
  },
};

/** Se abre solo al cargar (`play` con foco de teclado sobre el ícono). */
export const OpenWithKeyboard = {
  render: () => stage(tip({ position: 'top', title: 'Poder de corte (Icn)', text: TEXT })),
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector('chint-tooltip');
    await customElements.whenDefined('chint-tooltip');
    focusInside(t);
    t.show();
  },
};
