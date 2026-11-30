# chint-variant-selector

Figma: [variant/selector · 1192:3409](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1192-3409) · Ficha: [doc/variant-selector](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1410-4591) (página 00 Documentación)

> Atributo de variante en la ficha: etiqueta con el valor elegido ("Tensión de bobina: 220 VCA") y un slot "Control". Hasta 6 opciones cortas: poner variant/option. Más de 6 o etiquetas largas: poner un field/dropdown (sin etiqueta propia). Si el atributo tiene un solo valor, apagar "Show control" y queda como texto. "Hint" explica por qué una opción no está disponible.
> — descripción del componente en Figma

```html
<!-- Hasta 6 opciones cortas -->
<chint-variant-selector show-value show-control>
  <span slot="attribute">Tensión de bobina:</span>
  <chint-variant-option slot="control" name="tension" value="24">24 VCA</chint-variant-option>
  <chint-variant-option slot="control" name="tension" value="220" selected>220 VCA</chint-variant-option>
  <chint-variant-option slot="control" name="tension" value="380" unavailable>380 VCA</chint-variant-option>
</chint-variant-selector>

<!-- Más de 6 o etiquetas largas: field/dropdown sin etiqueta propia -->
<chint-variant-selector show-value show-control>
  <span slot="attribute">Corriente nominal:</span>
  <chint-field-dropdown slot="control" name="corriente">
    <chint-dropdown-option slot="options" value="16" selected>16 A</chint-dropdown-option>
    …
  </chint-field-dropdown>
</chint-variant-selector>

<!-- Un solo valor: sin control -->
<chint-variant-selector show-value>
  <span slot="attribute">Frecuencia:</span>
  <span slot="value">50/60 Hz</span>
</chint-variant-selector>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Attribute | slot `attribute` | texto | — | Con los dos puntos, como en Figma. Sin ellos es el nombre del grupo. |
| Value | slot `value` | texto | — | Solo se usa sin control: con control, el valor es el de la opción elegida. |
| Show value | `show-value` | booleano | **apagado** | En Figma viene activado. |
| Control (slot) | slot `control` | `<chint-variant-option>` o un `<chint-field-dropdown>` | — | |
| Show control | `show-control` | booleano | **apagado** | En Figma viene activado. |
| Hint | slot `hint` | texto | — | Por qué una opción no está disponible. La página lo muestra cuando corresponde. |
| Show hint | `show-hint` | booleano | apagado | |

## Comportamiento

- El valor del encabezado se actualiza solo al elegir una opción o un valor del desplegable (escucha `change`).
- Con `<chint-variant-option>`, el control es un `radiogroup` con el nombre del atributo.
- Con `<chint-field-dropdown>`, el campo toma el atributo como nombre accesible (propiedad `fallbackLabel`), porque va sin etiqueta propia.
- Qué opciones quedan Unavailable y qué atributos cambian al elegir una es lógica de la página con `src/data/`.

## Tokens

- Gap `space/gap/sm` entre encabezado, control y hint; entre atributo y valor `space/gap/xs`; entre opciones `space/gap/sm`.
- Atributo `role/body` en `color/text/secondary`; valor `role/body-strong` en `color/text/primary`; hint `role/label` en `color/text/tertiary`. Fondo `color/bg/page`.

## Pendientes (TODO)

- Ninguno propio (ver variant/option).
