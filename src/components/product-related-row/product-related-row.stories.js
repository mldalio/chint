// Stories de <chint-product-related-row>. Plantilla: docs/storybook.md.
import { attrs, box } from '../../../.storybook/helpers.js';
import './product-related-row.js';
import '../tag-feature/tag-feature.js';
import '../button/button.js';
import readme from './README.md?raw';

const IMG = 'https://s3.coresagroup.com/CHINT/B2B/925735.png';
const row = ({ title, detail, image, pills = [], action, ...props }) => `
  <chint-product-related-row ${attrs(props)}>
    ${image ? `<img slot="image" src="${image}" alt="">` : ''}
    ${title}
    ${detail ? `<span slot="detail">${detail}</span>` : ''}
    ${pills.map((p) => `<chint-tag-feature slot="pills">${p}</chint-tag-feature>`).join('')}
    ${action ? `<span slot="action-label">${action}</span>` : ''}
  </chint-product-related-row>`;

export default {
  title: '5 · Contenido y datos/product-related-row',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { title: 'Telerruptor DIN 16 A 1P', detail: 'Bobina 230 VCA · NJMC1-16/1P AC230V', image: IMG, pills: ['Lateral', 'Frontal'],
    'show-button': true, 'show-arrow': false, href: '#' },
  argTypes: {
    title: { control: 'text', description: 'Title (contenido)' },
    detail: { control: 'text', description: 'Slot detail' },
    image: { control: 'text', description: 'Slot image (URL). Vacío: placeholder/image' },
    pills: { control: 'object', description: 'Slot pills: máximo 2 <chint-tag-feature>' },
    'show-button': { control: 'boolean', description: 'Botón «Ver» (apagado por defecto)' },
    'show-arrow': { control: 'boolean', description: 'Flecha en lugar del botón' },
    href: { control: 'text' },
  },
  render: (args) => `<div style="max-width:900px">${row(args)}</div>`,
};

export const Playground = {};

/** Acción: botón «Ver», flecha o ninguna. */
export const Actions = {
  render: () => `<div style="display:grid;gap:8px;max-width:900px">
    ${row({ title: 'Con botón', detail: 'NJMC1-16/1P', image: IMG, href: '#', 'show-button': true })}
    ${row({ title: 'Con flecha', detail: 'NJMC1-16/1P', image: IMG, href: '#', 'show-arrow': true })}
    ${row({ title: 'Sin acción', detail: 'NJMC1-16/1P', image: IMG })}</div>`,
};

/** Chips: ninguno, uno, dos. */
export const Pills = {
  render: () => `<div style="display:grid;gap:8px;max-width:900px">
    ${[[], ['Lateral'], ['Lateral', 'Frontal']].map((p) => row({ title: 'Contacto auxiliar', detail: 'AX-3X/02', image: IMG, pills: p, href: '#', 'show-button': true })).join('')}</div>`,
};

/** Con y sin foto. */
export const Image = {
  render: () => `<div style="display:grid;gap:8px;max-width:900px">
    ${row({ title: 'Con foto', detail: 'NJMC1-16/1P', image: IMG, href: '#', 'show-button': true })}
    ${row({ title: 'Sin foto (placeholder)', detail: 'NJMC1-16/1P', href: '#', 'show-button': true })}</div>`,
};

/** Texto largo, texto de acción propio y ancho angosto (en Mobile el botón pasa a flecha). */
export const Edge = {
  render: () => `${box(900, row({ title: 'Telerruptor modular DIN de 16 A, 1 polo, con bobina de 230 VCA y contacto auxiliar', detail: 'Bobina 230 VCA · NJMC1-16/1P AC230V · serie NJMC1 residencial', image: IMG, pills: ['Lateral', 'Frontal'], href: '#', 'show-button': true }))}
    ${box(360, row({ title: 'Telerruptor modular DIN de 16 A, 1 polo', detail: 'NJMC1-16/1P', image: IMG, pills: ['Lateral', 'Frontal'], href: '#', 'show-button': true, action: 'Ver ficha' }))}`,
};

/** Varias filas seguidas: la última de un grupo no lleva línea (atributo `last`, lo pone el grupo). */
export const InList = {
  render: () => `<div style="max-width:900px">${['A', 'B', 'C'].map((n, i) => row({ title: `Producto ${n}`, detail: `COD-${n}`, image: IMG, href: '#', 'show-button': true, ...(i === 2 ? { last: true } : {}) })).join('')}</div>`,
};
