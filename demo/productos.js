// Demo de 04 Productos: toma el nivel de la URL (/productos/<categoría>/<familia>). En Webflow, data-category,
// data-family y el h1 los imprime la página (o el template del CMS).
import { getListing } from '../src/data/listado.js';
import { config } from '../src/config.js';

const [category = '', family = ''] = location.pathname.replace(/^\/productos\/?/, '').split('/').filter(Boolean);
const page = document.querySelector('chint-products-page');
const h1 = page.querySelector('h1');

// Estado de error de la demo: ?error simula que los datos no cargan.
if (new URLSearchParams(location.search).has('error')) config.productsUrl = '/demo/fixtures/no-existe.json';

// El h1 lo arma este script con el nombre del nivel (en Webflow es texto de la página).
getListing({ category, family }).then((l) => {
  if (l) h1.textContent = l.title;
  else h1.remove();
  document.title = `${l?.title ?? 'Productos'} · Chint · Demo`;
}).catch(() => h1.remove());

if (category) page.dataset.category = category;
if (family) page.dataset.family = family;
// Este script corre antes de src/index.js (ver productos.html): el componente arranca con el nivel ya fijado.
