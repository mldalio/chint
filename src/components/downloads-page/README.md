# chint-downloads-page

Figma: [05 Descargas · 78:673](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=78-673), propuesta [Unificada con el buscador · 493:348](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=493-348): [Estado inicial · Desktop 1440](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=494-495) · [Con resultados · 1920](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=500-1111) · [Sin resultados · 1920](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=500-1481) · [Estado inicial · Tablet](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=501-1700) · [Estado inicial · Mobile](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=502-2139)

Página Descargas. No es un componente de 00 Componentes: arma las secciones de la pantalla con componentes ya construidos. Los frames viejos de «Group 1» (Descargas y Accesorios por separado) no se usan (decisión 2026-12-02).

## Estados

El estado sale de la URL (`docs/urls.md`):

| Estado | URL | Qué se ve |
| --- | --- | --- |
| Inicial | `/descargas` | Encabezado de búsqueda → catálogo general y lista de productos (download-tile horizontal) → «Explorá por tipo de documento» → «Explorá por familia» (carrusel de cards con foto) → preguntas frecuentes → CTA (2026-12-28). |
| Con resultados | `?q=NXC-25` · `?familia=riel-din` · `&subfamilia=…` · `&producto=…` · `?ver=todos` | Portada → filtros (columna en Desktop; botón Filtros en Mobile y Tablet) + barra con el buscador, chips, cantidad y lista de filas. «Ver descargas» abre modal/product-downloads. → CTA. |
| Con resultados · por tipo | `?tipo=ficha-tecnica` · `manual` · `certificado` · `plano-cad` · `catalogo` · `folleto` | Portada con el nombre del tipo. Fichas técnicas: una fila por documento con «Descargar ficha» y, con familia o búsqueda, «Descargar todo» (ZIP). Los demás tipos todavía no tienen archivos: «Todavía no publicamos estos documentos. Pedíselos a un asesor.». Escribir el nombre del tipo en el buscador aplica el filtro. |
| Sin resultados | `?q=NXC-25-220X` | Sin portada: migas y buscador → aviso «No encontramos documentos para «…»» con «¿Quisiste decir …?», ideas y acciones → «O explorá por familia» → CTA. |

- **Buscador (2026-12-30):** al escribir muestra sugerencias, como el del navbar: hasta 4 productos y «Ver todos los resultados». La lista no cambia hasta Enter o ese enlace. Una sugerencia abre las descargas de ese producto (modal/product-downloads). Flechas recorren, Esc cierra. Padding `space/padding/sm-md` · `lg`. Lógica en `../search-results/suggestions.js`.
- La búsqueda es en todas las familias: al buscar se quitan los filtros de familia, y al vaciar el buscador vuelven. La familia queda como filtro del resultado; si ahí no hay nada, «Buscar en todas las familias (N)». Guarda `q` en la URL y suma una entrada al historial, como cada filtro.
- «¿Quisiste decir …?»: el código recortado desde el final hasta que hay resultados («NXC-25-220X» → «NXC-25»), como pide la idea «Probá solo con el modelo». Sin sugerencia, la línea y el botón no se muestran.

```html
<chint-downloads-page href-template="/productos/{slug}" contact-href="/contacto" results-href="/productos">
  <img slot="hero-image" src="…" alt="">
  <h1 slot="title">Centro de descargas</h1>
  <p slot="lead">Buscá por código, modelo o familia y descargá la documentación de cada producto CHINT.</p>

  <chint-section-heading slot="families-heading" show-link href="/descargas?ver=todos"><h2 slot="title">Explorá por familia</h2></chint-section-heading>
  <chint-section-heading slot="families-empty-heading" show-link href="/descargas?ver=todos"><h2 slot="title">O explorá por familia</h2></chint-section-heading>

  <chint-section-heading slot="faq-heading"><h2 slot="title">Preguntas frecuentes</h2></chint-section-heading>
  <p slot="faq-body">¿No encontrás lo que buscás? Escribinos y te ayudamos.</p>
  <chint-button slot="faq-link" type="tertiary" href="/contacto" show-right-icon right-icon="arrow-up-right">Ir a Contacto</chint-button>
  <chint-faq-item slot="faq">¿Cómo encuentro la ficha técnica de un producto?<p slot="answer">…</p></chint-faq-item>

  <chint-cta-contact slot="cta">
    <h2 slot="title">¿No encontrás el documento que buscás?</h2>
    <p slot="text">Escribinos con el código o modelo del producto y te ayudamos a encontrarlo.</p>
    <chint-button slot="action" href="/contacto" show-right-icon>Consultar con un asesor</chint-button>
  </chint-cta-contact>
</chint-downloads-page>
```

