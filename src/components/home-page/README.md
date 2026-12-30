# chint-home-page

Figma: [01 Home · 20:2](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=20-2), frame [Home — Desktop 2561 · 577:1679](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=577-1679)

Página de inicio. No es un componente de 00 Componentes: arma las secciones con componentes ya construidos. navbar y footer van en la página.

Orden (2026-12-28): hero → Destacados (recuadro del ancho de la portada) → (Categorías, «Explorá por familia», oculta desde 2026-12-29: `MOSTRAR_CATEGORIAS` en `home-page.js`) → Soluciones (prueba) → Sobre CHINT (recuadro gris) → Descargas → Preguntas frecuentes (banda gris) → Blog → Newsletter.

```html
<chint-home-page href-template="/productos/{slug}">
  <h1 slot="title">CHINT Argentina</h1>
  <img slot="slides" src="…" alt="…">
  <chint-section-heading slot="featured-heading" size="lg"><h2 slot="title">Productos destacados</h2></chint-section-heading>
  <chint-world-map slot="about-map"></chint-world-map>
  <chint-section-heading slot="about-title" size="lg"><h2 slot="title">CHINT en Argentina, de la mano de Coresa Group</h2></chint-section-heading>
  <p slot="about-body">Fundada en 1984, CHINT tiene presencia en más de 140 países. En Argentina, Coresa Group es el representante exclusivo de la marca.</p>
  <chint-button slot="about-action" size="lg" href="/nosotros">Conocé más</chint-button>
  <chint-section-heading slot="articles-heading" size="lg" show-link href="/blog"><h2 slot="title">Blog</h2></chint-section-heading>
  <chint-card-blog-article slot="articles" …>…</chint-card-blog-article>
  <chint-section-heading slot="downloads-heading" size="lg"><h2 slot="title">Accesos rápidos</h2></chint-section-heading>
  <chint-card-download slot="downloads" …>…</chint-card-download>
  <chint-section-heading slot="faq-heading" size="lg"><h2 slot="title">Preguntas frecuentes</h2></chint-section-heading>
  <p slot="faq-body">¿No encontrás lo que buscás? Escribinos y te ayudamos.</p>
  <chint-button slot="faq-link" type="tertiary" href="/contacto" show-right-icon right-icon="arrow-up-right">Ir a Contacto</chint-button>
  <chint-faq-item slot="faq">…</chint-faq-item>
  <img slot="newsletter-image" src="…" alt="">
  <h2 slot="newsletter-title">Suscribite al newsletter</h2>
  <p slot="newsletter-text">Recibí lanzamientos, novedades y fichas técnicas de CHINT.</p>
</chint-home-page>
```

## Atributos

| Atributo | Valores | Notas |
| --- | --- | --- |
| `href-template` | URL con `{slug}` | Ficha de cada producto. Por defecto `/productos/{slug}`. |

## Slots

| Slot | Contenido | Notas |
| --- | --- | --- |
| `title` | `<h1>` | El hero no muestra título: el h1 queda oculto a la vista (como 07 Nosotros). |
| `slides` | `<img alt="…">` (una por diapositiva) | Carrusel a sangre con carousel/arrow (Desktop y Tablet) y carousel/dot encima. Se desliza con el dedo; las flechas dan la vuelta. Avanza solo cada 5 s (se pausa con hover, foco o pestaña oculta; con `prefers-reduced-motion` no avanza). |
| `featured-heading` | `<chint-section-heading size="lg">` con `<h2 slot="title">` | Título de Destacados, en la columna izquierda con la bajada y las flechas (prueba 2026-12-28). |
| `featured-body` | `<p>` | Bajada de Destacados (TODO equipo: texto definitivo). |
| `sectors-heading` · `sector-*-image` · `sector-*-title` · `sector-*-body` · `sector-*-links` | section/heading · `<img>` · `<h3>` · `<p>` · `<a>` | Prueba 2026-12-22, sin nodo en Figma. Tres paneles: Hogar, Industria, Automatización. Fotos a todo el ancho de la pantalla; el título queda en el margen. Cerrado: foto con título y bajada. Hover o foco: el panel se ensancha al costado, tapa la foto, marca los bordes de arriba y abajo y muestra las macrofamilias. TODO (equipo): cuáles van en cada panel. Imágenes, bajadas y links provisorios. |
| `about-map` · `about-title` · `about-body` · `about-action` | `<chint-world-map>` · `<chint-section-heading size="lg">` con el `<h2>` · `<p>` · `<chint-button size="lg">` | Prueba, sin nodo en Figma (2026-12-28): título (section/heading size=lg, con el acento), texto y botón a la izquierda; mapa a la derecha, sin marco. Por debajo de 1200 el mapa pasa abajo. |
| `articles-heading` · `articles` | section/heading · card/blog-article | 3 · 2 · 1 columnas. |
| `downloads-heading` · `downloads` | section/heading · card/download | «Accesos rápidos» (2026-12-21), justo debajo de Destacados: banda `color/bg/subtle`, 3 · 2 · 1 columnas. Catálogo general y Lista de precios abren un PDF en pestaña nueva (button Secondary con `arrow-up-right`); Centro de descargas lleva a `/descargas` (`arrow-right`). URLs de los PDF y textos de las descripciones provisorios (`TODO`). |
| `faq-heading` · `faq-body` · `faq-link` · `faq` | como 05 Descargas | Intro + faq/item; apilado por debajo de 1024. |
| `newsletter-image` · `newsletter-title` · `newsletter-text` | `<img>` · `<h2>` · `<p>` | El formulario lo arma el componente. |

