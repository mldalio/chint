// Demo de 04 Productos: toma el nivel de la URL (/productos/<categoría>/<familia>). En Webflow, data-category,
// data-family y el h1 los imprime la página (o el template del CMS).
import { getListing } from '../src/data/listado.js';
import { typesense, fixture } from '../src/data/typesense.config.js';

// Dos formas de abrir la demo:
//   /productos/<categoría>/<familia>                       (npm run dev reescribe estas URLs, vite.config.js)
//   /demo/productos.html?categoria=<slug>&familia=<slug>   (sin parámetros: Productos, todas las categorías)
const q = new URLSearchParams(location.search);
const fromPath = /^\/productos(\/|$)/.test(location.pathname)
  ? location.pathname.replace(/^\/productos\/?/, '').split('/').filter(Boolean)
  : [];
const category = fromPath[0] ?? q.get('categoria') ?? '';
const family = fromPath[1] ?? q.get('familia') ?? '';
const page = document.querySelector('chint-products-page');
const h1 = page.querySelector('h1');

// Estado de error de la demo: ?error simula que los datos no cargan (colección o fixture que no existen).
if (new URLSearchParams(location.search).has('error')) {
  typesense.collection = 'no-existe';
  fixture.productsUrl = '/demo/fixtures/no-existe.json';
}

// El h1 lo arma este script con el nombre del nivel (en Webflow es texto de la página).
getListing({ category, family }).then((l) => {
  if (l) h1.textContent = l.title;
  else h1.remove();
  document.title = `${l?.title ?? 'Productos'} · Chint · Demo`;
}).catch(() => h1.remove());

if (category) page.dataset.category = category;
if (family) page.dataset.family = family;
// Prueba 2026-12-29: ?iconos=line muestra los íconos de los filtros en línea, para comparar (sin parámetro, glass).
if (q.has('iconos')) page.setAttribute('filter-icons', q.get('iconos'));
// Este script corre antes de src/index.js (ver productos.html): el componente arranca con el nivel ya fijado.

// Bajada del banner (exploración 2026-12-29). TODO (equipo): textos definitivos por familia; hoy solo el de la propuesta.
const LEADS = { 'riel-din': 'Protección, maniobra y control para montar en tablero.' };
if (LEADS[category] && !family) {
  const lead = document.createElement('p');
  lead.slot = 'lead';
  lead.textContent = LEADS[category];
  h1.after(lead);
}
