# chint-product-spec-group

Figma: [product/spec-group · 1211:11521](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1211-11521) · Ficha: [doc/product-spec-group](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1421-4780) (página 00 Documentación)

> Grupo de especificaciones de la ficha: encabezado (Title) con chevron y slot «Rows» con instancias de product/spec-row. Acordeón: el encabezado abre y cierra el grupo (chevron-up abierto, chevron-down cerrado; sin filas y sin línea inferior al cerrar); abierto por defecto. Usar Layout=Mobile en las filas en mobile. Sin cantidad de datos en el encabezado.
> — descripción del componente en Figma

```html
<chint-product-spec-group open>
  <h3 slot="title">Generales</h3>
  <chint-product-spec-row slot="rows">
    <span slot="label">Modelo</span><span slot="value">Bobina de recambio 220 VCA</span>
  </chint-product-spec-row>
  …
</chint-product-spec-group>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Title | slot `title` | texto o un `h2`–`h4` de la página | También es el nombre de la tabla. |
| Rows (slot) | slot `rows` | `<chint-product-spec-row>` | Cantidad libre. El Layout de las filas lo resuelve la media query. |
| — (descripción: acordeón) | `open` | booleano | apagado | Acordeón (desde 2026-12-01). En código va apagado por defecto (atributo de presencia): la ficha lo pone en todos los grupos. Evento `toggle` (`detail.open`). |

## Comportamiento

- Las filas van en un contenedor con `role="table"` nombrado con el título. El encabezado queda fuera de la tabla, así un `h3` de la página sigue siendo un encabezado.
- La última fila no lleva línea inferior: cierra el borde del grupo.
- Acordeón: el título sigue siendo el encabezado de la página (un `<button>` no puede contener un `h2` sin perder el rol). El disparador es el chevron, un `<button aria-expanded>` nombrado con el título; un clic en cualquier parte del encabezado también abre y cierra. Cerrado, las filas quedan con `hidden` y el encabezado sin línea inferior.

## Tokens

- `color/bg/page`, borde `border/default` en `color/border/default`, radio `radius/sm`.
- Encabezado: `color/bg/soft` (antes `bg/container`, 2026-12-09; mismo tono que product/related-group), padding `space/padding/lg`, línea inferior `color/border/default`; título `role/body-lg-strong` en `color/text/primary` (bold desde 2026-12-01), chevron `chevron-up` / `chevron-down` en `icon/md` y `color/icon/brand` (como product/group-header), con área táctil de 24 (`space/padding/2xs`).

## Pendientes (TODO)

- Encabezado: padding vertical de 14 (se usa `space/padding/sm-md` + `border/strong`) y gap de 10 (se usa `space/gap/sm`) sin token.