Las secciones opcionales (hero, Sobre CHINT, Blog, Descargas, Preguntas frecuentes, Newsletter) no se muestran si su slot principal llega vacío.

## Newsletter

- Campo email (placeholder «Tu email») + button Secondary md «Suscribirme» + honeypot oculto.
- Valida el email en el componente (`aria-invalid` y mensaje en una región `role="status"` siempre presente).
- Envía `POST` JSON `{ email, source: "home" }` a `config.newsletterEndpoint` (`src/config.js`). TODO (equipo): destino. Sin destino, el envío falla y muestra el aviso de error.
- Mientras envía: formulario `aria-busy` y botón deshabilitado.

## Datos

- Destacados: `getFeaturedCards()` de `src/data/productos.js`: los productos con `destacado` en Typesense, de menor a mayor. Sin ninguno, la sección no se muestra. Con `nuevo`, la card lleva la etiqueta «Nuevo».
- Categorías: `getMenuFamilies()` de `src/data/familias.js` (las categorías del mega menú) con `image` provisoria (`demo/fixtures/imagenes-categorias.json`).

## Responsive

- Desktop: categorías en 4 columnas; blog y descargas en 3; Destacados 5 por página. El carrusel de Destacados avanza solo cada 5 s.
- Tablet (< 1024): categorías, blog y descargas en 2; preguntas frecuentes y newsletter apilados.
- Mobile (≤ 767): blog y descargas en 1 (categorías siguen en 2); hero sin flechas; formulario a todo el ancho.

## Pendientes (TODO)

- Figma: el hero usa hero/slide, hero/flecha y hero/punto, que no están en 00 Componentes; en código, carousel/arrow y carousel/dot. Sin frame Mobile ni Tablet de la Home.
- Figma: las cards de Destacados están dibujadas a mano con «Descargas» y «Producto»; en código card/product sin botones (2026-12-21): la imagen lleva a la ficha.
- Figma: el botón «Conocé más» del banner era un stand-in (en código button Primary lg). La prueba 2026-12-22 reemplaza el banner por una sección con imagen al costado; no está en Figma.
- Figma: newsletter dibujado a mano: velo azul al 88 % (se usa `color/bg/brand` a `opacity/pressed`), filete superior de 7 en #50c8ff (se usa `color/bg/accent` de `size/accent-width`), campo de 380 × 46 con radio 6 sin componente de campo de texto. Mensajes de validación, enviado y error sin diseño (textos provisorios).
- Figma: las cards de Descargas muestran imagen placeholder; en código card/download Media=Icon (`book-open`, `file-text`). La tercera card repite la segunda: no se usa.
- Tokens: alto del hero (547 en Home — Desktop 2562, se usa la proporción 1440:547). La imagen de Sobre CHINT usa la proporción 560:480 de Coresa Group en Nosotros (TODO: sin token).
- Datos: imagen de cada categoría, nombres visibles de Automatismo y Cargador de auto eléctrico (llegan en mayúsculas de la base), URL del catálogo general, respuestas de las preguntas frecuentes, destino del newsletter.
- Imagen del hero de la demo pesada (2,6 MB): comprimir antes de subirla a Webflow.
