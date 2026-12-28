// Stories de <chint-product-media>. Plantilla: docs/storybook.md.
import { grid, box } from '../../../.storybook/helpers.js';
import './product-media.js';
import readme from './README.md?raw';
import tablero from '../../../demo/assets/blog/tablero-nxm.png';
import riel from '../../../demo/assets/blog/riel-din.png';
import cableado from '../../../demo/assets/blog/tablero-cableado.jpg';

const IMG = 'https://s3.coresagroup.com/CHINT/B2B/925735.png';
const media = ({ src, alt = 'Contactor NXC-25', shareTitle }) => `
  <chint-product-media ${shareTitle ? `share-title="${shareTitle}"` : ''}>${src ? `<img src="${src}" alt="${alt}">` : ''}</chint-product-media>`;

export default {
  title: 'Ficha de producto/product-media',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { src: IMG, alt: 'Contactor NXC-25', shareTitle: 'NXC-25' },
  argTypes: {
    src: { control: 'text', description: 'Photo: <img src> hijo. Vacío: placeholder/image sin Ampliar ni zoom' },
    alt: { control: 'text', description: 'Photo: <img alt>' },
    shareTitle: { control: 'text', description: '`share-title`: título para la hoja de compartir (por defecto, document.title)' },
  },
  render: (args) => box(560, media(args)),
};

/** Una instancia con todos los controles. Zoom con hover (Desktop); Ampliar abre el visor; Compartir abre el menú. */
export const Playground = {};

/** La foto entra entera en el panel 1:1, sea cuadrada, apaisada o vertical. */
export const Photos = {
  render: () => grid([
    ['cuadrada (PNG de producto)', box(360, media({ src: IMG }))],
    ['apaisada', box(360, media({ src: tablero, alt: 'Tablero NXM' }))],
    ['riel DIN', box(360, media({ src: riel, alt: 'Riel DIN' }))],
    ['foto con fondo (JPG)', box(360, media({ src: cableado, alt: 'Tablero cableado' }))],
  ], { min: 380, gap: 32 }),
};

/** Sin foto y con foto rota: placeholder/image, sin Ampliar ni zoom. */
export const NoImage = {
  render: () => grid([
    ['sin &lt;img&gt;', box(360, media({ src: '' }))],
    ['foto rota', box(360, media({ src: 'https://example.invalid/no-existe.png' }))],
  ], { min: 380, gap: 32 }),
};

/** Visor a pantalla completa abierto con `openViewer()` desde un `play`. */
export const Viewer = {
  render: () => box(560, media({ src: IMG })),
  play: async ({ canvasElement }) => {
    await customElements.whenDefined('chint-product-media');
    await new Promise((r) => setTimeout(r, 300));
    canvasElement.querySelector('chint-product-media').openViewer();
  },
};

/** Ancho de columna distinto: el panel sigue siendo 1:1. */
export const Widths = {
  render: () => [240, 420, 640].map((w) => box(w, media({ src: IMG }))).join(''),
};
