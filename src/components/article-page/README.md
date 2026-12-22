# chint-article-page

Figma: [Blog - Viewports · 1234:32179](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1234-32179) (08 Blog), Detalle de artículo. Frames: 1440 `1067:28881` · 1920 `1247:4199` · 2560 `1247:4962` · 768 `1248:6180` · 390 `1248:7209`.

```html
<chint-article-page video-href="https://youtube.com/…">
  <chint-breadcrumbs slot="breadcrumbs">…</chint-breadcrumbs>
  <h1 slot="title">…</h1>
  <span slot="category">Comando de motor</span> <span slot="type">Guía</span> <span slot="meta">12 min · 3 dic 2026</span>
  <img slot="author-image" alt=""> <span slot="author-name">…</span> <span slot="author-meta">…</span>
  <img slot="media" alt="…"> <span slot="duration">12:45</span> <span slot="caption">…</span>
  <span slot="summary-title">En resumen</span> <ul slot="summary" role="list"><chint-list-check-item>…</chint-list-check-item></ul>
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
- Layout (2026-12-22): encabezado claro (migas, h1, categoría, tipo, meta, autor y Compartir) y debajo dos columnas: contenido (media, «En resumen», cuerpo) y sidebar. Se quitó la banda oscura y el hero alto: la media va en la columna del contenido.
- Video y artículo son la misma página: lo que cambia es `video-href` (la media pasa a ser el video con play y duración). Para quien no quiere ver o leer todo, el slot `summary` («En resumen») lista lo esencial; se puede extraer del propio video (capítulos o transcripción) y es opcional.
- Sidebar fija: desde 1024 queda pegada debajo del navbar (`position: sticky`) mientras corre el contenido. Siempre arriba y hasta el borde de abajo de la pantalla: lo último (la asesoría) puede quedar cortado. Scrollea por dentro, sin barra visible, acompañando al scroll de la página: al terminar el contenido del documento ya se recorrió entera. Con el mouse encima también se puede scrollear a mano. Los ítems del índice son links con hover.
- Compartir: un solo botón de ícono (`share-2`) que abre un menú de 3 opciones (copiar enlace, correo, WhatsApp), igual que product/media.
- Media: 16:9 (`demo/assets/blog/portadas/<id>-wide.png`, 1280 × 720). Con `video-href` de YouTube (`watch?v=`, `youtu.be/` o `/embed/`), el clic reproduce el video en el lugar (iframe `youtube-nocookie`, autoplay, `title` «Reproductor de video»). Con otra URL, el link abre el video aparte.
- Índice «En este artículo»: «Introducción» + un article/toc-item por cada h2 del cuerpo (ids `chint-<slug>` si faltan); scroll spy marca la sección visible. Con menos de 2 ítems no se muestra.
- Por debajo de 1024 la sidebar va debajo del contenido; relacionados 3 · 2 · 1.

## Pendientes (TODO)

- Fuente de datos. Frames en hex sin variables; título de 1000, contenido de 880, play de 90 y categoría/tipo de 11 px sin token ni rol. Layout nuevo del detalle (encabezado claro, media en columna, sidebar fija y «En resumen») sin diseño en Figma. Sin story en Storybook. «Ver todo el blog» dibujado a mano (en código button Secondary).
