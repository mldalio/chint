// Stories de <chint-article-step>. Plantilla: docs/storybook.md.
import { box } from '../../../.storybook/helpers.js';
import './article-step.js';
import readme from './README.md?raw';

const step = ({ number, title, description }) => `
  <chint-article-step>
    <span slot="number">${number}</span>
    ${title}
    ${description ? `<span slot="description">${description}</span>` : ''}
  </chint-article-step>`;
const list = (html) => `<ol role="list" style="list-style:none;margin:0;padding:0;display:grid;gap:var(--chint-space-gap-xl)">${html}</ol>`;

export default {
  title: 'Componentes — Blog/article-step',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { number: '1', title: 'Monta los componentes en riel DIN', description: 'Fija los tres contactores NXC, el relé térmico y el temporizador F5-T2 sobre el riel, con la separación indicada.' },
  argTypes: {
    number: { control: 'text', description: 'Slot number (la página pone el número)' },
    title: { control: 'text', description: 'Title (contenido, slot por defecto)' },
    description: { control: 'text', description: 'Slot description. Vacío: no se muestra' },
  },
  render: (args) => box(560, list(step(args))),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Una lista de pasos como en un instructivo. */
export const Steps = {
  render: () => box(560, list([
    ['1', 'Monta los componentes en riel DIN', 'Fija los tres contactores NXC y el relé térmico sobre el riel.'],
    ['2', 'Cablea el circuito de potencia', 'Conecta L1, L2 y L3 a los bornes superiores del contactor principal.'],
    ['3', 'Conecta el circuito de mando', 'Respeta el enclavamiento entre los contactores.'],
  ].map(([number, title, description]) => step({ number, title, description })).join(''))),
};

/** Sin descripción, número de dos cifras y texto largo. */
export const Content = {
  render: () => box(420, list([
    step({ number: '4', title: 'Paso sin descripción' }),
    step({ number: '12', title: 'Paso con número de dos cifras', description: 'Descripción breve.' }),
    step({ number: '5', title: 'Verifica el ajuste del relé térmico a la corriente nominal del motor antes de energizar el tablero', description: 'Consulta la placa del motor y ajusta el dial del relé según la corriente nominal indicada. '.repeat(3) }),
  ].join(''))),
};
