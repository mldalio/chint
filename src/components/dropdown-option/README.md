# chint-dropdown-option

Figma: [dropdown/option · 1083:3365](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1083-3365) · Ficha: [doc/dropdown-option](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1402-4375) (página 00 Documentación)

> Opción del desplegable (select). Reglas de estado compartidas con search/suggestion: Hover = fondo gris (color/bg/subtle); Focus = borde azul de 2 px (color/border/focus); Selected = fondo celeste (color/bg/brand-subtle) + texto azul en negrita + check. El celeste se reserva solo para el valor elegido. Se usa dentro de dropdown/menu.
> — descripción del componente en Figma

```html
<chint-dropdown-option slot="options" value="fichas" selected>Fichas técnicas</chint-dropdown-option>
<chint-dropdown-option slot="options" value="cad" unavailable>CAD</chint-dropdown-option>
```

Va dentro de `<chint-dropdown-menu>` o de `<chint-field-dropdown>`, con `slot="options"`.

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Label | contenido (slot por defecto) | texto | — | |
| State=Selected | `selected` | booleano | apagado | Una sola por menú (lo maneja el menú). `aria-selected`. |
| State=Disabled | `disabled` | booleano | apagado | No se puede elegir. |
| State=Unavailable | `unavailable` | booleano | apagado | No se puede elegir; muestra «No disponible» (slot `meta` para cambiar el texto). |
| State=Hover · Pressed · Focus | — | — | — | Pseudoclases. |
| — | `value` | texto | el texto de la opción | Valor que envía el campo en el formulario. |

## Comportamiento

- Rol `option` (ElementInternals). Recibe el foco cuando el menú está abierto; el foco itinerante, las flechas y la elección los maneja `<chint-dropdown-menu>`.
- Disabled y Unavailable se pueden recorrer con flechas pero no elegir (`aria-disabled`).

## Tokens

- Alto 48: padding `space/padding/sm-md` y `space/padding/md`, `role/body`. Gap `space/gap/sm`. Radio `radius/sm`.
- Hover `color/bg/subtle`; Pressed `color/bg/muted`.
- Selected: `color/bg/brand-subtle`, `role/body-strong` en `color/text/brand` y `check` (`icon/md`).
- Disabled y Unavailable: `color/text/disabled`; «No disponible» en `role/label`, `color/text/tertiary`.

## Pendientes (TODO)

- El radio está enlazado al primitivo `radius/8` (en código `radius/sm`, mismo valor).
- El check de Selected no tiene color enlazado (se ve azul): en código `color/icon/brand`.
- Focus: Figma dibuja un borde de 2 px pegado; en código, el anillo estándar separado.
