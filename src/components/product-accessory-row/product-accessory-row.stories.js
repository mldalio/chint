// Stories de <chint-product-accessory-row>. Plantilla: docs/storybook.md. Se usa dentro de <chint-product-accessory-block>.
import { box } from '../../../.storybook/helpers.js';
import './product-accessory-row.js';
import readme from './README.md?raw';

const row = ({ code, desc, href, last }) =>
  `<chint-product-accessory-row ${href ? `href="${href}"` : ''} ${last ? 'last' : ''}><span slot="code">${code}</span>${desc}</chint-product-accessory-row>`;

export default {
  title: '5 · Contenido y datos/product-accessory-row',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { code: 'AX-3X/02', desc: 'Contacto auxiliar de montaje superior p/NXC series · 2NC', href: '#', last: false },
  argTypes: {
    code: { control: 'text', description: 'Slot code' },
    desc: { control: 'text', description: 'Contenido (descripción)' },
    href: { control: 'text' },
    last: { control: 'boolean', description: 'Lo pone el bloque: sin línea inferior' },
  },
  render: (args) => `<div style="max-width:900px">${row(args)}</div>`,
};

export const Playground = {};

/** Varias filas seguidas; la última sin línea. */
export const InList = {
  render: () => `<div style="max-width:900px">
    ${row({ code: 'AX-3X/02', desc: 'Contacto auxiliar de montaje superior · 2NC', href: '#' })}
    ${row({ code: 'AX-3X/11', desc: 'Contacto auxiliar de montaje superior · 1NA + 1NC', href: '#' })}
    ${row({ code: 'AX-3X/20', desc: 'Contacto auxiliar de montaje superior · 2NA', href: '#', last: true })}</div>`,
};

/** Descripción larga, ancho angosto (en Mobile el código va arriba) y sin href. */
export const Edge = {
  render: () => `${box(900, row({ code: 'AX-3X/11', desc: 'Contacto auxiliar de montaje superior para contactores de la serie NXC, 1NA + 1NC, bornes a tornillo', href: '#' }))}
    ${box(360, row({ code: 'AX-3X/11', desc: 'Contacto auxiliar de montaje superior para contactores de la serie NXC, 1NA + 1NC', href: '#' }))}
    ${box(900, row({ code: 'AX-3X/00', desc: 'Sin href' }))}`,
};
