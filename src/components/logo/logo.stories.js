// Stories de <chint-logo>. Plantilla: docs/storybook.md.
import { attrs, grid, onDark } from '../../../.storybook/helpers.js';
import './logo.js';
import readme from './README.md?raw';

const logo = (props) => `<chint-logo ${attrs(props)}></chint-logo>`;

export default {
  title: '2 · Navegación/logo',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { size: 'lg', tone: 'default' },
  argTypes: {
    size: { control: 'inline-radio', options: ['lg', 'md'] },
    tone: { control: 'inline-radio', options: ['default', 'on-dark'], description: 'On dark solo sobre color/bg/inverse' },
  },
  render: (args) => (args.tone === 'on-dark' ? onDark(logo(args)) : logo(args)),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Size × Tone, como en el set de Figma. */
export const Variants = {
  render: () => grid([
    ['lg · default', logo({ size: 'lg' })],
    ['md · default', logo({ size: 'md' })],
  ]) + '<div style="height:24px"></div>' + onDark(grid([
    ['<span style="color:#fff">lg · on-dark</span>', logo({ size: 'lg', tone: 'on-dark' })],
    ['<span style="color:#fff">md · on-dark</span>', logo({ size: 'md', tone: 'on-dark' })],
  ])),
};

/** Es una imagen (`role="img"`, `aria-label="CHINT"`), no un link: el link lo pone quien lo contiene. */
export const InsideLink = {
  render: () => `<a href="#" aria-label="CHINT, inicio" style="display:inline-block">${logo({})}</a>`,
};
