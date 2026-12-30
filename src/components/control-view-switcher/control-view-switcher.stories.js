// Stories de <chint-control-view-switcher>. Plantilla: docs/storybook.md.
import { expect, userEvent } from 'storybook/test';
import { attrs, grid } from '../../../.storybook/helpers.js';
import './control-view-switcher.js';
import readme from './README.md?raw';

const sw = (props) => `<chint-control-view-switcher ${attrs(props)}></chint-control-view-switcher>`;

export default {
  title: 'Controles y formularios/control-view-switcher',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { 'active-view': 'list' },
  argTypes: { 'active-view': { control: 'inline-radio', options: ['list', 'grid'], description: 'Vista activa (por defecto list). También .activeView' }, size: { control: 'select', options: ['', 'md'], description: 'md: 48 en todos los anchos. Sin él, 56 desde 1024' } },
  render: (args) => sw(args),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Active view = list y grid. */
export const Variants = {
  render: () => grid([['list', sw({ 'active-view': 'list' })], ['grid', sw({ 'active-view': 'grid' })], ['size=md', sw({ 'active-view': 'grid', size: 'md' })]], { min: 140 }),
};

/** Sobre fondos de página, banda gris y caja de filtros. */
export const Backgrounds = {
  render: () => ['--chint-color-bg-page', '--chint-color-bg-subtle', '--chint-color-bg-soft'].map((v) => `
    <div style="background:var(${v});padding:16px;margin-bottom:8px">${sw({ 'active-view': 'grid' })}</div>`).join(''),
};

/** Elegir la otra vista cambia `active-view` y emite `change` con `detail.view`. */
export const Interaction = {
  render: () => sw({ 'active-view': 'list' }),
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector('chint-control-view-switcher');
    let view;
    s.addEventListener('change', (e) => { view = e.detail.view; });
    const buttons = s.shadowRoot.querySelectorAll('chint-button-icon');
    await userEvent.click(buttons[1]);
    await expect(view).toBe('grid');
    await expect(s.getAttribute('active-view') ?? s.activeView).toBe('grid');
  },
};
