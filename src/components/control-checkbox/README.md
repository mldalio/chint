# chint-control-checkbox

Figma: [control/checkbox · 1174:3360](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1174-3360) · Ficha: [doc/control-checkbox](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1358-3808) (página 00 Documentación)

> Casilla de verificación para selección múltiple (filtros, listas). Usar dentro de filter/option; tildada = opción seleccionada.
> — descripción del componente en Figma

```html
<label><chint-control-checkbox name="polos" value="2" checked></chint-control-checkbox> 2 polos</label>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Checked | `checked` | booleano | apagado | También `.checked`. |
| State=Disabled | `disabled` | booleano | apagado | También desde un `<fieldset disabled>`. |
| — | `name` · `value` | texto | `value`: on | Lo que envía en un `<form>`. |

## Tokens

- 20 × 20 (`icon/md`, desde 2026-12-01; antes 16), radio `radius/2xs`, check de `icon/sm`.
- Apagado: `color/bg/page` con borde `color/border/control`. Tildado: `color/bg/brand`, borde `color/border/brand`, check (`check` de Lucide) en `color/icon/inverse`.
- Disabled: `color/bg/muted`, borde `color/border/subtle`, check `color/icon/muted`.

## Comportamiento

- El propio elemento es el control (`src/base/form-control.js`): rol `checkbox` y `aria-checked` por ElementInternals, foco con Tab, Espacio para tildar.
- Form-associated: envía `name=value` en el `<form>` si está tildado, responde a `reset` y funciona con `<label>` (envolviendo o con `for`).
- Emite `input` y `change` al cambiar, como un checkbox nativo.
## Pendientes (TODO)

- Grosor del borde: 1,5 px en Figma, sin token; se usa `border/default` (1).
- Área táctil de 16 px, menor a 24: dentro de `filter/option` el área es la fila completa.
