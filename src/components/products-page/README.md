# chint-products-page

Figma: [04 Productos · 8:2](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=8-2) — secciones [Desktop · 1440](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1321-44155), [Desktop · 1920](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1360-7784), [Wide · 2560](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1360-10328), [Tablet · 768](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1420-12659) y [Mobile · 390](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1362-11743). Regla de filtros: [1220:5001](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1220-5001).

Listado de productos de un nivel: Productos (todas las categorías) → categoría (`Macro_Familia`, p. ej. Riel DIN) → familia (`Familia`, p. ej. Disyuntor). Se pega en la página de Webflow de cada nivel; los datos salen de `src/data/listado.js`.

```html
<!-- /productos/riel-din/riel-din-disyuntor. navbar y footer van aparte, en la página. -->
<chint-products-page data-category="riel-din" data-family="riel-din-disyuntor">
  <img slot="hero-image" src="…" alt="">
  <h1 slot="title">Disyuntor</h1>
  <p slot="lead">Bajada opcional.</p>

  <!-- Banda «Videos y notas»: la imprime el CMS del blog. Sin artículos, no se muestra. -->
  <chint-section-heading slot="articles-title" show-link href="/blog">
    <h2 slot="title">Artículos relacionados</h2>
  </chint-section-heading>
  <chint-card-blog-article slot="articles" type="video" href="/blog/…">…</chint-card-blog-article>
</chint-products-page>
```

## Atributos y slots

| En código | Valores | Notas |
| --- | --- | --- |
| `data-category` | slug | Slug de `Macro_Familia` (regla de `skuToSlug`). Sin él, el nivel es Productos (todas). |
| `data-family` | slug | Slug de `Familia`, dentro de la categoría. |
| slot `title` | `<h1>` | Nombre del nivel (lo imprime la página). Sin `<h1>`, se muestra el nombre de los datos. |
| slot `hero-image` | `<img alt="">` | Foto del banner. `TODO` (equipo): foto de cada familia. |
| slot `lead` | `<p>` | Bajada opcional debajo del título. `TODO` (equipo): texto de cada familia. |
| `filter-icons` | `glass` · `line` | Estilo de los íconos de los filtros. Por defecto `glass`; `line` son los de Lucide. |
| slot `articles-title` | `<chint-section-heading>` | Encabezado de la banda de videos y notas (con su `<h2>`). |
| slot `articles` | `<chint-card-blog-article>` | Una card por artículo. Sin artículos, la banda no se muestra. |
| `href-template` | texto con `{slug}` | URL de la ficha. Por defecto `/productos/{slug}`. `TODO` (equipo): estructura de URL de la ficha (`docs/urls.md`). |

## Qué arma

