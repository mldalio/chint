# chint-product-spec-row

Figma: [product/spec-row · 520:139](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=520-139) · Ficha: [doc/product-spec-row](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1421-4647) (página 00 Documentación)

> Fila de la tabla de especificaciones a todo el ancho. Desktop/Tablet: etiqueta + ícono info (440 px) y valor a la derecha. Mobile: apilado.
> — descripción del componente en Figma

```html
<chint-product-spec-row slot="rows">
  <span slot="label">Tensión de bobina</span>
  <chint-tooltip slot="info"><span slot="title">Tensión de bobina</span>Tensión de alimentación de la bobina.</chint-tooltip>
  <span slot="value">220 VCA</span>
</chint-product-spec-row>
```

Va en el slot `rows` de `<chint-product-spec-group>`.

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Label | slot `label` | texto | Característica (dato de la base). |
| Value | slot `value` | texto | Valor (dato de la base). |
| Info (icon/info) | slot `info` | `<chint-tooltip>` | Solo si hay explicación de la característica; si no, no se muestra el ícono. |
| Layout (Desktop · Mobile) | — | — | Media query: apilado en `max-width: 767px`. |

## Comportamiento

- Rol `row` (en ElementInternals y como atributo, para que axe lo lea); la característica es `rowheader` y el valor `cell`.

## Tokens

- Desktop: dos columnas iguales, gap `space/gap/lg`, padding `space/padding/lg`; característica `role/body` en `color/text/tertiary` con gap `space/gap/sm` al ícono; con el tooltip abierto, la característica pasa a `color/text/brand`. Valor `role/body-strong` en `color/text/primary` (bold desde 2026-12-01). Línea inferior `border/default` en `color/border/subtle`.
- Mobile: padding `space/padding/sm-md` y `space/padding/md`, gap `space/gap/xs`, característica en `role/body-sm`.

## Pendientes (TODO)

- Padding vertical de 14 en Desktop sin token: se usa `space/padding/sm-md` + `border/strong` (12 + 2).
