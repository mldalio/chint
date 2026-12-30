// Stories de <chint-card-blog-article>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './card-blog-article.js';
import readme from './README.md?raw';
import img from '../../../demo/assets/blog/portadas/arranque-estrella-triangulo.png';

const card = ({ image, category, typeLabel, title, meta, ...props }) => `
  <chint-card-blog-article ${attrs(props)}>
    ${image ? `<img slot="image" src="${image}" alt="">` : ''}
    ${category ? `<span slot="category">${category}</span>` : ''}
    ${typeLabel ? `<span slot="type-label">${typeLabel}</span>` : ''}
    <h3 slot="title">${title}</h3>
    ${meta ? `<span slot="meta">${meta}</span>` : ''}
  </chint-card-blog-article>`;

export default {
  title: 'Cards y bloques/card-blog-article',
  tags: ['autodocs'],
  // TODO (diseño): el tag de tipo usa color/text/muted (3,2:1), a propósito según DESIGN.md §4; decisión pendiente (auditoría SD-15).
  parameters: { docs: { description: { component: readme } }, a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } },
  args: { type: 'video', size: 'default', href: '#', image: img, category: 'Comando motor', typeLabel: 'Video',
    title: 'Cómo montar un relé térmico NXR-25 debajo del contactor NXC-25', meta: '13 de mayo de 2026 · 6:12 min' },
  argTypes: {
    type: { control: 'inline-radio', options: ['video', 'article'], description: 'Type: video agrega el play sobre la imagen' },
    size: { control: 'inline-radio', options: ['default', 'featured'], description: 'Size' },
    layout: { control: 'inline-radio', options: ['vertical', 'horizontal'], description: 'horizontal: fila de la vista Lista (08 Blog)' },
    href: { control: 'text', description: 'Publicación (link del título, cubre la card)' },
    image: { control: 'text', description: 'Slot image (URL)' },
    category: { control: 'text', description: 'Slot category' },
    typeLabel: { control: 'text', description: 'Slot type-label' },
    title: { control: 'text', description: 'Slot title (h3)' },
    meta: { control: 'text', description: 'Slot meta. Vacío: no se muestra' },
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

/** Título largo, sin imagen y sin meta. */
export const Content = {
  render: (args) => grid([
    ['título largo', box(360, card({ ...args, title: 'Guía completa para el arranque estrella-triángulo de motores trifásicos con contactores NXC y relé térmico NXR', meta: '13 de mayo de 2026 · 6:12 min' }))],
    ['sin imagen', box(360, card({ ...args, image: '' }))],
    ['sin meta', box(360, card({ ...args, meta: '' }))],
    ['featured sin imagen', box(640, card({ ...args, size: 'featured', image: '' }))],
  ], { min: 380, gap: 32 }),
};

/** En una fila las cards toman el mismo alto. */
export const Row = {
  render: (args) => `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">
    ${card({ ...args, type: 'article', typeLabel: 'Artículo' })}
    ${card({ ...args, title: 'Guía completa para el arranque estrella-triángulo de motores trifásicos con contactores NXC y relé térmico NXR' })}
    ${card({ ...args, })}
  </div>`,
};

/** Layout=horizontal: filas de la vista Lista de 08 Blog (Tablet y Mobile), con título largo y sin imagen. */
export const Horizontal = {
  args: { layout: 'horizontal' },
  render: (args) => box(350, [
    card(args),
    card({ ...args, type: 'article', typeLabel: 'Artículo', title: 'Guía completa para el arranque estrella-triángulo de motores trifásicos con contactores NXC y relé térmico NXR' }),
    card({ ...args, image: '' }),
  ].join('')),
};