> **Fila de resultados (exploración 2026-12-17, sin nodo en Figma; con botón desde 2026-12-18).** Fila separada solo por una línea inferior, con miniatura de 120 (`size/thumbnail-lg` × 1,5, sin token; en Mobile cuadrada, a la izquierda, con el botón Secondary sm debajo del texto), código `role/body-lg-strong` (link a la ficha), descripción `role/body` en `text/secondary` (hasta 2 líneas) y button Secondary md: «Ver descargas» (modal) o «Descargar ficha» con `download`. Sin pastillas: el título de la lista ya dice el tipo de documento (2026-12-29).
>
> **Filtros** (2026-12-30, sin Figma): los de 04 Productos y 08 Blog. Tipo de documento, Familia, Subfamilia y «Tipo de producto» (cuando la subfamilia lo tiene) son `filter/group` con + y − e ícono glass, y opciones `filter/option` None con cantidad; la primera («Todas las familias») quita el filtro. Las opciones sin resultados se ocultan. Listas largas: «Todas…» y 6 más, con «Ver más (n)». Subfamilia, sin familia elegida, arranca cerrada y suma buscador; elegir una completa su familia. En Mobile y Tablet, botón Filtros con contador, chips de lo elegido y `filter/drawer` en dos pantallas (Lista y Detalle, `../filter-drawer/sheet.js`). Reemplaza los desplegables del 2026-12-29.
>
> **Portada** (2026-12-30): el banner de 04 Productos (migas, h1 `role/display-sm`, y bajada `role/body-lg`), con la misma foto del encabezado. Nombra todo lo elegido: «Fichas técnicas», «Fichas técnicas de Comando motor» (el nivel más específico), «Comando motor» sin tipo, «Resultados para «nxc» en Comando motor» con texto, o «Todos los documentos». El h1 de la página (slot `title`) toma el nombre de la portada y vuelve a su texto en el estado inicial.
>
> **Barra de resultados** (2026-12-30): `<chint-results-toolbar count-below>` con el buscador (search/bar sm) a todo el ancho y los chips con «Borrar filtros», también en Desktop. Debajo, junto a la lista, la cantidad y, con tipo de documento y familia o búsqueda, «Descargar todo». Reemplaza al título de la lista, que repetía la portada. El buscador está en el encabezado solo en el estado inicial y sin resultados; al pasar de un lugar al otro conserva el foco.
>
> **Sin «Ordenar por»** (2026-12-29): código A–Z o, con texto buscado, relevancia.
>
> **Descarga en ZIP:** necesita un tipo de documento y una familia o una búsqueda (sin eso serían las fichas de todo el catálogo). Los PDF se generan en el navegador y se juntan con `src/base/zip.js`. El avance va en [`<chint-download-progress>`](../download-progress/README.md), fijo abajo: progreso, Cancelar, Reanudar y Reintentar. La descarga sigue aunque cambien los filtros; al salir de la página el navegador avisa. «Descargar ficha» baja el PDF directo (2026-12-30).

**Migas** (con resultados y sin resultados, 2026-12-29): Inicio / Descargas / tipo de documento / familia / subfamilia / tipo de producto, o «Resultados para «…»». «Descargas» vuelve a la página inicial. Empiezan en «Inicio» y la página inicial lleva «Inicio / Descargas» (2026-12-30).

## Atributos

| Atributo | Valores | Notas |
| --- | --- | --- |
| `href-template` | URL con `{slug}` | Ficha de cada producto. Por defecto `/productos/{slug}` (TODO: estructura de URL de la ficha). |
| `contact-href` | URL | «Consultar con un asesor» del aviso sin resultados. Por defecto `/contacto`. |
| `results-href` | URL | Página de resultados del buscador general. Sin él, no se muestra «¿Buscabas un producto? Buscar «…» en todo el sitio» (TODO equipo). |

## Slots

| Slot | Contenido | Notas |
| --- | --- | --- |
| `hero-image` | `<img alt="">` | Foto de fondo del encabezado (decorativa), con velo `color/bg/brand` y la onda de marca (SVG de Figma, dentro del componente). |
| `title` · `lead` | `<h1>` · `<p>` | `role/heading-2` y `role/body` en `color/text/inverse`, centrados; en Mobile, a la izquierda (2026-12-30). |
| `downloads` | `<chint-download-tile layout="horizontal">` | Catálogo general y lista de productos, apenas debajo del buscador. Solo en el estado inicial. TODO (equipo): URL de los archivos. |
| `types-heading` | section/heading | «Explorá por tipo de documento». |
| `families-heading` · `families-empty-heading` | section/heading | El primero en el estado inicial; el segundo («O explorá por familia») en el sin resultados. |
| `faq-heading` · `faq-body` · `faq-link` · `faq` | `<chint-section-heading>` (con `<h2 slot="title">`; también acepta un `<h2>` suelto) · `<p>` · `<a>` · `<chint-faq-item>` | Solo en el estado inicial. Intro (1 parte) + lista (2 partes); apilado por debajo de 1024. |
| `cta` | `<chint-cta-contact>` | En los tres estados. Desde 2026-12-02, el mismo cta/contact de 03 Buscador y resultados. |

