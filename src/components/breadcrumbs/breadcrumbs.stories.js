// Stories de <chint-breadcrumbs>. Plantilla: docs/storybook.md.
import { box } from '../../../.storybook/helpers.js';
import './breadcrumbs.js';
import readme from './README.md?raw';

const LEVELS = [['Inicio', '/'], ['Productos', '/productos'], ['Comando motor', '/productos/comando-motor'], ['Contactores', '/productos/contactores'], ['NXC-25 220V 50/60Hz']];
const crumbs = (n, navLabel) => `<chint-breadcrumbs${navLabel ? ` nav-label="${navLabel}"` : ''}>${LEVELS.slice(0, n).map(([t, h], i, a) =>
  i === a.length - 1 ? `<span>${t}</span>` : `<a href="${h}">${t}</a>`).join('')}</chint-breadcrumbs>`;

export default {
  title: '2 · Navegación/breadcrumbs',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { levels: 3, 'nav-label': 'Migas de pan' },
  argTypes: {
    levels: { control: { type: 'range', min: 2, max: 5, step: 1 }, description: 'Levels de Figma: cantidad de hijos (no es atributo)' },
    'nav-label': { control: 'text' },
  },
  render: (args) => crumbs(args.levels, args['nav-label']),
};

/** Una miga con todos los controles. */
export const Playground = {};

/** Levels 2 a 5. */
export const Levels = {
  render: () => [2, 3, 4, 5].map((n) => `<div style="margin-bottom:16px">${crumbs(n)}</div>`).join(''),
};

/** Un nivel largo y un contenedor angosto: hace wrap en pantallas angostas. */
export const Constraints = {
  render: () => [360, 220].map((w) => box(w, `<chint-breadcrumbs>
    <a href="/">Inicio</a><a href="/productos">Productos</a><a href="/c">Dispositivos de protección contra sobretensiones</a>
    <span>Descargador de sobretensión DSN-40 275V 4P con señalización remota</span></chint-breadcrumbs>`)).join(''),
};

/** El último nivel puede ser un link (recibe aria-current igual), y el caso mínimo, un solo nivel. */
export const Content = {
  render: () => `<div style="display:grid;gap:16px">
    <chint-breadcrumbs><a href="/">Inicio</a><a href="/productos">Productos</a></chint-breadcrumbs>
    <chint-breadcrumbs><span>Inicio</span></chint-breadcrumbs>
    <chint-breadcrumbs></chint-breadcrumbs>
  </div>`,
};
