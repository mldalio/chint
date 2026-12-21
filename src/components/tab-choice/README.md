# chint-tab-choice

> Hoy sin uso en páginas: 09 Contacto pasó a un desplegable (dirección E, 2026-12-03). Se mantiene en `demo/index.html`.

Figma: [tab/choice · 1639:5132](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1639-5132) (página 00 Componentes, sección 6)

> Pestaña con aspecto de botón: ícono de Lucide (icon/md en icon/brand) y nombre en role/body-strong. Para elegir entre pocas opciones que cambian el contenido de abajo, por ejemplo el tipo de consulta en 09 Contacto. En código es rol tab dentro de un tablist (flechas, Inicio y Fin), como tab. Default: bg/page, borde border/default, elevation/card. Hover: borde border/control. Selected: bg/brand-subtle, borde border/strong en border/brand, texto text/brand. Radio radius/md. Layout Vertical (ícono arriba, nombre centrado en hasta dos líneas): para la grilla de 2 × 2 en Mobile. Sin descripción ni radio (para eso, card/choice).
> — descripción del componente en Figma

```html
<chint-tab-list aria-label="Tipo de consulta">
  <chint-tab-choice slot="tabs" icon="wrench" active>Consultas Técnicas</chint-tab-choice>
  <chint-tab-choice slot="tabs" icon="briefcase">Consultas Comerciales</chint-tab-choice>
</chint-tab-list>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Label | contenido | texto | — | En una línea en Horizontal; hasta dos en Vertical. |
| Icon | `icon` | nombre de Lucide de `src/base/icons.js` | — | Sin `icon`, solo el nombre. |
| State=Selected | `active` | booleano | apagado | `aria-selected`. Lo maneja `chint-tab-list`. |
| Layout | `layout` | `horizontal` · `vertical` | `horizontal` | Igual que Figma. |
| — | `disabled` | booleano | apagado | La lista la salta. |

Hover y Focus son `:hover` y `:focus-visible`.

## Tokens

- Padding `space/padding/sm-md` · `space/padding/md`, gap `space/gap/sm`, `radius/md`.
- Default: `color/bg/page`, borde `border/default` en `color/border/default`, sin sombra (2026-12-21); texto `color/text/primary`.
- Hover: borde `color/border/control`.
- Selected: `color/bg/brand-subtle`, borde `border/strong` en `color/border/brand`, texto `color/text/brand`, sin sombra.
- Ícono `icon/md` en `color/icon/brand`; nombre `role/body-strong`.

## Comportamiento

El host es la pestaña (rol `tab` y `aria-selected` por ElementInternals). Va dentro de `<chint-tab-list>` con `slot="tabs"`, que con tab/choice saca la línea inferior y separa las pestañas con `space/gap/sm-md`. Cómo se reparte el ancho lo decide la página con `::part(track)`.

El borde se dibuja por dentro (`box-shadow` inset), así Selected (2 px) no cambia el tamaño.

## Pendientes (TODO)

- tab/list en Figma solo muestra tab: en 09 Contacto la fila de tab/choice es un auto layout suelto.