## Datos

`src/data/descargas.js`:

- `getDownloadFamilies()`: las familias (Macro_Familia) con productos que tienen descargas, con su cantidad. Detalle de la card: «N productos» (Figma dice «N documentos», pero la base tiene un archivo por producto).
- `searchDownloads({ query, family, subfamily, productType, sort })`: productos para la búsqueda y los niveles, opciones de cada nivel con sus cantidades, la búsqueda sugerida y `view(selección)`.
- `getFichaSheets(skus)` (`productos.js`) y `fichaPdfFile(sheet)` (`ficha-tecnica.js`): los PDF del ZIP.
- Las descargas de cada producto (modal): `getProductDownloads` de `src/data/productos.js`.

## Responsive

- Desktop: familias en 3 columnas; resultados con la columna de filtros (`size/menu-column`).
- Tablet y Mobile (< 1024, 2026-12-30): `<chint-results-toolbar>` como 04 Productos: buscador, Filtros y «Ordenar por» (`?orden=`; en Desktop no hay control y no se aplica), chips, y cantidad con la vista (lista · grilla, `chint:vista`). La grilla son las mismas filas apiladas en 2 columnas (3 en Tablet).
- Tablet (< 1024): familias en 2 columnas; los filtros van en el panel del botón Filtros; preguntas frecuentes apiladas.
- Mobile y Tablet: en el panel nada se aplica hasta «Ver N resultados»; cerrarlo descarta lo elegido (2026-12-30, como 04 Productos y 08 Blog).
- Mobile (≤ 767): una columna; search/bar Compact con el placeholder corto «Código o modelo»; «Explorá por tipo de documento» en una columna, con los seis a la vista (2026-12-30); familias en carrusel con dos cards y el asomo de la tercera; CTA y acciones del aviso apilados.

## Pendientes (TODO)

- Textos (equipo): bajadas de las portadas de familia y de «Todos los documentos»; esta última nombra manuales, certificados y planos que todavía no están en la base.
- Datos: la base solo tiene la ficha técnica. Sin los demás tipos no hay filtros por tipo de documento, formato ni idioma (Figma) ni «Ver las N descargas».
- Figma: el estado con resultados está dibujado a mano (filtros y «Fila de producto — descargas» no son componentes y cambian entre frames); en código se usa el patrón de 04 Productos. Pasar los frames a componentes.
- Figma: las preguntas frecuentes están dibujadas a mano (en código, faq/item) y sin respuestas.
- «Cruce — Accesorios» («¿Buscás un repuesto o accesorio…?», Ver accesorios) no se construye: no hay página de accesorios (los accesorios se ven en la ficha).
- Imagen de cada familia en la base (card/family Leading muestra una miniatura).
- Tokens: velo del encabezado al 55 % (se usa `opacity/scrim`, mismo valor); ancho de 960 del buscador (se usa 2 × `layout/measure-wide`); radio de 6 del aviso (`radius/sm`); gap de 6 de las ideas; paddings y gaps del encabezado escritos a mano.
- URL de la página de resultados del buscador general (`results-href`; provisoria `/productos`, 03 Buscador y resultados).

Cards de tipo de documento (estado inicial): card/family md con un ícono glass (`<chint-icon-glass simple>`, `src/base/icons-glass-sm.js`, 2026-12-30) por tipo, el mismo dibujo que las filas del modal y de la ficha. Orden: Fichas técnicas, Manuales de instalación, Certificados (ícono IRAM), Planos CAD, Catálogos y Folletos.

- TODO (equipo): el aviso de los tipos sin archivos usa lenguaje interno («de la base»); revisarlo antes de publicar.

**Prueba 2026-12-29 · navbar en cápsula:** si la página tiene un `<chint-navbar overlay>`, el componente le pone `overlay=""` (transparente sobre la foto) en el estado inicial y con portada, y `overlay="light"` sin ella (sin resultados). Desde 1024 la foto sube detrás del navbar y el texto baja `layout/navbar-height`.
