// Stories de <chint-cta-advisor>. Plantilla: docs/storybook.md.
import { grid, box } from '../../../.storybook/helpers.js';
import './cta-advisor.js';
import '../button/button.js';
import readme from './README.md?raw';

const cta = ({ title, text, action }) => `
  <chint-cta-advisor>
    <h2 slot="title">${title}</h2>
    ${text ? `<p slot="text">${text}</p>` : ''}
    ${action ? `<chint-button slot="action" tone="on-dark" href="#" show-right-icon>${action}</chint-button>` : ''}
  </chint-cta-advisor>`;

export default {
  title: 'Componentes — Blog/cta-advisor',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: '¿Necesitas asesoría técnica?', text: 'Nuestro equipo te ayuda a seleccionar los componentes CHINT adecuados para tu tablero.', action: 'Contactar a un asesor' },
  argTypes: {
    title: { control: 'text', description: 'Slot title (encabezado de la página)' },
    text: { control: 'text', description: 'Slot text' },
    action: { control: 'text', description: 'Texto del <chint-button tone="on-dark"> del slot action. Vacío: sin botón' },
  },
  render: (args) => box(320, cta(args)),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Texto largo, sin texto, sin botón y ancho angosto. */
export const Content = {
  render: (args) => grid([
    ['texto largo', box(320, cta({ ...args, title: '¿Necesitas asesoría técnica para dimensionar tu tablero de comando de motores?', text: args.text + ' ' + args.text }))],
    ['sin texto', box(320, cta({ ...args, text: '' }))],
    ['sin botón', box(320, cta({ ...args, action: '' }))],
    ['ancho amplio (520)', box(520, cta(args))],
  ], { min: 340, gap: 24 }),
};
