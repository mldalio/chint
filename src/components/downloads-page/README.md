# chint-downloads-page

Figma: [05 Descargas · 78:673](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=78-673), propuesta [Unificada con el buscador · 493:348](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=493-348): [Estado inicial · Desktop 1440](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=494-495) · [Con resultados · 1920](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=500-1111) · [Sin resultados · 1920](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=500-1481) · [Estado inicial · Tablet](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=501-1700) · [Estado inicial · Mobile](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=502-2139)

Página Descargas. No es un componente de 00 Componentes: arma las secciones de la pantalla con componentes ya construidos. Los frames viejos de «Group 1» (Descargas y Accesorios por separado) no se usan (decisión 2026-12-02).

## Estados

El estado sale de la URL (`docs/urls.md`):

| Estado | URL | Qué se ve |
| --- | --- | --- |
| Inicial | `/descargas` | Encabezado de búsqueda → catálogo general y lista de productos (download-tile horizontal) → «Explorá por tipo de documento» → «Explorá por familia» (carrusel de cards con foto) → preguntas frecuentes → CTA (2026-12-28). |
| Con resultados | `?q=NXC-25` · `?familia=riel-din` · `&subfamilia=…` · `&producto=…` · `?ver=todos` | Migas y buscador (sin foto) → columna de filtros (en Mobile y Tablet, filter/drawer) + cantidad y lista de filas. «Ver descargas» abre modal/product-downloads. → CTA. |
| Con resultados · por tipo | `?tipo=ficha-tecnica` · `manual` · `certificado` · `plano-cad` · `catalogo` · `folleto` | Fichas técnicas: una fila por documento con «Descargar ficha» y, con familia o búsqueda, «Descargar todas las fichas» (ZIP). Los demás tipos todavía no tienen archivos: «Aún no vienen estos documentos de la base». Escribir el nombre del tipo en el buscador aplica el filtro. |
| Sin resultados | `?q=NXC-25-220X` | Aviso «No encontramos documentos para «…»» con «¿Quisiste decir …?», ideas y acciones → «O explorá por familia» → CTA. |

- La búsqueda del encabezado filtra en el lugar (sin recargar) y guarda `q` en la URL. Elegir una familia (card o filtro) guarda `familia`.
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
    <chint-button slot="action" href="/contacto" show-right-icon>Contactar a un asesor</chint-button>
  </chint-cta-contact>
