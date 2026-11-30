# chint-control-radio

Figma: [control/radio · 1174:3365](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1174-3365) · Ficha: [doc/control-radio](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1358-3863) (página 00 Documentación)

> Botón de opción para selección única. Usar dentro de filter/option cuando el grupo admite una sola opción.
> — descripción del componente en Figma

```html
<div role="radiogroup" aria-label="Curva">
  <label><chint-control-radio name="curva" value="C" checked></chint-control-radio> Curva C</label>
  <label><chint-control-radio name="curva" value="D"></chint-control-radio> Curva D</label>
</div>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Checked | `checked` | booleano | apagado | Marcar uno desmarca los otros del mismo `name`. |
| State=Disabled | `disabled` | booleano | apagado |  |
| — | `name` · `value` | texto | — | Agrupa y define lo que se envía. |

## Tokens

- 16 × 16 (`icon/sm`), radio `radius/full`.
- Apagado: `color/bg/page` con borde `color/border/control`. Marcado: anillo `color/border/brand` que deja un punto central blanco.
- Disabled: `color/bg/muted` con borde `color/border/subtle`; marcado disabled en `color/text/disabled`.

## Comportamiento

- Misma base que checkbox (`src/base/form-control.js`), con rol `radio`.
- Grupo: mismo `name`, mismo `<form>` y mismo documento o Shadow DOM.
- Teclado como el radio nativo: Tab entra al grupo por el marcado (o el primero); las flechas mueven el foco y marcan.
## Pendientes (TODO)

- Anillo de marcado: 5 px en Figma, sin token; se usa `space/padding/xs` (4).
- Borde: 1,5 px, sin token; se usa `border/default`.
- Área táctil de 16 px (ver checkbox).
