# chint-blog-page

Figma: [Blog - Viewports · 1234:32179](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1234-32179) (08 Blog). Frames: 1440 `1067:28520` · 1920 `1247:3725` · 2560 `1247:4473` · 768 `1248:5611` · 390 `1248:6621`.

Listado del blog. Las publicaciones llegan como `<chint-card-blog-article>` en el HTML de la página (indexables); el componente filtra, cuenta y pagina.

```html
<chint-blog-page>
  <h1 slot="title">Blog</h1>
  <p slot="lead">Guías, videos y notas técnicas…</p>
  <chint-card-blog-article slot="posts" data-chint-type="video" data-chint-family="comando-motor" data-chint-featured href="/blog/…">…</chint-card-blog-article>
  <chint-section-heading slot="families-heading"><h2 slot="title">Explorar por familia</h2></chint-section-heading>
  <p slot="families-lead">…</p>
</chint-blog-page>
```

## Slots y atributos

| Slot / atributo | Qué |
| --- | --- |
| `title` (h1), `lead` | Encabezado. Sin migas (2026-12-16). |
| `posts` | Cards de publicación. `data-chint-type`: `article` · `video` · `guide`; `data-chint-family`: slug de Macro_Familia; `data-chint-featured`: destacada (Size=Featured arriba, solo sin filtros). |
| `families-heading`, `families-lead` | Banda «Explorar por familia» (card/family md Leading con nombre e imagen de `src/data/familias.js`; solo familias con publicaciones). |

## Comportamiento

- Filtros de selección única (filter/option Control=None): Tipo de contenido y Familia, con cantidades según los demás filtros; las opciones sin resultados quedan deshabilitadas. El buscador filtra por el texto de las cards.
- Estado en la URL: `?tipo=`, `?familia=`, `?q=`. De a 9 publicaciones con «Ver más».
- Por debajo de 1024: buscador + botón Filtros que abre `<chint-filter-drawer>`; grilla de 2 columnas (1 en Mobile). En el drawer nada se aplica al tocar una opción (2026-12-28, como 04 Productos): «Ver N resultados» aplica el borrador; cerrar con ×, Esc o el velo lo descarta y «Borrar filtros» lo vacía sin aplicarlo.

## Pendientes (TODO)

- Fuente de datos del blog. Frames en hex sin variables; columna de 272, bajada de 560 y paddings de 56 · 120 sin token (`size/menu-column`, `layout/measure-wide`, `space/section/*`). «Ver más» dibujado a mano (en código button Secondary). El buscador de la columna lleva la sombra de search/bar; en Figma no.
