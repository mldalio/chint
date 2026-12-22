// Stories de <chint-card-blog-article>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './card-blog-article.js';
import readme from './README.md?raw';
import img from '../../../demo/assets/blog/tablero-cableado.jpg';

const card = ({ image, category, typeLabel, title, meta, productsLabel, products, ...props }) => `
  <chint-card-blog-article ${attrs(props)}>
    ${image ? `<img slot="image" src="${image}" alt="">` : ''}
    ${category ? `<span slot="category">${category}</span>` : ''}
    ${typeLabel ? `<span slot="type-label">${typeLabel}</span>` : ''}
    <h3 slot="title">${title}</h3>
    ${meta ? `<span slot="meta">${meta}</span>` : ''}
    ${productsLabel ? `<span slot="products-label">${productsLabel}</span>` : ''}
    ${(products || []).map((p) => `<a slot="products" href="#">${p}</a>`).join('')}
  </chint-card-blog-article>`;

const PRODUCTS = ['Interruptor NXM-125S', 'Manija rotativa ERH-M1', 'Contactos auxiliares AX'];

export default {
  title: '6 · Cards y bloques/card-blog-article',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { type: 'video', size: 'default', 'show-products': true, href: '#', image: img, category: 'Comando motor', typeLabel: 'Video',
    title: 'Cómo montar un relé térmico NXR-25 debajo del contactor NXC-25', meta: 'Mayo 13, 2026 · 6:12 min',
    productsLabel: 'Productos relacionados (3)', products: PRODUCTS },
  argTypes: {
    type: { control: 'inline-radio', options: ['video', 'article'], description: 'Type: video agrega el play sobre la imagen' },
    size: { control: 'inline-radio', options: ['default', 'featured'], description: 'Size' },
    'show-products': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    href: { control: 'text', description: 'Publicación (link del título, cubre la card)' },
    image: { control: 'text', description: 'Slot image (URL)' },
    category: { control: 'text', description: 'Slot category' },
    typeLabel: { control: 'text', description: 'Slot type-label' },
    title: { control: 'text', description: 'Slot title (h3)' },
    meta: { control: 'text', description: 'Slot meta. Vacío: no se muestra' },
    productsLabel: { control: 'text', description: 'Slot products-label' },
    products: { control: 'object', description: 'Slot products: hasta 3 links' },
  },
  render: (args) => box(args.size === 'featured' ? 640 : 360, card(args)),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Type × Size, como en el set de Figma. */
export const Variants = {
  render: (args) => grid(['default', 'featured'].flatMap((size) => ['video', 'article'].map((type) =>
    [`${size} · ${type}`, box(size === 'featured' ? 640 : 360, card({ ...args, size, type, typeLabel: type === 'video' ? 'Video' : 'Artículo' }))])), { min: 380, gap: 32 }),
};

/** Título largo, sin imagen, sin meta, sin productos y con uno solo. */
export const Content = {
  render: (args) => grid([
    ['título largo', box(360, card({ ...args, title: 'Guía completa para el arranque estrella-triángulo de motores trifásicos con contactores NXC y relé térmico NXR', meta: 'Mayo 13, 2026 · 6:12 min' }))],
    ['sin imagen', box(360, card({ ...args, image: '' }))],
    ['sin meta', box(360, card({ ...args, meta: '' }))],
    ['sin productos (show-products apagado)', box(360, card({ ...args, 'show-products': false }))],
    ['un producto', box(360, card({ ...args, products: PRODUCTS.slice(0, 1), productsLabel: 'Productos relacionados (1)' }))],
    ['featured sin imagen', box(640, card({ ...args, size: 'featured', image: '' }))],
  ], { min: 380, gap: 32 }),
};

/** En una fila las cards toman el mismo alto y los productos quedan al pie. */
export const Row = {
  render: (args) => `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">
    ${card({ ...args, type: 'article', typeLabel: 'Artículo', products: PRODUCTS.slice(0, 1) })}
    ${card({ ...args, title: 'Guía completa para el arranque estrella-triángulo de motores trifásicos con contactores NXC y relé térmico NXR' })}
    ${card({ ...args, 'show-products': false })}
  </div>`,
};
