# chint-tooltip

Figma: [tooltip · 520:119](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=520-119) · Ficha: [doc/tooltip](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1369-4075) (página 00 Documentación)

> Tooltip de especificaciones. Position=Top: desktop (hover/foco sobre icon/info). Position=Bottom: mobile/tablet (tap), se cierra al tocar fuera. Máx. 280 px, la flecha apunta al centro del ícono (offset 19 px).
> — descripción del componente en Figma

```html
<chint-tooltip>
  <span slot="title">Poder de corte (Icn)</span>
  Corriente máxima de cortocircuito que el interruptor puede cortar sin dañarse.
</chint-tooltip>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Position | `position` | `auto` · `top` · `bottom` | `auto` | Auto: Top con mouse, Bottom con pantalla táctil (como pide la descripción). |
| Title | slot `title` | texto | — | Si no hay `aria-label`, también nombra al botón. |
| Text | contenido | texto | — |  |
| — | `aria-label` | texto | — | Nombre del botón del ícono. |

## Tokens

- Burbuja `color/bg/inverse`, texto `color/text/inverse`, sombra `elevation/overlay`, radio `radius/sm`, gap `space/gap/xs`, padding `space/padding/sm-md`.
- Título `role/label-strong`; texto `role/body-sm`.
- Disparador de 16 (`icon/sm`). Cerrado: `icon/info` (línea) en `color/icon/muted`. Abierto: `info-filled` en `color/icon/brand`. En Figma el ícono es de 24 y el cerrado es `color/icon/default`.

## Comportamiento

- Con mouse: se abre con hover o con foco de teclado sobre el ícono, y también al pasar el cursor por la palabra de la fila de especificaciones. Mientras está abierto, esa palabra pasa a `color/text/brand`. Con táctil: se abre y cierra con un toque y se cierra al tocar afuera. Esc lo cierra.
- La burbuja va en el top layer (`popover`): ningún contenedor con `overflow` la recorta. Se ubica con la flecha apuntando al centro del ícono y no sale de la ventana.
- El botón tiene `aria-expanded` y `aria-describedby` a la burbuja (`role="tooltip"`).

## Pendientes (TODO)

- Padding horizontal de 14, flecha de 14 × 7 y offset de 19 sin token: se usan tokens cercanos (padding 12, flecha 12 × 6, offset 16). Padding vertical, gap y radio ya están enlazados en Figma.
- Ancho máximo 280 sin token: se usa `layout/card-min` (280 en Desktop; en Mobile baja a 160).
