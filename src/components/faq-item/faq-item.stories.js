// Stories de <chint-faq-item>. Plantilla: docs/storybook.md.
import { box } from '../../../.storybook/helpers.js';
import { expect, userEvent } from 'storybook/test';
import './faq-item.js';
import readme from './README.md?raw';

const item = ({ question, answer, open }) =>
  `<chint-faq-item ${open ? 'open' : ''}>${question}${answer ? `<p slot="answer" style="margin:0">${answer}</p>` : ''}</chint-faq-item>`;

export default {
  title: '5 · Contenido y datos/faq-item',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { question: '¿Hacen envíos a todo el país?', answer: 'Sí, a través de nuestra red de distribuidores oficiales.', open: false },
  argTypes: {
    question: { control: 'text', description: 'Question (contenido)' },
    answer: { control: 'text', description: 'Slot answer' },
    open: { control: 'boolean', description: 'State Closed · Open' },
  },
  render: (args) => `<div style="max-width:800px">${item(args)}</div>`,
};

export const Playground = {};

export const Closed = {};
export const Open = { args: { open: true } };

/** Lista de preguntas, cada una abre y cierra por su cuenta. */
export const InList = {
  render: () => `<div style="max-width:800px">
    ${item({ question: '¿Hacen envíos a todo el país?', answer: 'Sí, a través de nuestra red de distribuidores oficiales.', open: true })}
    ${item({ question: '¿Dónde descargo las fichas técnicas?', answer: 'En la sección Descargas, o desde la ficha de cada producto.' })}
    ${item({ question: '¿Tienen garantía los productos?', answer: 'Sí. Consultá las condiciones en la sección Garantía.' })}</div>`,
};

/** Texto largo, ancho angosto y sin respuesta. */
export const Edge = {
  render: () => `${box(800, item({ question: '¿Cuál es la diferencia entre un interruptor termomagnético, un disyuntor diferencial y un interruptor automático de caja moldeada?', open: true,
      answer: 'Un termomagnético protege contra sobrecargas y cortocircuitos. Un diferencial protege a las personas contra fugas a tierra. Un caja moldeada cubre corrientes mayores y admite ajustes de disparo. Para elegir, conviene consultar a un instalador matriculado.' }))}
    ${box(360, item({ question: '¿Hacen envíos a todo el país?', answer: 'Sí, a través de nuestra red de distribuidores oficiales.', open: true }))}
    ${box(800, item({ question: 'Pregunta sin respuesta', open: true }))}`,
};

export const Toggle = {
  render: () => `<div style="max-width:800px">${item({ question: '¿Hacen envíos a todo el país?', answer: 'Sí.' })}</div>`,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector('chint-faq-item');
    const btn = el.shadowRoot.querySelector('button');
    await userEvent.click(btn);
    await expect(el.hasAttribute('open')).toBe(true);
    await userEvent.click(btn);
    await expect(el.hasAttribute('open')).toBe(false);
  },
};
