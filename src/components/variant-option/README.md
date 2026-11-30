# chint-variant-option

Figma: [variant/option · 1192:3404](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1192-3404) · Ficha: [doc/variant-option](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1410-4512) (página 00 Documentación)

> Opción de un atributo de variante en la ficha (ej. tensión de bobina). Selección única. Selected: borde de marca de 2 px y texto en negrita. Unavailable: la combinación no existe con lo ya elegido; queda visible, tachada y con borde punteado, y al elegirla se cambian los otros atributos. Misma altura y radio que field/dropdown. Usar para hasta 6 opciones con etiquetas cortas.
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
| State=Unavailable | `unavailable` | booleano | apagado | Se puede elegir: la página cambia los otros atributos. Lectores de pantalla: «No disponible». |
| State=Hover | — | — | — | Pseudoclase. |
| — | `name` · `value` · `form` | texto | `value` = `on` | Form-associated, como un radio nativo. |

## Comportamiento

- Rol `radio` (base `src/base/radio-control.js`). Tab entra por la opción elegida; las flechas mueven y eligen; Espacio y clic eligen.
- `<chint-variant-selector>` agrupa las opciones en un `radiogroup` con el nombre del atributo.

## Tokens

- Alto 58 (igual que field/dropdown): padding `space/padding/md` y `space/padding/md-lg`, `role/body`, borde `border/default` en `color/border/default`, radio `radius/lg`, `elevation/card`.
- Hover `color/bg/subtle`.
- Selected: `color/bg/brand-subtle`, borde de 2 px (`border/strong`) en `color/border/brand`, `role/body-strong` en `color/text/brand`, sin sombra.
- Unavailable: `color/bg/subtle`, borde punteado, texto tachado en `color/text/disabled`, sin sombra.

## Pendientes (TODO)

- **Contraste:** Unavailable se puede elegir, así que su texto tiene que cumplir 4.5:1; `color/text/disabled` sobre `color/bg/subtle` da 1,86:1 (axe lo marca).
- Selected: la descripción pide borde de 2 px y la variante dibuja 1 px. En código, 2 px (`border/strong`, «Elemento seleccionado» en DESIGN.md §5).
- Ancho mínimo de 72 sin token.
- El punteado de Figma (4/4) no se puede elegir en CSS: `border-style: dashed`.
