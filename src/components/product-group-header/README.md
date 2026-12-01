# chint-product-group-header

Figma: [product/group-header · 1328:4658](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1328-4658) · Ficha: [doc/product-group-header](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1425-4914) (página 00 Documentación)

> Encabezado de grupo colapsable (acordeón) para la ficha de producto: accesorios y productos compatibles. No usar en los listados de Productos.
> — descripción del componente en Figma

```html
<chint-product-group-header open show-count>Bobinas <span slot="count">6</span></chint-product-group-header>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Title | contenido | texto | — | |
| Count | slot `count` | texto | — | Total del grupo (mismo número que product/see-more). |
| Show count | `show-count` | booleano | **apagado** | En Figma viene activado. Sin texto en `count` no se muestra. |
| State (Open · Closed) | `open` | booleano | apagado | `aria-expanded`; chevron arriba (abierto) o abajo. |
| — | evento `toggle` | `detail.open` | — | Al hacer clic. |

## Tokens

- Padding `space/padding/md`, gap `space/gap/md`, línea inferior `border/default` en `color/border/subtle`.
- Título `role/body-lg-strong` en `color/text/primary`. Cantidad: pastilla `color/bg/brand`, `radius/full`, padding `space/padding/2xs` y `space/padding/sm`, `role/label-strong` en `color/text/on-brand` (desde 2026-12-01, por contraste). Chevron icon/md en `color/icon/brand`.

## Pendientes (TODO)

- Figma no tiene Hover ni Focus: el foco usa el anillo estándar.
