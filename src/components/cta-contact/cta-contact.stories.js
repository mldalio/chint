// Stories de <chint-cta-contact>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './cta-contact.js';
import '../button/button.js';
import readme from './README.md?raw';

const cta = ({ title, text, action = 'Contactar a un asesor', ...props }) => `<chint-cta-contact ${attrs(props)}>
  <h2 slot="title">${title}</h2>
  <p slot="text">${text}</p>
  <chint-button slot="action" href="#" show-right-icon>${action}</chint-button>
</chint-cta-contact>`;

export default {
  title: '3 · Acciones/cta-contact',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: '¿No encontraste lo que buscabas?', text: 'Probá con el código del producto o consultá con un asesor técnico.', layout: 'horizontal' },
  argTypes: {
    title: { control: 'text', description: 'Slot title (h2)' },
    text: { control: 'text', description: 'Slot text' },
    layout: { control: 'inline-radio', options: ['horizontal', 'vertical'], description: 'En Mobile (≤ 767) siempre vertical, por media query' },
  },
  render: (args) => cta(args),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Layout horizontal y vertical (el vertical se fuerza en cualquier ancho; en Mobile pasa solo). */
export const Variants = {
  render: () => grid(['horizontal', 'vertical'].map((layout) => [layout,
    box(720, cta({ title: '¿No encontraste lo que buscabas?', text: 'Probá con el código del producto o consultá con un asesor técnico.', layout }))]), { min: 740 }),
};

/** Textos largos y cortos, y ancho de columna angosto. */
export const Content = {
  render: () => grid([
    ['texto largo', box(720, cta({ title: '¿No encontraste el interruptor automático termomagnético que estabas buscando?', text: 'Probá con el código completo del producto, con la familia o la corriente nominal, o consultá con un asesor técnico de Chint Argentina que te ayude a elegir el equipo correcto para tu instalación.', action: 'Contactar a un asesor técnico de Chint' }))],
    ['texto corto', box(720, cta({ title: '¿Necesitás ayuda?', text: 'Escribinos.', action: 'Contacto' }))],
    ['columna de 360', box(360, cta({ title: '¿No encontraste lo que buscabas?', text: 'Probá con el código del producto o consultá con un asesor técnico.' }))],
    ['sin texto ni título', box(720, `<chint-cta-contact><chint-button slot="action" href="#">Contacto</chint-button></chint-cta-contact>`)],
  ], { min: 740 }),
};
