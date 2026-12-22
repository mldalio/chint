// Stories de <chint-navbar>. Plantilla: docs/storybook.md.
// La barra es position:fixed: se contiene en un marco con `transform` (cambia la referencia de fixed) y alto propio,
// así se ve completa en la story sin tocar el componente. En Webflow ningún contenedor puede tener transform.
import { expect } from 'storybook/test';
import './navbar.js';
import readme from './README.md?raw';

const navbar = ({ current = '', homeHref = '/', cta = true, legal = true } = {}) => `<chint-navbar home-href="${homeHref}">
  <a slot="links" href="/productos" data-chint-menu="products"${current === 'productos' ? ' aria-current="page"' : ''}>Productos</a>
  <a slot="links" href="/descargas"${current === 'descargas' ? ' aria-current="page"' : ''}>Descargas</a>
  <a slot="links" href="/blog"${current === 'blog' ? ' aria-current="page"' : ''}>Blog</a>
  <a slot="links" href="/nosotros"${current === 'nosotros' ? ' aria-current="page"' : ''}>Nosotros</a>
  <a slot="links" href="/contacto"${current === 'contacto' ? ' aria-current="page"' : ''}>Contacto</a>
  ${cta ? '<a slot="cta" href="/contacto">Consultar con un asesor</a>' : ''}
  ${legal ? '<span slot="legal">Representante exclusivo: Coresa Group</span>' : ''}
</chint-navbar>`;

const frame = (html, height = 720) => `<div style="position:relative;transform:translateZ(0);height:${height}px;overflow:hidden;background:var(--chint-color-bg-subtle)">
  ${html}
  <p class="role-body" style="margin:0;padding:var(--chint-space-padding-xl);color:var(--chint-color-text-secondary)">Contenido de la página debajo de la barra.</p>
</div>`;

export default {
  title: '2 · Navegación/navbar',
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen', docs: { description: { component: readme } } },
  args: { current: 'productos', 'home-href': '/', cta: true, legal: true },
  argTypes: {
    current: { control: 'select', options: ['', 'productos', 'descargas', 'blog', 'nosotros', 'contacto'], description: 'Ítem con aria-current="page"' },
    'home-href': { control: 'text', description: 'Destino del logo' },
    cta: { control: 'boolean', description: 'Slot cta (botón del drawer)' },
    legal: { control: 'boolean', description: 'Slot legal (pie del drawer)' },
  },
  render: (args) => frame(navbar({ current: args.current, homeHref: args['home-href'], cta: args.cta, legal: args.legal })),
};

/** Con todos los controles. Desktop (≥ 1024): barra con menú; por debajo, logo + Buscar + hamburguesa. Probá el ancho del viewport. */
export const Playground = {};

/** Cada ítem como página actual. */
export const CurrentPage = {
  render: () => ['descargas', 'blog', 'contacto'].map((c) => frame(navbar({ current: c }), 100)).join('<div style="height:16px"></div>'),
};

/** Sin cta ni legal (el drawer no los muestra) y sin página actual. */
export const Minimal = {
  render: () => frame(navbar({ cta: false, legal: false }), 100),
};

/** Mega menú abierto (Desktop): columna de familias y subfamilias de la familia elegida. En menos de 1024 px abrí el drawer con el botón. */
export const MegaMenuOpen = {
  render: () => frame(navbar({ current: 'productos' }), 720),
  play: async ({ canvasElement }) => {
    const nav = canvasElement.querySelector('chint-navbar');
    if (window.innerWidth >= 1024) nav.openMega();
    else nav.openDrawer();
    await expect(nav).toBeTruthy();
  },
};

/** Panel de búsqueda abierto (todas las medidas). */
export const SearchOpen = {
  render: () => frame(navbar(), 520),
  play: async ({ canvasElement }) => {
    const nav = canvasElement.querySelector('chint-navbar');
    nav.openSearch();
    await expect(nav).toBeTruthy();
  },
};
