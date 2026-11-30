# chint-product-spec-group

Figma: [product/spec-group · 1211:11521](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1211-11521) · Ficha: [doc/product-spec-group](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1421-4780) (página 00 Documentación)

> Grupo de especificaciones de la ficha: encabezado (Title + Count, p. ej. "5 datos") y slot "Rows" con instancias de product/spec-row. Usar Layout=Mobile en las filas en mobile. Actualizar Count a mano según la cantidad de filas.
> — descripción del componente en Figma

```html
<chint-product-spec-group>
  <h3 slot="title">Generales</h3>
  <span slot="count">5 datos</span>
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
| Count | slot `count` | texto | La página lo arma con la cantidad de filas que devuelve `src/data/`. |
| Rows (slot) | slot `rows` | `<chint-product-spec-row>` | Cantidad libre. El Layout de las filas lo resuelve la media query. |

## Comportamiento

- Las filas van en un contenedor con `role="table"` nombrado con el título. El encabezado queda fuera de la tabla, así un `h3` de la página sigue siendo un encabezado.
- La última fila no lleva línea inferior: cierra el borde del grupo.

## Tokens

- `color/bg/page`, borde `border/default` en `color/border/default`, radio `radius/sm`.
- Encabezado: `color/bg/subtle`, padding `space/padding/lg`, línea inferior `color/border/default`; título `role/body-lg` en `color/text/primary`, cantidad `role/label` en `color/text/tertiary`.

## Pendientes (TODO)

- Encabezado: padding vertical de 14 (se usa `space/padding/sm-md` + `border/strong`) y gap de 10 (se usa `space/gap/sm`) sin token.
