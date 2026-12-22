// Stories de <chint-callout-info>. Plantilla: docs/storybook.md.
import { grid, box } from '../../../.storybook/helpers.js';
import './callout-info.js';
import readme from './README.md?raw';

const callout = ({ title, text }) => `<chint-callout-info>${title}${text ? `<span slot="text">${text}</span>` : ''}</chint-callout-info>`;

export default {
  title: 'Componentes — Blog/callout-info',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Importante', text: 'Nunca omitas el enclavamiento entre los contactores: si cierran a la vez se produce un cortocircuito.' },
  argTypes: {
    title: { control: 'text', description: 'Title (contenido, slot por defecto)' },
    text: { control: 'text', description: 'Slot text. Vacío: solo el título' },
  },
  render: (args) => box(560, callout(args)),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Texto largo, solo título, y ancho angosto. */
export const Content = {
  render: () => grid([
    ['texto largo', box(560, callout({ title: 'Antes de energizar', text: 'Verifica el apriete de todos los bornes, la correcta puesta a tierra del tablero y que el relé térmico esté ajustado a la corriente nominal del motor. '.repeat(3) }))],
    ['solo título', box(560, callout({ title: 'Consejo: usa terminales tipo punteras' }))],
    ['ancho angosto (280)', box(280, callout({ title: 'Importante', text: 'Nunca omitas el enclavamiento entre los contactores.' }))],
  ], { min: 580, gap: 24 }),
};
