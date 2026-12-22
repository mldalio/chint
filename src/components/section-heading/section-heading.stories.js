// Stories de <chint-section-heading>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './section-heading.js';
import readme from './README.md?raw';

const heading = ({ title, link, ...props }) => `
  <chint-section-heading ${attrs(props)}>
    <h2 slot="title">${title}</h2>
    ${link ? `<span slot="link">${link}</span>` : ''}
  </chint-section-heading>`;

export default {
  title: '5 · Contenido y datos/section-heading',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Productos destacados', link: '', 'show-link': true, href: '/productos', target: '', size: '' },
  argTypes: {
    title: { control: 'text', description: 'Slot title (h2 de la página)' },
    link: { control: 'text', description: 'Slot link. Vacío: «Ver todos»' },
    'show-link': { control: 'boolean', description: 'Apagado por defecto en código; se ve solo con href' },
    href: { control: 'text' },
    target: { control: 'inline-radio', options: ['', '_blank'], description: '_blank agrega rel="noopener"' },
    size: { control: 'inline-radio', options: ['', 'lg'], description: 'lg: título en heading-1 (01 Home). Provisorio (TODO Figma)' },
  },
  render: (args) => heading(args),
};

export const Playground = {};

/** Enlace: con, sin, con texto propio y en pestaña nueva. */
export const Link = {
  render: () => grid([
    ['show-link + href', heading({ title: 'Productos destacados', 'show-link': true, href: '/productos' })],
    ['sin show-link', heading({ title: 'Productos destacados', href: '/productos' })],
    ['show-link sin href (no se ve)', heading({ title: 'Productos destacados', 'show-link': true })],
    ['texto propio', heading({ title: 'Blog técnico', link: 'Ver todo el blog', 'show-link': true, href: '/blog' })],
    ['target _blank', heading({ title: 'Coresa Group', 'show-link': true, href: 'https://example.com', target: '_blank' })],
  ], { min: 460 }),
};

/** Tamaños: default y lg. */
export const Sizes = {
  render: () => grid([
    ['default', heading({ title: 'Productos destacados', 'show-link': true, href: '#' })],
    ['lg', heading({ title: 'Nuestras líneas destacadas', 'show-link': true, href: '#', size: 'lg' })],
  ], { min: 600 }),
};

/** Título largo y ancho angosto (en Mobile, 390, el enlace baja debajo del título). */
export const Edge = {
  render: () => `${box(900, heading({ title: 'Interruptores automáticos, contactores y relés para tableros de distribución industrial', 'show-link': true, href: '#' }))}
    ${box(360, heading({ title: 'Productos destacados de la semana', 'show-link': true, href: '#' }))}`,
};
