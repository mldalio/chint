# chint-home-page

Figma: [01 Home · 20:2](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=20-2), frame [Home — Desktop 2561 · 577:1679](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=577-1679)

Página de inicio. No es un componente de 00 Componentes: arma las secciones con componentes ya construidos. navbar y footer van en la página.

Orden: hero → Destacados → Categorías → Sobre CHINT → Blog → Descargas → Preguntas frecuentes → Newsletter.

```html
<chint-home-page featured="nxc-09-24v-50hz nxb-63-1p-c1-6ka …" featured-href="/productos" href-template="/productos/{slug}">
  <h1 slot="title">CHINT Argentina</h1>
  <img slot="slides" src="…" alt="…">
  <h2 slot="featured-heading">Destacados</h2>
  <chint-section-heading slot="categories-heading" show-link href="/productos"><h2 slot="title">Categorías</h2></chint-section-heading>
  <img slot="about-image" src="…" alt="">
  <p slot="about-eyebrow">Sobre CHINT</p>
  <h2 slot="about-title">CHINT en Argentina, de la mano de Coresa Group</h2>
  <p slot="about-body">Representante exclusivo de la marca en el país. Conocé toda la línea de productos.</p>
  <chint-button slot="about-action" size="lg" href="/nosotros">Conocé más</chint-button>
  <chint-section-heading slot="articles-heading" show-link href="/blog"><h2 slot="title">Blog</h2></chint-section-heading>
  <chint-card-blog-article slot="articles" …>…</chint-card-blog-article>
  <chint-section-heading slot="downloads-heading" show-link href="/descargas"><h2 slot="title">Descargas</h2><span slot="link">Ver todas las descargas</span></chint-section-heading>
  <chint-card-download slot="downloads" …>…</chint-card-download>
  <h2 slot="faq-heading">Preguntas frecuentes</h2>
  <p slot="faq-body">¿No encontrás lo que buscás? Escribinos y te ayudamos.</p>
  <a slot="faq-link" href="/contacto">Ir a Contacto →</a>
  <chint-faq-item slot="faq">…</chint-faq-item>
  <img slot="newsletter-image" src="…" alt="">
  <h2 slot="newsletter-title">Suscribite al newsletter</h2>
  <p slot="newsletter-text">Recibí lanzamientos, novedades y fichas técnicas de CHINT.</p>
</chint-home-page>
```

## Atributos

| Atributo | Valores | Notas |
| --- | --- | --- |
| `featured` | slugs separados por espacio | Productos de Destacados, en ese orden. Sin productos, la sección no se muestra. TODO (equipo): de dónde sale la lista. |
| `featured-href` | URL | «Ver todos» de Destacados. Sin él, no se muestra. |
| `href-template` | URL con `{slug}` | Ficha de cada producto. Por defecto `/productos/{slug}`. |

## Slots

| Slot | Contenido | Notas |
| --- | --- | --- |
| `title` | `<h1>` | El hero no muestra título: el h1 queda oculto a la vista (como 07 Nosotros). |
| `slides` | `<img alt="…">` (una por diapositiva) | Carrusel a sangre con carousel/arrow (Desktop y Tablet) y carousel/dot encima. Se desliza con el dedo; las flechas dan la vuelta. |
| `featured-heading` | `<h2>` | Título de section/related-products (banda blanca). |
| `categories-heading` | section/heading | Las cards (card/category) las arma el componente con `getMenuFamilies`. |
| `about-image` · `about-eyebrow` · `about-title` · `about-body` · `about-action` | `<img>` · `<p>` · `<h2>` · `<p>` · `<chint-button size="lg">` | Banner con velo oscuro y texto en `color/text/inverse`. |
| `articles-heading` · `articles` | section/heading · card/blog-article | 3 · 2 · 1 columnas. |
| `downloads-heading` · `downloads` | section/heading · card/download | Banda `color/bg/subtle`, 3 · 2 · 1 columnas. |
| `faq-heading` · `faq-body` · `faq-link` · `faq` | como 05 Descargas | Intro + faq/item; apilado por debajo de 1024. |
| `newsletter-image` · `newsletter-title` · `newsletter-text` | `<img>` · `<h2>` · `<p>` | El formulario lo arma el componente. |

Las secciones opcionales (hero, Sobre CHINT, Blog, Descargas, Preguntas frecuentes, Newsletter) no se muestran si su slot principal llega vacío.

## Newsletter

- Campo email (placeholder «Tu email») + button Secondary md «Suscribirme» + honeypot oculto.
- Valida el email en el componente (`aria-invalid` y mensaje en una región `role="status"` siempre presente).
- Envía `POST` JSON `{ email, source: "home" }` a `config.newsletterEndpoint` (`src/config.js`). TODO (equipo): destino. Sin destino, el envío falla y muestra el aviso de error.
- Mientras envía: formulario `aria-busy` y botón deshabilitado.

## Datos

- Destacados: `getProductCards(slugs)` de `src/data/productos.js`.
- Categorías: `getMenuFamilies()` de `src/data/familias.js` (las categorías del mega menú) con `image` provisoria (`demo/fixtures/imagenes-categorias.json`).

## Responsive

- Desktop: categorías en 4 columnas; blog y descargas en 3; Destacados 5 por página.
- Tablet (< 1024): categorías, blog y descargas en 2; preguntas frecuentes y newsletter apilados.
- Mobile (≤ 767): blog y descargas en 1 (categorías siguen en 2); hero sin flechas; formulario a todo el ancho.

## Pendientes (TODO)

- Figma: el hero usa hero/slide, hero/flecha y hero/punto, que no están en 00 Componentes; en código, carousel/arrow y carousel/dot. Sin frame Mobile ni Tablet de la Home.
- Figma: las cards de Destacados están dibujadas a mano con «Descargas» y «Producto»; en código card/product como en la ficha (solo «Ver producto»: a 5 por página no entran dos botones).
- Figma: el botón «Conocé más» es un stand-in (en código button Primary lg) y el banner usa la fuente CHINTinno Sans; velo negro 72 % → 35 % → 0 sin token (se usa `color/bg/inverse` a `opacity/pressed` y `opacity/scrim`).
- Figma: newsletter dibujado a mano: velo azul al 88 % (se usa `color/bg/brand` a `opacity/pressed`), filete superior de 7 en #50c8ff (se usa `color/bg/accent` de `size/accent-width`), campo de 380 × 46 con radio 6 sin componente de campo de texto. Mensajes de validación, enviado y error sin diseño (textos provisorios).
- Figma: las cards de Descargas muestran imagen placeholder; en código card/download Media=Icon (`book-open`, `file-text`). La tercera card repite la segunda: no se usa.
- Tokens: alto del hero (471, se usa la proporción 1440:471), alto del banner (400) y ancho del texto (560).
- Datos: lista de destacados, imagen de cada categoría, nombres visibles de Automatismo y Cargador de auto eléctrico (llegan en mayúsculas de la base), URL del catálogo general, respuestas de las preguntas frecuentes, destino del newsletter.
- Imagen del hero de la demo pesada (2,6 MB): comprimir antes de subirla a Webflow.
