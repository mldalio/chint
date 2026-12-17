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
// Este script corre antes de src/index.js (ver productos.html): el componente arranca con el nivel ya fijado.

// EXPLORACIÓN (rama explore/card-product-codigo): dirección de «Cómo leer el código» en card/product.
// ?guia=icon (lo actual) · explicable · icons. (link y segmented quedan en el código, fuera del selector.) El selector flotante recarga la página con la elegida.
const GUIAS = [['icon', 'Actual (ícono)'], ['explicable', '1 · Código explicable'], ['icons', '2 · Dos íconos']];
const guia = GUIAS.some(([k]) => k === q.get('guia')) ? q.get('guia') : 'icon';
page.setAttribute('code-guide-style', guia);
const bar = document.createElement('nav');
bar.className = 'demo-explore';
bar.setAttribute('aria-label', 'Exploración: Cómo leer el código');
bar.innerHTML = '<b>Cómo leer el código</b>';
for (const [k, label] of GUIAS) {
  const a = document.createElement('a');
  const u = new URL(location.href);
  u.searchParams.set('guia', k);
  a.href = u.pathname + u.search;
  a.textContent = label;
  if (k === guia) a.setAttribute('aria-current', 'true');
  bar.append(a);
}
const reset = document.createElement('button');
reset.type = 'button';
reset.textContent = 'Volver a mostrar «Nuevo»';
reset.addEventListener('click', () => { localStorage.removeItem('chint:code-guide-seen'); location.reload(); });
if (guia === 'explicable') bar.append(reset);
document.addEventListener('DOMContentLoaded', () => document.body.append(bar));