| Parte (Figma) | Componente | Notas |
| --- | --- | --- |
| Migas de pan | `<chint-breadcrumbs>` | Inicio · Productos · categoría · familia. |
| Banner | slots `hero-image`, `title` y `lead` | Fondo `color/bg/brand`, foto a la derecha en grises y la onda de 05 Descargas; migas, h1 `role/display-sm` y bajada `role/body-lg` en `color/text/inverse` (2026-12-29, sin Figma). Sin foto queda el azul con la onda. No se rearma al recargar el listado. Sin buscador desde 2026-12-30: 256 px de alto en 1440 (antes 384). |
| Buscador | `<chint-search-bar>` sm, en la barra de resultados | A todo el ancho de la columna (2026-12-30; antes en el banner, que ocupaba mucho alto). La barra no se rearma al recargar el listado: el buscador conserva el foco. Al escribir muestra sugerencias, como el del navbar: hasta 4 productos (llevan a su ficha) y «Ver todos los resultados». Con Enter o ese enlace busca en todo el sitio, sin recargar (2026-12-30; antes en vivo). Placeholder «Buscar en todo el catálogo…»; en Mobile, Compact y «Buscar en todo el catálogo». |
| Cantidad | slot `count` de results/toolbar | «Mostrando N de T productos» («T productos» si se ven todas y, desde 2026-12-30, siempre en Mobile), debajo del buscador y los chips, junto a la grilla (`count-below`, 2026-12-30). |
| Columna lateral (≥ 1024) | `<chint-filter-group icon="plus">` + `<chint-filter-option control="none" href>` | Productos y categoría: navegación al nivel siguiente, con cantidad. Sin caja; líneas `color/border/default` entre secciones, como 05 Descargas. Abierta, con 6 opciones y «Ver más (n)», que despliega la lista entera; con 8 o menos se ven todas (2026-12-29). |
| Filtros (categoría y familia) | `<chint-filter-group icon="plus">` + `<chint-filter-option>` | Familia: «Tipo de producto» (si las subfamilias son tipos, p. ej. Accesorios Riel DIN; **elección única**, como el filtro del blog: `filter/option` con `control="none"`, siempre uno elegido y entra con el primero, sin «Todos»; no cuenta como filtro aplicado) y los filtros técnicos de ese tipo. Categoría: debajo de la navegación, solo los de `src/data/filtros-categorias.json` (provisorio: Polos en Riel DIN, Caja moldeada y Seccionadores; Tensión en Factor de potencia; Tipo de montaje en Medición). Cerrados, salvo los que tienen algo elegido y, en una subfamilia, el primero (2026-12-29; antes todos abiertos). Ícono glass delante del título (`FILTER_ICONS`), también en el panel de Tablet y Mobile. Siempre con conteo; sin resultados, deshabilitada (no oculta). Con 9 opciones o más, buscador dentro del filtro (`show-search` de filter/group; en el Detalle del panel de Tablet y Mobile, el mismo buscador; menos «Tipo de producto»), 2026-12-23. |
| Barra de resultados | `<chint-results-toolbar>` | Chips de lo aplicado (`<chint-chip-filter>`, quitan con un clic) y «Borrar filtros», «Ordenar por» (sin caja, `sort-type="text"`, 2026-12-29; decisión 2026-12-14 solo en Productos: Recomendados · Código A–Z · Código Z–A; con texto buscado, «Más relevantes» primero y por defecto) y vista. Por debajo de 1024, Filtros y «Ordenar por» en una fila, y la vista en la de la cantidad (2026-12-30). Filtros (button md con contador) abre `<chint-filter-drawer>` con dos pantallas, como Macroled: Lista (`<chint-filter-menu-row>` por Familia, Subfamilia y cada filtro, con lo elegido) y Detalle (Volver + título; Familia y Subfamilia como `<chint-filter-option control="none">`, filtros con checkbox; sin caja, con línea `color/border/subtle` solo entre las filas de la Lista, 2026-12-30). **Nada se aplica al tocar una opción** (2026-12-28): el panel trabaja sobre un borrador y «Ver N resultados» (N del borrador) lo aplica; cerrar con ×, Esc o el velo lo descarta, y «Borrar filtros» vacía el borrador sin aplicarlo. Elegir otra Familia o Subfamilia queda pendiente (oculta los filtros del nivel actual) y se navega al aplicar. El pie va siempre que haya jerarquía o filtros. |
| Grilla | `<chint-card-product>` | Sin caja, sombra ni gap: líneas `color/border/default` entre cards y foto sobre `color/bg/page` (2026-12-29; se pisa desde la página, card/product no cambia). Desktop: columnas por `layout/card-min` (3 en 1440); Tablet: 2; Mobile: 2 columnas a sangre (Layout Mobile · 2 columns). «Descargas» abre `<chint-modal-product-downloads>`. |
| Vista lista | `<chint-product-related-row show-button>` | **Provisoria** (decisión 2026-12-01): Figma no tiene la vista Lista. Miniatura de 120 desde 768, nombre `role/body-lg-strong` y descripción `role/body` hasta 2 líneas, como las filas de Descargas (2026-12-29). En Mobile no hay selector (oculto en Figma): siempre grilla. |
| Paginación | `<chint-pagination>` | 24 por página. Solo números, también en Mobile (2026-12-23: se quitó «Cargar más productos»). Los números van a una página y suben al inicio de la grilla. Con una sola página no se muestra. |
| Videos y notas | slots `articles-title` y `articles` | Banda `color/bg/subtle` a sangre; 3 · 2 · 1 cards (`layout/card-min-wide`). |

