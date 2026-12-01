# chint-card-blog-article

Figma: [card/blog-article · 1246:3622](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1246-3622) · Ficha: [doc/card-blog-article](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1548-6714) (página 00 Documentación)

> Card de publicación del blog (video, guía o artículo): imagen o miniatura de video, categoría + tipo, título, fecha/duración y hasta 3 productos relacionados como links. Size=Featured para los destacados de la portada. Toda la card lleva a la publicación; los productos relacionados son links propios. Reemplazaría a card/blog-post cuando se unifique en 00 Componentes.
> — descripción del componente en Figma

```html
<chint-card-blog-article type="video" href="/blog/montar-rele-termico" show-products>
  <img slot="image" src="…" alt="">
  <span slot="category">Comando motor</span>
  <span slot="type-label">Video</span>
  <h3 slot="title">Cómo montar un relé térmico NXR-25 debajo del contactor NXC-25</h3>
  <span slot="meta">Mayo 13, 2026 · 6:12 min</span>
  <span slot="products-label">Productos relacionados (3)</span>
  <a slot="products" href="/productos/…">Interruptor NXM-125S</a>
  <a slot="products" href="/productos/…">Manija rotativa ERH-M1</a>
  <a slot="products" href="/productos/…">Contactos auxiliares AX</a>
</chint-card-blog-article>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Type | `type` | `video` · `article` | `video` | Video agrega el ícono de play (decorativo) sobre la imagen. |
| Size | `size` | `default` · `featured` | `default` | Featured: título `role/heading-3` y Meta a la derecha de las etiquetas. |
| Category | slot `category` | texto | — | En caja normal; la mayúscula la pone el estilo. |
| Type label | slot `type-label` | texto | — | «Video», «Artículo». En mayúsculas por estilo. |
| Title | slot `title` | `<h3>` (o el nivel que corresponda) | — | El encabezado lo escribe la página. |
| Meta | slot `meta` | texto | — | Fecha y duración o tiempo de lectura. Sin dato, no se muestra. |
| Show products | `show-products` | booleano | **apagado** | En Figma viene activado. |
| Products label | slot `products-label` | texto | — | «Productos relacionados (3)». En mayúsculas por estilo. |
| Product 1–3 · Show product 2–3 | `<a slot="products">` | links | — | Uno por producto (Figma muestra hasta 3). |
| — | slot `image` | `<img alt="">` | — | Imagen o miniatura del video, recortada (`object-fit: cover`). |
| — | `href` | URL | — | Publicación. El link está en el título y cubre toda la card. |

## Comportamiento

- Toda la card es clickeable: el link del título se estira sobre la card (`::after`). Los productos relacionados quedan por encima con sus propios links, así no hay links anidados.
- Foco: el anillo estándar rodea toda la card cuando el foco está en el título; cada producto tiene su propio anillo.
- Default: los productos van al pie de la card (las cards de una fila quedan con el mismo alto).

## Tokens

- Card: `color/bg/page`, borde `border/default` en `color/border/subtle`, `radius/xl`.
- Media: proporción 323:190 (Default) · 502:300 (Featured); sin imagen, `color/bg/subtle`. Play `size/play` con círculo `color/bg/page` y triángulo `color/icon/default`.
- Contenido: padding `space/padding/xl` · `space/padding/lg`; gap `space/gap/md` (Featured `space/gap/xl`). Encabezado gap `space/gap/md`; fila de meta `space/gap/lg`; etiquetas y textos `space/gap/sm`.
- Categoría: chip `color/bg/subtle`, `radius/sm`, padding `space/padding/xs` · `sm`, `role/label` en `color/text/primary`. Tipo y Meta `role/label` en `color/text/tertiary`.
- Título `role/body-lg` (Featured `role/heading-3`) en `color/text/primary`.
- Productos: gap `space/gap/sm-md`; etiqueta `role/label-strong` en `color/text/tertiary`; links `role/label-lg` subrayados en `color/text/primary`, con gap `space/gap/sm` y separador `border/default` en `color/border/subtle`.

## Pendientes (TODO)

- Proporciones de imagen (DESIGN.md §5): se usan las de Figma.
- Sin Hover en Figma (ni de la card ni de los links de productos).