</chint-downloads-page>
```

> **Fila de resultados (exploración 2026-12-17, sin nodo en Figma; con botón desde 2026-12-18).** Card de línea con miniatura de 120 (`size/thumbnail-lg` × 1,5, sin token; 80 en Mobile), código `role/body-lg-strong` (link a la ficha), descripción `role/body` en `text/secondary` (hasta 2 líneas) y button Secondary md: «Ver descargas» (modal) o «Descargar ficha» con `download`. En modo documento, debajo de la descripción, una pastilla tag/feature con el tipo y el formato («Ficha técnica · PDF»). Sin las pastillas de características del producto.
>
> **Filtros** (2026-12-29): «Tipo de documento» es una lista; Familia y Subfamilia son `field/dropdown` Size=sm siempre visibles (elegir una subfamilia completa la familia) y «Tipo de producto» aparece cuando la subfamilia lo tiene, como en 04 Productos. Etiquetas con el estilo del título de filter/group, una línea entre bloques con 24 px a cada lado. No son filtros aplicados: sin chips ni «Borrar filtros» en la barra.
>
> **Sin «Ordenar por»** (2026-12-29): código A–Z o, con texto buscado, relevancia.
>
> **Descarga en ZIP:** necesita un tipo de documento y una familia o una búsqueda (sin eso serían las fichas de todo el catálogo). Los PDF se generan en el navegador y se juntan con `src/base/zip.js`.

**Migas** (con resultados y sin resultados, 2026-12-29): Descargas / tipo de documento / familia / subfamilia / tipo de producto, o «Resultados para «…»». «Descargas» vuelve a la página inicial; no llevan «Inicio».

## Atributos

| Atributo | Valores | Notas |
| --- | --- | --- |
| `href-template` | URL con `{slug}` | Ficha de cada producto. Por defecto `/productos/{slug}` (TODO: estructura de URL de la ficha). |
| `contact-href` | URL | «Consultar a un asesor» del aviso sin resultados. Por defecto `/contacto`. |
| `results-href` | URL | Página de resultados del buscador general. Sin él, no se muestra «¿Buscabas un producto? Buscar «…» en todo el sitio» (TODO equipo). |

## Slots

| Slot | Contenido | Notas |
| --- | --- | --- |
| `hero-image` | `<img alt="">` | Foto de fondo del encabezado (decorativa), con velo `color/bg/brand` y la onda de marca (SVG de Figma, dentro del componente). |
| `title` · `lead` | `<h1>` · `<p>` | `role/heading-2` y `role/body` en `color/text/inverse`, centrados. |
| `downloads` | `<chint-download-tile layout="horizontal">` | Catálogo general y lista de productos, apenas debajo del buscador. Solo en el estado inicial. TODO (equipo): URL de los archivos. |
| `types-heading` | section/heading | «Explorá por tipo de documento». |
| `families-heading` · `families-empty-heading` | section/heading | El primero en el estado inicial; el segundo («O explorá por familia») en el sin resultados. |
| `faq-heading` · `faq-body` · `faq-link` · `faq` | `<chint-section-heading>` (con `<h2 slot="title">`; también acepta un `<h2>` suelto) · `<p>` · `<a>` · `<chint-faq-item>` | Solo en el estado inicial. Intro (1 parte) + lista (2 partes); apilado por debajo de 1024. |
| `cta` | `<chint-cta-contact>` | En los tres estados. Desde 2026-12-02, el mismo cta/contact de 03 Buscador y resultados. |

## Datos

`src/data/descargas.js`:

- `getDownloadFamilies()`: las familias (Macro_Familia) con productos que tienen descargas, con su cantidad. Detalle de la card: «N productos» (Figma dice «N documentos», pero la base tiene un archivo por producto).
- `searchDownloads({ query, family, subfamily, productType, sort })`: productos para la búsqueda y los niveles, opciones de cada nivel con sus cantidades, la búsqueda sugerida y `view(selección)` (la usa el drawer).
- `getFichaSheets(skus)` (`productos.js`) y `fichaPdfFile(sheet)` (`ficha-tecnica.js`): los PDF del ZIP.
- Las descargas de cada producto (modal): `getProductDownloads` de `src/data/productos.js`.

## Responsive

- Desktop: familias en 3 columnas; resultados con la columna de filtros (`size/menu-column`).
- Tablet (< 1024): familias en 2 columnas; el filtro va en filter/drawer (botón Filtros de results/toolbar); preguntas frecuentes apiladas.
- En el drawer **nada se aplica al tocar una opción** (2026-12-28, como 04 Productos): se elige sobre un borrador y «Ver N resultados» (N de la familia elegida) lo aplica; cerrar con ×, Esc o el velo lo descarta, y «Borrar filtros» vuelve el borrador a «Todos» sin aplicarlo. La columna de Desktop sigue aplicando al instante.
- Mobile (≤ 767): una columna; search/bar Compact con el placeholder corto «Código o modelo»; grilla de card/product de 2 a sangre; solo «Cargar más»; CTA y acciones del aviso apilados.

## Pendientes (TODO)

- Datos: la base solo tiene la ficha técnica. Sin los demás tipos no hay filtros por tipo de documento, formato ni idioma (Figma) ni «Ver las N descargas».
- Figma: el estado con resultados está dibujado a mano (filtros y «Fila de producto — descargas» no son componentes y cambian entre frames); en código se usa el patrón de 04 Productos. Pasar los frames a componentes.
- Figma: las preguntas frecuentes están dibujadas a mano (en código, faq/item) y sin respuestas.
- «Cruce — Accesorios» («¿Buscás un repuesto o accesorio…?», Ver accesorios) no se construye: no hay página de accesorios (los accesorios se ven en la ficha).
- Imagen de cada familia en la base (card/family Leading muestra una miniatura).
- Tokens: velo del encabezado al 55 % (se usa `opacity/scrim`, mismo valor); ancho de 960 del buscador (se usa 2 × `layout/measure-wide`); radio de 6 del aviso (`radius/sm`); gap de 6 de las ideas; paddings y gaps del encabezado escritos a mano.
- URL de la página de resultados del buscador general (`results-href`; provisoria `/productos`, 03 Buscador y resultados).

Cards de tipo de documento (estado inicial): card/family md con un ícono glass (`<chint-icon-glass>`) por tipo. Orden: Fichas técnicas, Manuales de instalación, Certificados (ícono IRAM), Planos CAD, Catálogos y Folletos. **Sin nodo en Figma.**

- TODO (equipo): el aviso de los tipos sin archivos usa lenguaje interno («de la base»); revisarlo antes de publicar.

**Prueba 2026-12-29 · navbar en cápsula:** si la página tiene un `<chint-navbar overlay>`, el componente le pone `overlay=""` (transparente sobre la foto) en el estado inicial y `overlay="light"` con resultados o sin ellos. Desde 1024 la foto sube detrás del navbar y el texto baja `layout/navbar-height`.
