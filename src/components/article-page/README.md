# chint-article-page

Figma: [Blog - Viewports · 1234:32179](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1234-32179) (08 Blog), Detalle de artículo. Frames: 1440 `1067:28881` · 1920 `1247:4199` · 2560 `1247:4962` · 768 `1248:6180` · 390 `1248:7209`.

```html
<chint-article-page video-href="https://youtube.com/…">
  <chint-breadcrumbs slot="breadcrumbs">…</chint-breadcrumbs>
  <h1 slot="title">…</h1>
  <span slot="category">Comando de motor</span> <span slot="type">Guía</span> <span slot="meta">12 min · 3 dic 2026</span>
  <img slot="author-image" alt=""> <span slot="author-name">…</span> <span slot="author-meta">…</span>
  <img slot="media" alt="…"> <span slot="duration">12:45</span> <span slot="caption">…</span>
  <div slot="body"><p>…</p><h2>Materiales necesarios</h2><ul role="list"><chint-list-check-item>…</chint-list-check-item></ul>…</div>
  <h2 slot="products-label">Productos en este artículo</h2>
  <chint-product-mini-card slot="products" href="…">…</chint-product-mini-card>
  <chint-cta-advisor slot="cta">…</chint-cta-advisor>
  <chint-section-heading slot="related-heading" show-link href="/blog"><h2 slot="title">Artículos relacionados</h2><span slot="link">Ver todo el blog</span></chint-section-heading>
  <p slot="related-lead">…</p>
  <chint-card-blog-article slot="related">…</chint-card-blog-article>
</chint-article-page>
```

## Comportamiento

- Las partes vacías no se muestran (sin texto de respaldo).
- Compartir: copiar enlace (aviso «Enlace copiado» en una región `aria-live`), correo y WhatsApp con el h1 y la URL.
- Banda oscura (2026-12-22): encabezado y media principal van sobre `color/bg/inverse` con el brillo de marca de las portadas (`color/bg/brand` y `color/bg/accent` difusos) y una trama de líneas suave; texto en `text/inverse`, categoría en píldora con velo claro (`opacity/overlay-*`). Las migas quedan arriba, sobre fondo claro.
- Media: la portada va a 1360:640 (`demo/assets/blog/portadas/<id>-wide.png`). Con `video-href` de YouTube (`watch?v=`, `youtu.be/` o `/embed/`), el clic reproduce el video en el lugar (iframe `youtube-nocookie`, autoplay, `title` «Reproductor de video»). Con otra URL, el link abre el video aparte.
- Índice «En este artículo»: «Introducción» + un article/toc-item por cada h2 del cuerpo (ids `chint-<slug>` si faltan); scroll spy marca la sección visible. Con menos de 2 ítems no se muestra.
- Por debajo de 1024 la sidebar va debajo del contenido; relacionados 3 · 2 · 1.

## Pendientes (TODO)

- Fuente de datos. Frames en hex sin variables; título de 1000, contenido de 880, play de 90 y categoría/tipo de 11 px sin token ni rol. Sidebar fija al desplazar sin definir. Banda oscura del detalle sin diseño en Figma. «Ver todo el blog» dibujado a mano (en código button Secondary).
