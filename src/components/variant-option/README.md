# chint-variant-option

Figma: [variant/option · 1192:3404](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1192-3404) · Ficha: [doc/variant-option](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1410-4512) (página 00 Documentación)

> Opción de un atributo de variante en la ficha (ej. tensión de bobina). Selección única. Selected: borde de marca de 2 px y texto en negrita. Unavailable: la combinación no existe con lo ya elegido; queda visible, apagada y tachada (borde punteado claro, texto disabled) y al elegirla lleva al producto que tiene ese valor. Misma altura y radio que field/dropdown. Usar para hasta 6 opciones con etiquetas cortas.
> — descripción del componente en Figma

```html
<chint-variant-option slot="control" name="tension" value="220" selected>220 VCA</chint-variant-option>
<chint-variant-option slot="control" name="tension" value="380" unavailable>380 VCA</chint-variant-option>
```

Va en el slot `control` de `<chint-variant-selector>`. Todas las opciones de un atributo llevan el mismo `name`.

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Label | contenido (slot por defecto) | texto | — | |
| State=Selected | `selected` | booleano | apagado | Una por grupo (`name`). En JS también `.checked`. Emite `input` y `change`. |
| State=Unavailable | `unavailable` | booleano | apagado | Visible y tachada. No se elige (clic, Espacio ni flechas). Lectores de pantalla: «No disponible». |
| State=Hover | — | — | — | Pseudoclase. |
| — | `name` · `value` · `form` | texto | `value` = `on` | Form-associated, como un radio nativo. |

## Comportamiento

- Rol `radio` (base `src/base/radio-control.js`). Tab entra por la opción elegida; las flechas mueven y eligen; Espacio y clic eligen. La tachada queda afuera: no recibe el clic ni entra en ese recorrido.
- `<chint-variant-selector>` agrupa las opciones en un `radiogroup` con el nombre del atributo.

## Movimiento

- Movimiento (audit 2026-12-23): fondo y borde con un fundido de 120 ms; al apretar, escala 0,97. La elegida y las tachadas no responden. Sin escala con `prefers-reduced-motion`. TODO (diseño): tokens de movimiento (DESIGN.md §6); duraciones y curvas escritas en el CSS.

## Tokens

- Alto 58 (igual que field/dropdown): padding `space/padding/md` y `space/padding/md-lg`, `role/body`, borde `border/default` en `color/border/default`, radio `radius/lg`, sin sombra (2026-12-21).
- Hover `color/bg/subtle`.
- Selected: `color/bg/brand-subtle`, borde de 2 px (`border/strong`) en `color/border/brand`, `role/body-strong` en `color/text/brand`, sin sombra.
- Unavailable (desde 2026-12-01, pedido del equipo): `color/bg/page`, borde punteado claro en `color/border/default` con guiones de 8 y separación de 4, texto en `color/text/disabled` tachado, sin sombra. El punteado lo dibuja un `<rect>` SVG (`.frame`), porque `border-style: dashed` no deja elegir los guiones.

## Pendientes (TODO)

- Ancho mínimo de 72 sin token.
- Largo (8) y separación (4) de los guiones sin token: se usan `space/padding/sm` y `space/padding/xs`.
- En Figma el tachado es una línea (`strike`, en `color/text/disabled`) y no `textDecoration`: el texto está enlazado a la propiedad Label y el tachado se copiaba a todas las variantes.
- `color/text/disabled` no llega a 4.5:1 sobre blanco. Como la opción no se puede elegir, WCAG la exime. Los lectores de pantalla reciben «No disponible».
