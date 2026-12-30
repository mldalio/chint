# chint-blog-page

Figma: [Blog - Viewports · 1234:32179](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1234-32179) (08 Blog). Frames: 1440 `1067:28520` · 1920 `1247:3725` · 2560 `1247:4473` · 768 `1248:5611` · 390 `1248:6621`.

Listado del blog. Las publicaciones llegan como `<chint-card-blog-article>` en el HTML de la página (indexables); el componente filtra, cuenta y pagina.

```html
<chint-blog-page>
  <img slot="hero-image" src="…" alt="">
  <h1 slot="title">Blog</h1>
  <p slot="lead">Guías, videos y notas técnicas…</p>
  <chint-card-blog-article slot="posts" data-chint-type="video" data-chint-family="comando-motor" data-chint-featured href="/blog/…">…</chint-card-blog-article>
  <chint-section-heading slot="families-heading"><h2 slot="title">Explorá por familia</h2></chint-section-heading>
  <p slot="families-lead">…</p>
</chint-blog-page>
```

## Slots y atributos

| Slot / atributo | Qué |
| --- | --- |
| `hero-image`, `title` (h1), `lead` | Portada (2026-12-30): el banner de 04 Productos, `color/bg/brand` con la foto a la derecha y la onda de marca, h1 `role/display-sm`, y bajada `role/body-lg` en `color/text/inverse`. **Siguen los filtros** (2026-12-30): «Videos sobre Comando motor», «Artículos», «Publicaciones sobre …» o «Resultados para «…» en …», con su bajada y sus migas (Inicio / Blog / Videos / Comando motor); sin filtros vuelven los textos de la página. El buscador pasó a la barra de resultados. Con migas «Inicio / Blog» (2026-12-30; antes sin migas, 2026-12-16). Sin foto queda el azul con la onda. |
| `posts` | Cards de publicación. `data-chint-type`: `article` · `video` · `guide`; `data-chint-family`: slug de Macro_Familia; `data-chint-featured`: destacada (Size=Featured arriba, solo sin filtros). |
| `families-heading`, `families-lead` | Banda «Explorá por familia» (card/family md Leading con nombre e imagen de `src/data/familias.js`; solo familias con publicaciones). |

## Comportamiento

- Filtros de selección única (filter/option Control=None): Tipo de contenido y Familia, con cantidades según los demás filtros; las opciones sin resultados se ocultan. Grupos con + y − e ícono glass (`file-text` · `layout-grid`), como 04 Productos; las opciones van sin ícono (2026-12-30). El buscador muestra hasta 4 publicaciones al escribir (llevan al detalle) y «Ver todos los resultados»; la grilla cambia con Enter o ese enlace (2026-12-30; antes en vivo). Busca en el texto de todas las cards: tipo y familia se quitan al buscar y vuelven al vaciar.
- Estado en la URL: `?tipo=`, `?familia=`, `?q=`. De a 9 publicaciones con «Ver más». Cada filtro suma una entrada al historial: Atrás lo deshace (2026-12-30). La cantidad de publicaciones se ve en la barra y se anuncia; «Ver más» lleva el foco a la primera nueva. Sin resultados: «Borrar búsqueda» o «Borrar filtros».
- Si la página usa `<chint-navbar overlay>`, desde 1024 la portada sube detrás de la barra y suma `layout/navbar-height` arriba.
- `<chint-results-toolbar count-below>` en todos los anchos (2026-12-30): buscador a todo el ancho, chips con «Borrar filtros» (también en Desktop, `chint:clear`) y la cantidad junto a la grilla. Por debajo de 1024 suma Filtros y la vista (grilla · lista, `chint:vista`). En lista, las cards van con `layout="horizontal"`.
- Por debajo de 1024: botón Filtros que abre `<chint-filter-drawer>`; grilla de 2 columnas (1 en Mobile). El botón es el de results/toolbar (Secondary md, 48) y, en Mobile, el buscador va en Layout=Compact, como 04 Productos y 05 Descargas. El drawer muestra los dos grupos en una pantalla, sin caja (Type=Divider), con una línea `color/border/subtle` entre ellos (2026-12-30). En el drawer nada se aplica al tocar una opción (2026-12-28, como 04 Productos): «Ver N resultados» aplica el borrador; cerrar con ×, Esc o el velo lo descarta y «Borrar filtros» lo vacía sin aplicarlo. El botón muestra cuántos filtros hay y, debajo, un chip por filtro para quitarlo (2026-12-30).

## Pendientes (TODO)

- Textos (equipo): bajadas de la portada por tipo de contenido y por familia (`T.leadType` y `T.leadFamily`), provisorias.
- Fuente de datos del blog. Frames en hex sin variables; columna de 272, bajada de 560 y paddings de 56 · 120 sin token (`size/menu-column`, `layout/measure-wide`, `space/section/*`). «Ver más» dibujado a mano (en código button Secondary).
- Foto de la portada: hoy una de ejemplo generada con IA (`demo/assets/blog/fotos/accesorios-nxm.jpg`).
