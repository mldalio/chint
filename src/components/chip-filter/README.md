# chint-chip-filter

Figma: [chip/filter · 453:117](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=453-117) · Ficha: [doc/chip-filter](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1358-3912) (página 00 Documentación)

> Chip interactivo para filtrar y seleccionar. Unifica los antiguos chip/interactivo y chip/filtro.
> — descripción del componente en Figma

```html
<chint-chip-filter show-count show-close>Termomagnéticas <span slot="count">(12)</span></chint-chip-filter>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Label | contenido (slot por defecto) | texto | — |  |
| Count | slot `count` | texto, por ejemplo (12) | — |  |
| Show count | `show-count` | booleano | **apagado** | En Figma viene activado. |
| Show close | `show-close` | booleano | **apagado** | La cruz solo se ve en Selected. En Figma viene activado. |
| State=Selected | `selected` | booleano | apagado | Alterna con cada clic (`aria-pressed`) y emite `change`. También `.selected`. |
| State=Disabled | `disabled` | booleano | apagado |  |
| Size | `size` | `md` · `sm` | `md` | En Figma son idénticos. |
| State (Hover, Pressed, Focus, Selected hover) | — | — | — | Pseudoclases. |

## Movimiento

- Movimiento (audit 2026-12-23): fondo, borde y color con un fundido de 120 ms; al apretar, escala 0,97 (como button). Sin escala con `prefers-reduced-motion`. TODO (diseño): tokens de movimiento (DESIGN.md §6); duraciones y curvas escritas en el CSS.

## Tokens

- Padding `space/padding/xs` + `space/padding/md`, gap `space/gap/xs`, radio `radius/full`, borde `border/default`. Alto 34.
- Default: `color/bg/page`, borde `color/border/control`, texto `role/body-sm` en `color/text/primary`; cantidad `role/body` en `color/text/secondary`.
- Hover `color/bg/subtle` (borde `color/icon/default`); Pressed `color/bg/muted` con borde `color/border/strong`.
- Selected: `color/bg/brand-subtle`, borde `color/border/brand`, texto `role/body-sm-strong` y cantidad en `color/text/brand`, cruz `color/icon/brand`. Selected hover `color/bg/highlight`.
- Disabled: `color/bg/subtle`, borde `color/border/subtle`, texto `color/text/disabled`.

## Pendientes (TODO)

- Selected hover y Disabled usan colores en hex sin semántico (#DCE6FD, #FAFAFA, #B8B8B8): se usaron los semánticos más cercanos. El resto quedó enlazado en Figma (2026-11-30).
- El borde de Hover está enlazado al primitivo `neutral/700`; se usa `color/icon/default` (mismo valor).
- Size sm y md son iguales en Figma.
