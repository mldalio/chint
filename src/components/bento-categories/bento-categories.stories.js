// Stories de <chint-bento-categories>. Plantilla: docs/storybook.md.
import { attrs } from '../../../.storybook/helpers.js';
import './bento-categories.js';
import readme from './README.md?raw';

export default {
  title: 'Cards y bloques/bento-categories',
  tags: ['autodocs'],
  parameters: { layout: 'padded', docs: { description: { component: readme } } },
  args: { featured: '' },
  argTypes: {
    featured: { control: 'text', description: 'Slugs de categorías en orden. Vacío: el orden por defecto' },
  },
  render: (args) => `<chint-bento-categories ${attrs(args)}></chint-bento-categories>`,
};

export const Playground = {};
