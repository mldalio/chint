// Stories de <chint-pagination>. Plantilla: docs/storybook.md.
import { expect, fn } from 'storybook/test';
import { attrs, box } from '../../../.storybook/helpers.js';
import './pagination.js';
import '../pagination-item/pagination-item.js';
import readme from './README.md?raw';

const pag = (props) => `<chint-pagination ${attrs(props)}></chint-pagination>`;

export default {
  title: 'Navegación/pagination',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { current: 1, total: 25, 'href-template': '?pagina={page}', 'nav-label': 'Paginación' },
  argTypes: {
    current: { control: { type: 'number', min: 1 }, description: 'Página actual (se limita a 1…total)' },
    total: { control: { type: 'number', min: 1 }, description: 'Cantidad de páginas' },
    'href-template': { control: 'text', description: 'Con {page}: ítems como <a>. Sin plantilla: botones y evento chint:page' },
    'nav-label': { control: 'text' },
  },
  render: (args) => pag(args),
};

/** Una paginación con todos los controles. */
export const Playground = {};

/** Posición de la página actual: principio, medio y final (los huecos se marcan con «…»). */
export const Positions = {
  render: () => [1, 4, 13, 24, 25].map((current) => `<div style="margin-bottom:16px">${pag({ current, total: 25, 'href-template': '?pagina={page}' })}</div>`).join(''),
};

/** Pocas páginas (sin «…»), una sola y el modo manual con ítems hijos. */
export const Content = {
  render: () => `<div style="display:grid;gap:16px">
    ${pag({ current: 2, total: 4, 'href-template': '?p={page}' })}
    ${pag({ current: 1, total: 1, 'href-template': '?p={page}' })}
    <chint-pagination>
      <chint-pagination-item type="prev" show-label disabled></chint-pagination-item>
      <chint-pagination-item type="page" current>1</chint-pagination-item>
      <chint-pagination-item type="page" href="?pagina=2">2</chint-pagination-item>
      <chint-pagination-item type="next" show-label href="?pagina=2"></chint-pagination-item>
    </chint-pagination>
  </div>`,
};

/** En un contenedor angosto la fila pasa a dos líneas y Prev/Next quedan sin texto en Mobile (media query de la pantalla). */
export const Constraints = {
  render: () => [360, 240].map((w) => box(w, pag({ current: 13, total: 25, 'href-template': '?p={page}' }))).join(''),
};

/** Modo botones: elegir una página emite `chint:page` con `{ page }`. */
export const Interaction = {
  render: () => pag({ current: 3, total: 25 }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('chint-pagination');
    const onPage = fn();
    host.addEventListener('chint:page', (e) => onPage(e.detail.page));
    // data-page="4": la página 4 en Desktop, o «Siguiente» en Mobile (sin páginas vecinas).
    const four = host.shadowRoot.querySelector('chint-pagination-item[data-page="4"]');
    four.shadowRoot.querySelector('button').click();
    await expect(onPage).toHaveBeenCalledWith(4);
  },
};
