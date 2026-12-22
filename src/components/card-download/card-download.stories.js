// Stories de <chint-card-download>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './card-download.js';
import '../button/button.js';
import readme from './README.md?raw';
import img from '../../../demo/assets/blog/tablero-cableado.jpg';

const card = ({ title, description, image, action, ...props }) => `
  <chint-card-download ${attrs(props)}>
    ${props.media !== 'icon' && image ? `<img slot="image" src="${image}" alt="">` : ''}
    <h3 slot="title">${title}</h3>
    ${description ? `<span slot="description">${description}</span>` : ''}
    ${action ? `<chint-button slot="action" href="#" show-right-icon right-icon="${props.media === 'icon' ? 'arrow-right' : 'download'}">${action}</chint-button>` : ''}
  </chint-card-download>`;

export default {
  title: '6 · Cards y bloques/card-download',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { media: 'image', icon: 'file-text', title: 'Catálogo general 2026', description: 'PDF · 12 MB', image: img, action: 'Descargar' },
  argTypes: {
    media: { control: 'inline-radio', options: ['image', 'icon'], description: 'Media' },
    icon: { control: 'select', options: ['file-text', 'layout-grid', 'mail'], description: 'Icon (nombre de Lucide, solo con media="icon")' },
    title: { control: 'text', description: 'Slot title (h3 de la página)' },
    description: { control: 'text', description: 'Slot description. Vacío: no se muestra' },
    image: { control: 'text', description: 'Slot image (URL, solo con media="image")' },
    action: { control: 'text', description: 'Texto del <chint-button> del slot action. Vacío: sin botón' },
  },
  render: (args) => box(360, card(args)),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** Media = Image · Icon. */
export const MediaTypes = {
  render: (args) => grid([
    ['image', box(360, card({ ...args, media: 'image' }))],
    ['icon', box(360, card({ ...args, media: 'icon', title: 'Documentación técnica', description: 'Fichas técnicas, manuales, catálogos y certificados listos para descargar.', action: 'Ir a Descargas' }))],
  ], { min: 380, gap: 32 }),
};

/** Los tres íconos de 07 Nosotros. */
export const Icons = {
  render: (args) => grid(['file-text', 'layout-grid', 'mail'].map((icon) =>
    [icon, box(300, card({ ...args, media: 'icon', icon, title: icon, description: 'Descripción breve', action: 'Ver' }))]), { min: 320, gap: 32 }),
};

/** Texto largo, sin imagen (recuadro gris), sin descripción y sin botón. */
export const Content = {
  render: (args) => grid([
    ['texto largo', box(360, card({ ...args, title: 'Documentación técnica completa de interruptores de caja moldeada NM8N', description: 'Fichas técnicas, manuales de instalación, catálogos, certificados y planos CAD de toda la línea, listos para descargar en un solo lugar.' }))],
    ['sin imagen', box(360, card({ ...args, image: '' }))],
    ['sin descripción', box(360, card({ ...args, description: '' }))],
    ['sin botón', box(360, card({ ...args, action: '' }))],
  ], { min: 380, gap: 32 }),
};

/** En una fila las cards toman el alto de la más alta y el botón queda al pie. */
export const Row = {
  render: (args) => `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">
    ${card({ ...args, description: 'PDF' })}
    ${card({ ...args, title: 'Documentación técnica', description: 'Fichas técnicas, manuales, catálogos y certificados listos para descargar. '.repeat(2) })}
    ${card({ ...args, media: 'icon', title: 'Contacto', description: 'Escribinos.', action: 'Ir' })}
  </div>`,
};
