# chint-search-page

Figma: [03 Buscador y resultados · 154:258](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=154-258): [Resultados productos · Desktop 1440](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=156-286) · [Tablet](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1226-35934) · [Mobile](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1226-36573) · [Resultados relacionados · 1440](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=184-321) · [Sin resultados · 1440](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=898-3639) · [Sin resultados · Mobile](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=898-4066)

Página de resultados del buscador del sitio (Enter y «Ver todos los resultados» del navbar, `results-href`; «Buscar en todo el sitio» de Descargas). No es un componente de 00 Componentes: arma la pantalla con componentes ya construidos.

## Estados

El estado sale de la URL (`docs/urls.md`):

| Estado | URL | Qué se ve |
| --- | --- | --- |
| Con resultados | `/buscar?q=contactor` | search/results-heading («Resultados para “…”» + «N resultados en total»), search/bar y tab/list Productos · Relacionados (solo si hay relacionados). Productos: filtro Familia (filter/group Box, checkbox), results/toolbar, grilla de card/product y paginación híbrida de 24, como 04 Productos. Relacionados: product/related-group por tipo. Banda de videos y notas. cta/contact. |
| Sin resultados | `/buscar?q=NXZ-999` | «No encontramos resultados para “…”» + «Revisá que el código…», search/bar, «¿Quisiste decir …?» (si hay sugerencia), «Buscá por familia» (card/family md Trailing) y cta/contact. |
| Sin búsqueda | `/buscar` | Título «Búsqueda», search/bar, «Buscá por familia» y cta/contact (TODO diseño: no hay frame). |

- La búsqueda filtra en el lugar (sin recargar) y guarda `q` en la URL; un texto nuevo borra las familias elegidas.
- «¿Quisiste decir …?»: el código recortado desde el final hasta que hay resultados (como Descargas). Cada término es un link que busca ese texto.
- «Descargas» de cada card abre modal/product-downloads.

```html
<chint-search-page href-template="/productos/{slug}">
  <h1 slot="title">Búsqueda</h1>
  <chint-breadcrumbs slot="breadcrumbs"><a href="/">Inicio</a><span>Búsqueda</span></chint-breadcrumbs>
  <chint-section-heading slot="families-heading" show-link href="/productos"><h2 slot="title">Buscá por familia</h2></chint-section-heading>
  <chint-section-heading slot="articles-title" show-link href="/blog"><h2 slot="title">Videos y notas</h2></chint-section-heading>
  <chint-card-blog-article slot="articles" type="video" href="…">…</chint-card-blog-article>
  <chint-cta-contact slot="cta">
    <h2 slot="title">¿No encontraste lo que buscabas?</h2>
    <p slot="text">Probá con el código del producto o consultá con un asesor técnico.</p>
    <chint-button slot="action" href="/contacto" show-right-icon>Contactar a un asesor</chint-button>
  </chint-cta-contact>
</chint-search-page>
```

## Atributos

| Atributo | Valores | Notas |
| --- | --- | --- |
| `href-template` | URL con `{slug}` | Ficha de cada producto. Por defecto `/productos/{slug}` (TODO: estructura de URL de la ficha). |

## Slots

| Slot | Contenido | Notas |
| --- | --- | --- |
| `title` | `<h1>` | El componente le pone el texto del estado («Resultados para “…”», «No encontramos resultados para “…”»); se ve dentro de search/results-heading. |
| `breadcrumbs` | `<chint-breadcrumbs>` | Arriba del título. |
| `families-heading` | section/heading | «Buscá por familia» (sin resultados y sin búsqueda). |
| `articles-title` · `articles` | section/heading · `<chint-card-blog-article>` | Banda `color/bg/subtle` a sangre, solo con resultados y si llegan cards (como 04 Productos). |
| `cta` | `<chint-cta-contact>` | En todos los estados. |

## Datos

- `searchResults({ query, families, sort })` de `src/data/buscar.js`: productos que coinciden (código, descripción, familia, subfamilia y chips; primero los de código más parecido), conteos por familia (solo las que tienen resultados), relacionados agrupados y la búsqueda sugerida.
- Familias de «Buscá por familia»: `getMenuFamilies` de `src/data/familias.js`.
- Descargas de cada producto: `getProductDownloads` de `src/data/productos.js`.

## Responsive

- Desktop (≥ 1024): columna de filtros (`size/menu-column`) + grilla; familias en 3 columnas.
- Tablet (< 1024): el filtro va en filter/drawer (botón Filtros de results/toolbar); familias en 2 columnas.
- Mobile (≤ 767): search/bar Compact con el placeholder corto; grilla de card/product de 2 a sangre; solo «Cargar más»; tab Size sm; familias en una columna; cta/contact Vertical.

## Pendientes (TODO)

- Datos: «Relacionados» sale de los accesorios inferidos (PROVISORIO, `accesorios-inferidos.json`); Typesense tiene que traer el campo de accesorios. Con Typesense, «¿Quisiste decir …?» puede salir de la corrección de tipeo.
- Figma: el filtro se llama «Macrofamilia» y tiene la opción «Todos»; en código «Familia» (como 04 Productos y Descargas) y sin «Todos» (se limpia con los chips o «Borrar filtros»).
- Figma: el dropdown «Todos los contenidos» (Opción 1 · 2 · 3) es un placeholder; en código, «Ordenar por» como en Relacionados y 04 Productos. El buscador de results/toolbar («Buscar en Disyuntor…») no se muestra: repite la barra de arriba.
- Figma: la banda «Videos sobre Contactores» va en una caja con radio sobre `bg/brand-subtle`; en código, la banda de 04 Productos («Videos y notas», `bg/subtle` a sangre). Falta la fuente de los videos según lo buscado.
- Figma: el frame Mobile no muestra filtros ni pestañas; en código, el botón Filtros de results/toolbar y tab/list, como Tablet.
- Diseño: estado sin texto buscado (`/buscar`).
- Imagen de cada familia en la base (card/family de «Buscá por familia» muestra una miniatura) y detalle («x Productos» / «Ver productos» en Figma; en código, la cantidad).
- URL de la página de resultados (provisoria `/buscar?q=…`, docs/urls.md).
