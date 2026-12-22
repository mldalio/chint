// Stories de <chint-carousel-arrow>. Plantilla: docs/storybook.md.
import { attrs, grid } from '../../../.storybook/helpers.js';
import './carousel-arrow.js';
import readme from './README.md?raw';

export default {
  title: '7 · Media/carousel-arrow',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { direction: 'previous', disabled: false },
  argTypes: {
    direction: { control: 'inline-radio', options: ['previous', 'next'], description: 'Direction' },
    disabled: { control: 'boolean', description: 'Como en button (Figma no define su aspecto)' },
    'aria-label': { control: 'text', description: 'Por defecto «Anterior» / «Siguiente»' },
  },
  render: (args) => `<chint-carousel-arrow ${attrs(args)}></chint-carousel-arrow>`,
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Direction: previous · next. */
export const Directions = {
  render: () => grid([
    ['previous', '<chint-carousel-arrow direction="previous"></chint-carousel-arrow>'],
    ['next', '<chint-carousel-arrow direction="next"></chint-carousel-arrow>'],
  ], { min: 100 }),
};

/** Disabled y aria-label propio. */
export const States = {
  render: () => grid([
    ['disabled previous', '<chint-carousel-arrow direction="previous" disabled></chint-carousel-arrow>'],
    ['disabled next', '<chint-carousel-arrow direction="next" disabled></chint-carousel-arrow>'],
    ['aria-label propio', '<chint-carousel-arrow direction="next" aria-label="Siguiente producto"></chint-carousel-arrow>'],
  ], { min: 140 }),
};
