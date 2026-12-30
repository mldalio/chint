// Stories de <chint-products-page>. Plantilla: docs/storybook.md.
// Datos reales: la página lee src/data/listado.js con la fuente de src/data/typesense.config.js (Typesense), igual que
// la demo. La primera carga baja el catálogo entero y puede tardar; después queda guardado en la sesión (30 min).
// El estado de error se prueba en la demo (/demo/productos.html?error): acá no se puede simular sin romper el
// catálogo de las demás stories.
import './products-page.js';
import readme from './README.md?raw';
import { attrs } from '../../../.storybook/helpers.js';
import heroPhoto from '../../../demo/assets/productos/hero.jpg';

const page = ({ category = '', family = '', title = 'Productos', photo = true, lead = '', icons = '' } = {}) => `
  <chint-products-page ${attrs({ 'data-category': category, 'data-family': family, 'href-template': '#/productos/{slug}', 'filter-icons': icons })}>
    ${photo ? `<img slot="hero-image" src="${heroPhoto}" alt="">` : ''}
    <h1 slot="title">${title}</h1>
    ${lead ? `<p slot="lead">${lead}</p>` : ''}
  </chint-products-page>`;

export default {
  title: 'Páginas/products-page',
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen', docs: { description: { component: readme } } },
  args: { 'data-category': '', 'data-family': '', title: 'Productos', lead: '', photo: true, 'filter-icons': 'glass' },
  argTypes: {
    'data-category': { control: 'text', description: 'Slug de la categoría (Macro_Familia), p. ej. riel-din. Vacío: Productos (todas).' },
    'data-family': { control: 'text', description: 'Slug de la familia dentro de la categoría, p. ej. riel-din-disyuntor.' },
    title: { control: 'text', description: 'Slot title: el <h1> que imprime la página de Webflow.' },
    lead: { control: 'text', description: 'Slot lead: bajada opcional del banner' },
    photo: { control: 'boolean', description: 'Slot hero-image: foto del banner. Sin foto queda el azul con la onda' },
    'filter-icons': { control: 'inline-radio', options: ['glass', 'line'], description: 'Estilo de los íconos de los filtros' },
  },
  render: (a) => page({ category: a['data-category'], family: a['data-family'], title: a.title, lead: a.lead, photo: a.photo, icons: a['filter-icons'] }),
};

/** Productos (todas las categorías): navegación por categoría y filtros del nivel. */
export const Playground = {};

/**
 * Los tres niveles del listado: categoría (navegación a sus familias, debajo los filtros) y familia (solo filtros).
 * Para Productos (todas), ver Playground.
 */
export const Category = {
  name: 'Nivel: categoría',
  args: { 'data-category': 'riel-din', title: 'Riel DIN', lead: 'Protección, maniobra y control para montar en tablero.' },
};

/** Sin foto ni bajada: banner azul con la onda. */
export const WithoutPhoto = { args: { photo: false } };

export const Family = {
  name: 'Nivel: familia',
  args: { 'data-category': 'riel-din', 'data-family': 'riel-din-disyuntor', title: 'Disyuntor' },
};

/** Categoría que no existe: aviso con link a todos los productos. */
export const States = {
  args: { 'data-category': 'no-existe', title: 'No existe' },
};

/** Mobile (390): sin columna lateral; «Filtros» abre el panel de dos pantallas y la grilla va de a 2 a sangre. */
export const Mobile = {
  args: { 'data-category': 'riel-din', title: 'Riel DIN' },
  globals: { viewport: { value: 'w390', isRotated: false } },
};
