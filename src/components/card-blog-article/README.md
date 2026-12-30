# chint-card-blog-article

Figma: [card/blog-article · 1246:3622](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1246-3622) · Ficha: [doc/card-blog-article](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1548-6714) (página 00 Documentación)

> Card de publicación del blog (video, guía o artículo): imagen o miniatura de video, categoría + tipo, título y fecha/duración. Size=Featured para los destacados de la portada. Toda la card lleva a la publicación; los productos relacionados son links propios. Reemplazaría a card/blog-post cuando se unifique en 00 Componentes.
> — descripción del componente en Figma

```html
<chint-card-blog-article type="video" href="/blog/montar-rele-termico">
  <img slot="image" src="…" alt="">
  <span slot="category">Comando motor</span>
  <span slot="type-label">Video</span>
  <h3 slot="title">Cómo montar un relé térmico NXR-25 debajo del contactor NXC-25</h3>
  <span slot="meta">Mayo 13, 2026 · 6:12 min</span>
</chint-card-blog-article>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Type | `type` | `video` · `article` | `video` | Video agrega el ícono de play (decorativo) sobre la imagen. |
| Size | `size` | `default` · `featured` | `default` | Featured: imagen más ancha (502:300) y más aire; el título es del mismo tamaño que en Default. |
| — | `layout` | `vertical` · `horizontal` | `vertical` | Horizontal (2026-12-30, sin Figma): fila de la vista Lista de 08 Blog, con portada cuadrada a la izquierda, sin caja y con línea inferior `color/border/subtle`. |
| Category | slot `category` | texto | — | En caja normal; la mayúscula la pone el estilo. |
| Type label | slot `type-label` | texto | — | «Video», «Artículo». En mayúsculas por estilo. |
| Title | slot `title` | `<h3>` (o el nivel que corresponda) | — | El encabezado lo escribe la página. |
| Meta | slot `meta` | texto | — | Fecha y duración o tiempo de lectura. Sin dato, no se muestra. |
| — | slot `image` | `<img alt="">` | — | Imagen o miniatura del video, recortada (`object-fit: cover`). |
| — | `href` | URL | — | Publicación. El link está en el título y cubre toda la card. |

## Comportamiento

- Título: máximo 3 líneas (ideal 2), con «…» si se pasa (`line-clamp`). La fecha va pegada al pie de la card, así que en una fila de cards queda alineada aunque los títulos tengan 2 o 3 líneas.
- Video: play translúcido con desenfoque sobre la portada, sin filtro encima: la foto ya viene en la paleta de la marca (2026-12-28). El detalle del artículo hace lo mismo.
- Portadas (provisorias, `demo/assets/blog/portadas/`, generadas con `scripts/portadas-blog.mjs`), según el tipo de publicación: **video**, foto realista en grises y neutros, con el azul de marca solo como detalle (hoy de ejemplo, generadas con IA, `demo/assets/blog/fotos/`); **artículo**, fondo claro `bg/accent-subtle` (`bg/brand-subtle` queda para indicar acción) con grilla de líneas y halo; **guía**, degradé azul oscuro con la misma grilla. En artículos y guías el producto va centrado y todos ocupan la misma superficie. Proporción 323:190.
- Toda la card es clickeable: el link del título se estira sobre la card (`::after`). Los productos relacionados no van en la card: se muestran dentro del artículo (2026-12-22).
- Foco: el anillo estándar rodea toda la card cuando el foco está en el título.

## Tokens

- Card (2026-12-28): sin línea, `color/bg/soft`, `radius/xl`. Sobre bandas grises la sección la pide en `color/bg/page` con `--chint-card-blog-article-background` (y la etiqueta con `--chint-card-blog-article-tag-background`).
- Media: proporción 323:190 (Default) · 502:300 (Featured); sin imagen, `color/bg/subtle`. Play `size/play` con círculo `color/bg/page` al 60 % con desenfoque y triángulo `color/icon/default`.
- Contenido: padding `space/padding/xl` · `space/padding/lg`; gap `space/gap/md` (Featured `space/gap/xl`). Encabezado gap `space/gap/md`; fila de meta `space/gap/lg`; etiquetas `space/gap/sm`, título y fecha `space/gap/md`.
- Categoría (familia): píldora como tag/feature: relleno `color/bg/page` (`bg/soft` sobre card blanca) y borde interno `color/border/subtle` de 1 px, `radius/full`, padding `space/padding/xs` · `sm-md`, `role/label-strong` (bold) en `color/text/secondary`, en mayúsculas por estilo (palabras de 12 px: en Book no se leían). Tipo `role/label-strong` (bold) en `color/text/tertiary` (2026-12-30; `text/muted` no llegaba a AA) y en mayúsculas por estilo; Meta `role/label-lg` (14/16) en `color/text/tertiary`, siempre debajo del título (también en Featured). Categoría y tipo van en mayúsculas por estilo; el dato va en caja normal.
- Título en bold y del mismo tamaño en Default y Featured: `role/body-lg-strong-tight` (18/24) en `color/text/primary`.

## Pendientes (TODO)

- Proporciones de imagen (DESIGN.md §5): se usan las de Figma.
- Hover (solo en código, Figma no lo tiene): el borde de la card pasa a `color/border/brand`.
