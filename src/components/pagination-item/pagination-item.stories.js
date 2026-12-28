// Stories de <chint-pagination-item>. Plantilla: docs/storybook.md.
import { attrs, grid } from '../../../.storybook/helpers.js';
import './pagination-item.js';
import readme from './README.md?raw';

const item = ({ label = '', ...props }) => `<chint-pagination-item ${attrs(props)}>${label}</chint-pagination-item>`;

export default {
  title: 'Navegación/pagination-item',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { type: 'page', label: '2', current: false, 'show-label': false, disabled: false, href: '#' },
  argTypes: {
    type: { control: 'inline-radio', options: ['prev', 'next', 'page', 'ellipsis'] },
    label: { control: 'text', description: 'Número (Page); en Prev/Next reemplaza «Anterior» / «Siguiente»' },
    current: { control: 'boolean', description: 'Solo Page' },
    'show-label': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    disabled: { control: 'boolean', description: 'Prev/Next en la primera o última página' },
    href: { control: 'text', description: 'Con href es un <a>; sin href, un <button>' },
  },
  render: (args) => item(args),
};

/** Un ítem con todos los controles. */
export const Playground = {};

/** Type × con y sin etiqueta. */
export const Variants = {
  render: () => grid([
    ['page', item({ type: 'page', label: '3', href: '#' })],
    ['page · current', item({ type: 'page', label: '2', current: true })],
    ['ellipsis', item({ type: 'ellipsis' })],
    ['prev · solo flecha', item({ type: 'prev', href: '#' })],
    ['prev · con etiqueta', item({ type: 'prev', 'show-label': true, href: '#' })],
    ['next · solo flecha', item({ type: 'next', href: '#' })],
    ['next · con etiqueta', item({ type: 'next', 'show-label': true, href: '#' })],
  ], { min: 160 }),
};

/** Disabled en Prev y Next, y botón (sin href). Hover y Focus son reales. */
export const States = {
  render: () => grid([
    ['prev · disabled', item({ type: 'prev', 'show-label': true, disabled: true })],
    ['next · disabled', item({ type: 'next', 'show-label': true, disabled: true })],
    ['page como botón', item({ type: 'page', label: '5' })],
  ], { min: 180 }),
};

/** Números de más de un dígito y etiqueta propia en Prev/Next. */
export const Content = {
  // Andamiaje: incluye un caso sin texto a propósito (sin nombre accesible).
  parameters: { a11y: { config: { rules: [{ id: 'link-name', enabled: false }] } } },
  render: () => grid([
    ['número de 3 dígitos', item({ type: 'page', label: '128', href: '#' })],
    ['etiqueta propia', item({ type: 'next', 'show-label': true, label: 'Más resultados', href: '#' })],
    ['page sin número (vacío)', item({ type: 'page', href: '#' })],
  ], { min: 200 }),
};
