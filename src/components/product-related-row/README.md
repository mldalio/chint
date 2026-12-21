# chint-product-related-row

Figma: [product/related-row · 757:114](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=757-114) · Ficha: [doc/product-related-row](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1425-4751) (página 00 Documentación)

> Fila de repuesto, accesorio o complemento dentro de un grupo. Title = nombre comercial, Detail = dato clave + código. Usar Image=No photo cuando no hay foto del producto. El área de clic es solo la acción: el botón "Ver" (con su Hover, Pressed y Focus de button Secondary) o la flecha. La fila y el nombre no son clickeables (desde 2026-12-01).
> Show arrow / Show button: la fila puede terminar en un botón o en una flecha (la flecha es el link; usado en resultados de búsqueda).
> — descripción del componente en Figma

```html
<chint-product-related-row href="/productos/njmc1-16-1p-ac230v" show-button>
  <img slot="image" src="https://s3.coresagroup.com/CHINT/B2B/657077.png" alt="">
  Telerruptor DIN 16 A 1P
  <span slot="detail">Bobina 230 VCA · NJMC1-16/1P AC230V</span>
</chint-product-related-row>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Title | contenido (slot por defecto) | texto | — | Nombre comercial. Es texto (no link); suma al nombre accesible del botón. |
| Detail | slot `detail` | texto | — | Dato clave + código. |
| Image (Photo · No photo) | slot `image` | `<img alt="">` | — | Sin imagen se dibuja placeholder/image (No photo). El `alt` va vacío: el nombre ya está en el link. |
| Show button | `show-button` | booleano | **apagado** | En Figma viene activado. Botón «Ver» (button Secondary md con flecha). Texto por slot `action-label` (por defecto «Ver»). En Mobile (≤ 767) se muestra la flecha en su lugar. |
| Show arrow | `show-arrow` | booleano | apagado | Flecha `arrow-right` (icon/md) en `color/icon/default`: resultados de búsqueda. |
| Show pills · Pill 1–2 | slot `pills` | `<chint-tag-feature>` | sin chips | Junto al nombre: lo que diferencia la fila dentro de su grupo, máximo 2 (las que comparten todas las filas no se muestran; lo resuelve `src/data/`). Si no entran, bajan. En Figma vienen activados. |
| — | `href` | URL | — | Ficha del producto. Lo llevan el botón «Ver» y la flecha (no la fila). |

## Comportamiento

- Desde 2026-12-01 el área de clic es **solo la acción**: el botón «Ver» (`<chint-button href>`, un `<a>` con su Hover, Pressed y foco de button Secondary) o, con `show-arrow` y en Mobile, la flecha (`<a>` con área táctil de 24). La fila y el nombre no son clickeables.
- Nombre accesible de la acción: «Ver: <nombre>» (se repite en cada fila). Hover de la flecha (Figma no lo dibuja): `color/text/link-hover`.

## Tokens

- `color/bg/page`, sin caja ni radio: línea inferior `border/default` en `color/border/subtle` (2026-12-21), padding `space/padding/md` vertical y `space/padding/sm-md` lateral (2026-12-21), gap `space/gap/md`.
- Miniatura `color/bg/subtle`, radio `radius/xs`, padding `space/padding/2xs`, de `size/thumbnail`. placeholder/image de `icon/lg` en `color/icon/brand`.
- Nombre `role/body-lg-strong` en `color/text/primary`; detalle `role/body-sm` en `color/text/tertiary`.

## Pendientes (TODO)

- Ninguno. (placeholder/image usa `opacity/placeholder`.)