## Estado en la URL

Filtros, texto buscado, orden y página quedan en la URL (cada filtro, página y búsqueda suma una entrada: Atrás la deshace; 2026-12-30), así al volver de una ficha el listado reaparece igual: `?polos=2P&polos=4P&q=nxl&orden=codigo-asc&pagina=2`. Clave = columna sin `U_` en minúsculas; «Tipo de producto» = `tipo`. La vista elegida (lista · grilla) se recuerda en `localStorage` (`chint:vista`, la misma en todo el sitio, `src/base/view-preference.js`); desde 2026-12-30, también en Mobile.

## Estados

- Cargando: `aria-busy="true"` y «Cargando productos…» (`role="status"`). El catálogo queda guardado en la sesión
  (`src/data/catalogo.js`, 30 min): las páginas siguientes de la visita no lo vuelven a pedir.
- Error de datos: «No se pudieron cargar los productos.» con «Reintentar» (button Secondary) · Slug inexistente: «No encontramos esta categoría.» con el link «Ver todos los productos» (`/productos`).
- Sin resultados con los filtros: «No hay productos con estos filtros.» (las opciones en 0 quedan deshabilitadas, así que solo pasa con una URL armada a mano). Sin resultados para el texto buscado: «No encontramos productos para «…»» con «¿Quisiste decir …?», links a las familias y «Consultar con un asesor» (`contact-href`, por defecto `/contacto`; 2026-12-30).
- Imagen de la base que no carga: se quita y se ve placeholder/image.

## Accesibilidad

- Columna lateral como `<aside aria-label="Filtros">`; la navegación al nivel siguiente va adentro en un `<nav>` con nombre (Familia · Subfamilia). Grilla como región «Productos»; al cambiar de página recibe el foco.
- «Ir a los resultados» (≥ 1024): link de salto oculto hasta recibir el foco, antes de la columna de filtros; lleva el foco a la grilla.
- La cantidad de productos («Mostrando N de T productos», `role="status"`) se anuncia al filtrar.
- Chips «<filtro>: <valor>» («Corriente: 10A», 2026-12-23), con nombre accesible «Quitar filtro <filtro>: <valor>».

## Rendimiento

- El panel de filtros de Tablet y Mobile arma las opciones de cada filtro la primera vez que se abre su Detalle (antes se creaban todas al cargar, también en Desktop).
- `applyFilters` y `filterKeys` (`src/data/listado.js`) guardan sus últimos resultados por listado: la página los pide varias veces por clic (filtros, chips, grilla) y solo el primero calcula. Los conteos se hacen en una sola pasada por filtro.

## Storybook

`Páginas/products-page`: Playground (Productos), Nivel: categoría, Nivel: familia, States (categoría que no existe) y Mobile. Usa los datos reales de Typesense, como la demo: la primera carga baja el catálogo y puede tardar. El error de datos se prueba en la demo (`/demo/productos.html?error`).

## Pendientes (TODO)

- Vista Lista sin diseño en Figma: hoy filas de product/related-row (provisorio).
- Banner, filtros sin caja con íconos, «Ordenar por» sin caja, grilla con líneas, buscador dentro de los filtros y paginación sin «Cargar más»: sin reflejar en Figma.
- Nombres visibles de los filtros y sus valores salen de la base tal cual («Tipo de protección», «CLASE A - CORRIENTE ALTERNA…»); Figma muestra «Tipo (clase)» y «A».
- Columna lateral de 250 sin token (se usa `size/menu-column`, 280).
- La banda de videos depende del CMS del blog (sin fuente de datos todavía).
- Búsqueda y relevancia provisorias en `src/data/listado.js` hasta Typesense.
