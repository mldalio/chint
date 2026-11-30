# chint-variant-table-row

Figma: [variant/table-row · 1192:4151](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1192-4151) · Ficha: [doc/variant-table-row](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1410-4686) (página 00 Documentación)

> Fila de la tabla "Todas las variantes" de la ficha: radio para elegir la variante, código y hasta 4 atributos. Elegir una fila carga esa variante en la ficha (mismo resultado que los selectores). Type=Header para la fila de títulos. Usar cuando la familia tiene más de ~20 variantes.
> — descripción del componente en Figma

```html
<div role="radiogroup" aria-label="Todas las variantes">
  <chint-variant-table-row show-attr-3 show-attr-4>
    <span slot="code">Código</span><span slot="attr-1">Corriente</span><span slot="attr-2">Polos</span>
    <span slot="attr-3">Curva</span><span slot="attr-4">Poder de corte</span>
  </chint-variant-table-row>
  <chint-variant-table-row type="row" name="variante" value="NXB-63-2P-C20" show-attr-3 show-attr-4 selected>
    <span slot="code">NXB-63 2P C20 6kA</span><span slot="attr-1">20 A</span><span slot="attr-2">2P</span>
    <span slot="attr-3">C</span><span slot="attr-4">6 kA</span>
  </chint-variant-table-row>
</div>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Type | `type` | `header` · `row` | `header` | Como en Figma. Header es solo visual. |
| Code | slot `code` | texto | — | |
| Attr 1 · 2 · 3 · 4 | slots `attr-1` … `attr-4` | texto | — | |
| Show attr 3 · Show attr 4 | `show-attr-3` · `show-attr-4` | booleano | **apagados** | En Figma vienen activados. Usar los mismos en el header y en las filas. |
| State=Selected | `selected` | booleano | apagado | Una por grupo (`name`). Emite `input` y `change`. |
| State=Hover | — | — | — | Pseudoclase. |
| — | `name` · `value` · `form` | texto | `value` = `on` | Form-associated, como un radio nativo. |

## Comportamiento

- Type=Row: toda la fila es un radio (base `src/base/radio-control.js`); el radio que se ve es un `<chint-control-radio>` inerte. Tab entra por la elegida; flechas, Espacio y clic eligen.
- Type=Header: `aria-hidden`, sin foco. Cada fila se nombra con su propio contenido (código y atributos).
- Envolver las filas en un contenedor con `role="radiogroup"` y `aria-label`. En Mobile, si no entra, el contenedor puede desplazarse en horizontal.

## Tokens

- Alto 48: padding `space/padding/sm-md` y `space/padding/md`, gap `space/gap/md`, línea inferior `border/default` en `color/border/subtle` (por dentro).
- Header: `color/bg/subtle`, textos `role/body-sm-strong` en `color/text/secondary`.
- Row: `color/bg/page`; código `role/body-sm-strong` y atributos `role/body-sm` en `color/text/primary`. Hover `color/bg/subtle`; Selected `color/bg/brand-subtle`.

## Pendientes (TODO)

- La columna del código tiene ancho fijo de 220 sin token: en código se mantiene la proporción de Figma frente a los atributos.
- Sin variante Mobile.
