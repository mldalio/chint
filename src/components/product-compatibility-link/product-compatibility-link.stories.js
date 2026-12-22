// Stories de <chint-product-compatibility-link>. Plantilla: docs/storybook.md.
import { box } from '../../../.storybook/helpers.js';
import './product-compatibility-link.js';
import readme from './README.md?raw';

const IMG = 'https://s3.coresagroup.com/CHINT/B2B/925735.png';
const link = ({ title, detail, image, action, href }) => `
  <chint-product-compatibility-link ${href ? `href="${href}"` : ''}>
    ${image ? `<img slot="image" src="${image}" alt="">` : ''}
    ${title}
    ${detail ? `<span slot="detail">${detail}</span>` : ''}
    ${action ? `<span slot="action">${action}</span>` : ''}
  </chint-product-compatibility-link>`;

export default {
  title: '5 · Contenido y datos/product-compatibility-link',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Encaja en 2 contactores', detail: 'NXC-25 y NXC-32, del rango 25-38A.', image: IMG, action: '', href: '#compatibilidad' },
  argTypes: {
    title: { control: 'text', description: 'Title (contenido)' },
    detail: { control: 'text', description: 'Slot detail' },
    image: { control: 'text', description: 'Slot image (URL). Vacío: sin miniatura' },
    action: { control: 'text', description: 'Slot action. Vacío: «Ver ↓»' },
    href: { control: 'text' },
  },
  render: (args) => `<div style="max-width:700px">${link(args)}</div>`,
};

export const Playground = {};

/** Con y sin imagen; con y sin detalle; acción propia. */
export const Content = {
  render: () => `<div style="display:grid;gap:16px;max-width:700px">
    ${link({ title: 'Con imagen', detail: 'NXC-25 y NXC-32.', image: IMG, href: '#' })}
    ${link({ title: 'Sin imagen', detail: 'NXC-25 y NXC-32.', href: '#' })}
    ${link({ title: 'Sin detalle', image: IMG, href: '#' })}
    ${link({ title: 'Acción propia', detail: 'NXC-25.', image: IMG, action: 'Ver compatibles →', href: '#' })}</div>`,
};

export const Edge = {
  render: () => box(360, link({ title: 'Encaja en 12 contactores y relés térmicos de la serie NXC y NXR', detail: 'NXC-06, NXC-09, NXC-12, NXC-16, NXC-18, NXC-25, NXC-32, NXC-38, NXC-40, NXC-50, NXC-65 y NXC-80.', image: IMG, href: '#' })),
};
