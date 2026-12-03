# chint-card-category

Figma: [card/category · 573:1124](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=573-1124) (actualizado el 2026-12-02 como las cards de Categorías de 01 Home)

> Card de categoría de producto: imagen, nombre y «Ver productos ›». Toda la card es el link a la categoría. Se usa en Categorías de 01 Home (4 columnas en Desktop).
> — descripción del componente en Figma

```html
<chint-card-category href="/productos/riel-din">
  <img slot="image" src="…" alt="">
  Riel DIN
</chint-card-category>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Title | contenido (slot por defecto) | texto | — | Nombre de la categoría. |
| image | slot `image` | `<img alt="">` | — | Foto entera (`contain`). Sin imagen, o si la URL no carga, se ve placeholder/image sobre `color/bg/brand-subtle`. |
| link | slot `link` | texto | «Ver productos ›» | Texto de Figma. |
| — | `href`, `target` | URL | — | Toda la card es un `<a>`. |

## Tokens

- Card `color/bg/page`, borde `border/default` en `color/border/subtle`, `radius/xl`, `elevation/card`; padding `space/padding/lg`, gap `space/gap/md`.
- Imagen `radius/sm`; placeholder `color/icon/brand` a `opacity/placeholder`.
- Título `role/body-xl-strong` en `color/text/primary`; link `role/body-strong` en `color/text/link` (Hover `color/text/link-hover` subrayado).

## Pendientes (TODO)

- Token: alto de la imagen de 200 (en código 2,5 × `size/thumbnail-lg`).
- Figma: sin estado Hover (en código el link se subraya, como search).
- Datos: imagen de cada categoría en la base (hoy provisoria en `demo/fixtures/imagenes-categorias.json`).
