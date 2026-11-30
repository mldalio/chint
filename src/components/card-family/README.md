# chint-card-family

Figma: [card/family · 625:3121](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=625-3121) · Ficha: `TODO` (doc/card-family en la página 00 Documentación)

> Card de familia/categoría. Size sm: mega menú (listas densas). Size md: secciones «Explorar por familia» (Descargas, Blog). Estilo base: cards del Blog (radio 24/16, padding generoso).
> — descripción del componente en Figma

```html
<chint-card-family href="/productos/riel-din/termomagneticas" show-image show-arrow>
  Termomagnéticas
  <span slot="detail">48 productos</span>
  <img slot="image" src="…" alt="">
</chint-card-family>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Title | contenido (slot por defecto) | texto | — | De los datos. |
| Detail | slot `detail` | texto | — | Si no llega, la línea no se muestra. |
| Size | `size` | `sm` · `md` | `sm` | sm en el mega menú; md en «Explorar por familia». |
| Layout | `layout` | `trailing` · `leading` | `trailing` | Imagen al final o al principio. |
| Show image | `show-image` + slot `image` | booleano | apagado | En Figma viene encendido. Si no llega imagen, no se dibuja el recuadro. |
| Show arrow | `show-arrow` | booleano | apagado | En Figma viene encendido. |
| State=Hover | — | — | — | `:hover`. |
| — | `href`, `target` | | | Toda la card es un `<a>`. |

## Tokens

- Fondo `color/bg/page`, `radius/xl`, borde `border/default` (sm: del color del fondo; md: `color/border/subtle`). Hover: borde `gradient/brand-vertical` y título en `color/text/brand`.
- sm: padding `space/padding/md` (derecho `space/padding/sm-md`), imagen `size/thumbnail-lg`, título `role/body-strong`, flecha `icon/sm`.
- md: padding `space/padding/lg`, gap `space/gap/md`, imagen `size/thumbnail`, título `role/body-lg-strong`, flecha `icon/md`.
- Detalle `role/body-sm` en `color/text/secondary`. Imagen sobre `color/bg/muted` con `radius/sm`, `object-fit: cover`.

## Pendientes (TODO)

- Figma: las descripciones de cada variante nombran estilos «previstos» (`role/body-xl-strong`, `role/body`) que no son los que usan (`role/body-lg-strong`, `role/body-sm`). Manda el estilo aplicado.
