// Stories de <chint-footer>. Plantilla: docs/storybook.md.
import { box } from '../../../.storybook/helpers.js';
import './footer.js';
import readme from './README.md?raw';

const columns = `
  <div slot="column"><p>Productos</p><a href="/productos/riel-din">Riel DIN</a><a href="/productos/comando">Comando y señalización</a><a href="/productos">Ver todas las categorías</a></div>
  <div slot="column"><p>Empresa</p><a href="/nosotros">Nosotros</a><a href="/blog">Blog</a><a href="/contacto">Contacto</a></div>
  <div slot="column"><p>Redes</p>
    <a href="#" target="_blank" data-chint-icon="social-instagram">Instagram</a>
    <a href="#" target="_blank" data-chint-icon="social-youtube">YouTube</a>
    <a href="#" target="_blank" data-chint-icon="social-linkedin">LinkedIn</a>
    <a href="#" target="_blank" data-chint-icon="social-facebook">Facebook</a></div>`;
const brand = `
  <p slot="description">Representante oficial de CHINT en Argentina. Soluciones de protección y control eléctrico para la industria y la construcción.</p>
  <a slot="phone" href="tel:08102222882">0810-222-2882</a>`;
const bottom = `<p slot="bottom">© 2026 CHINT Argentina. Todos los derechos reservados.</p><p slot="bottom">Representante exclusivo: Coresa Group</p>`;

const footer = ({ homeHref = '/', navLabel = '', inner }) =>
  `<chint-footer home-href="${homeHref}"${navLabel ? ` nav-label="${navLabel}"` : ''}>${inner}</chint-footer>`;

export default {
  title: '2 · Navegación/footer',
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen', docs: { description: { component: readme } } },
  args: { 'home-href': '/', 'nav-label': 'Pie de página', description: true, phone: true, columns: true, bottom: true },
  argTypes: {
    'home-href': { control: 'text', description: 'Destino del logo' },
    'nav-label': { control: 'text', description: 'Nombre del <nav> de las columnas' },
    description: { control: 'boolean', description: 'Slot description' },
    phone: { control: 'boolean', description: 'Slot phone' },
    columns: { control: 'boolean', description: 'Slots column' },
    bottom: { control: 'boolean', description: 'Slots bottom' },
  },
  render: (a) => footer({
    homeHref: a['home-href'], navLabel: a['nav-label'],
    inner: (a.description ? brand.split('\n')[1] : '') + (a.phone ? brand.split('\n')[2] : '') + (a.columns ? columns : '') + (a.bottom ? bottom : ''),
  }),
};

/** Con todos los controles. Desktop desde 1024 (marca y columnas en fila), Tablet 768–1023 (marca arriba), Mobile apilado: cambiá el ancho del viewport. */
export const Playground = {};

/** Completo, como en las páginas. */
export const Full = {
  render: () => footer({ inner: brand + columns + bottom }),
};

/** Lo que no llega no se muestra: sin teléfono ni barra inferior, y con una sola columna. */
export const Content = {
  render: () => [
    footer({ inner: `<p slot="description">Solo descripción.</p>` }),
    footer({ inner: brand + `<div slot="column"><p>Productos</p><a href="/productos">Ver todas las categorías</a></div>` }),
    footer({ inner: '' }),
  ].join('<div style="height:24px"></div>'),
};

/** Columna con muchos links y títulos largos, y contenedor angosto (390 px). */
export const Constraints = {
  render: () => box(390, footer({ inner: brand + `<div slot="column"><p>Dispositivos de protección y maniobra</p>${
    Array.from({ length: 8 }, (_, i) => `<a href="#">Interruptor termomagnético serie ${i + 1} de uso industrial</a>`).join('')}</div>` + bottom })),
};
