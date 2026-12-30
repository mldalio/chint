# chint-results-toolbar

Figma: [results/toolbar · 1558:9689](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1558-9689) (00 Componentes · 4 · Controles y formularios)

> Barra superior de un listado de resultados (03 Resultados y 04 Productos), justo arriba de la grilla. Arriba de todo, en una fila propia, la cantidad (Count, role/body en color/text/secondary). Breakpoint=Desktop: fila principal con el buscador del nivel (Search: search/bar Size=sm, Show search; ocupa todo el ancho que queda), «Ordenar por» (field/dropdown Size=sm con Label inside: Recomendados · Código A–Z · Código Z–A; con texto buscado se suma «Más relevantes») y la vista (Show view, control/view-switcher). Los tres controles miden 48. Debajo, solo con filtros aplicados (Show applied): slot Applied con los chips (chip/filter Selected con ×) y «Borrar filtros». Breakpoint=Mobile (Tablet y Mobile): cantidad; buscador; una fila con Filtros (Show filters, abre el panel de filtros, que también lleva la navegación de familias o subfamilias), orden (ocupa lo que queda, solo con el valor) y vista en Tablet; debajo, los chips. En código, Breakpoint es media query.
> — descripción del componente en Figma

```html
<chint-results-toolbar show-search show-filters filters-count="1" show-applied show-count show-sort show-view active-view="grid">
  <chint-search-bar slot="search" size="sm" name="q" placeholder="Buscar en Disyuntor por código o descripción"></chint-search-bar>
  <chint-chip-filter slot="applied" selected show-close aria-label="Quitar filtro: Bipolar">Bipolar</chint-chip-filter>
  <span slot="count">10 productos</span>
  <chint-field-dropdown slot="sort" label-inside name="orden">
    <span slot="label">Ordenar por</span>
    <chint-dropdown-option slot="options" value="recomendados" selected>Recomendados</chint-dropdown-option>
    <chint-dropdown-option slot="options" value="codigo-asc">Código A–Z</chint-dropdown-option>
    <chint-dropdown-option slot="options" value="codigo-desc">Código Z–A</chint-dropdown-option>
  </chint-field-dropdown>
</chint-results-toolbar>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Breakpoint | — | Desktop · Mobile | — | Media query. La cantidad siempre va en su fila arriba. Breakpoints en `em` (48em · 64em) desde 2026-12-28: con la fuente del navegador agrandada pasa antes a la variante Mobile. Desde 1024, buscador · orden · vista en una fila; por debajo, buscador en su fila y Filtros · orden · vista en otra (Tablet usa la variante Mobile, con vista). |
| Show filters | `show-filters` | booleano | apagado | Botón Filtros (button Secondary md con `funnel`, 48 como el orden y la vista). Solo se ve por debajo de 1024. Emite `chint:filters`. |
| Filters · Counter | `filters-count` | número | — | Con filtros aplicados suma el contador; «Filtros» se lee siempre (2026-12-30, distinto de Figma, que deja ícono y número). `aria-label` «Filtros (n)». Texto del botón: slot `filters-label` (por defecto «Filtros»). |
| Show search · Search | `show-search` · slot `search` | booleano · `<chint-search-bar size="sm">` | apagado | En Figma viene activado. Buscador del nivel: ocupa el espacio libre de la fila (Desktop) o una fila propia (Mobile). |
| Show applied · Applied (slot) | `show-applied` · slot `applied` | booleano · `<chint-chip-filter>` | apagado | Chips de lo aplicado. «Borrar filtros» (button Tertiary, slot `clear-label`) emite `chint:clear`; por debajo de 1024 no se muestra (va en el pie del panel de filtros). |
| Show count · Count | `show-count` · slot `count` | booleano · texto | apagado | En Figma viene activado. Fila propia arriba de la barra. Se anuncia al cambiar (`aria-live`). Con `count-below`, debajo del buscador y los chips. |
| — | `count-below` | booleano | apagado | Cantidad pegada a la lista: buscador a todo el ancho, chips y, debajo, cantidad · orden · vista. Necesita `show-count`. Lo usan 04 Productos, 05 Descargas y 08 Blog (2026-12-30, sin Figma). |
| Show sort | `show-sort` · slot `sort` | booleano · `<chint-field-dropdown label-inside>` | apagado | En Figma viene activado. Las opciones las pone la página; la barra le pone `size="sm"` y `label-inside`. |
| — | `sort-type` | `text` | con caja | `text`: «Ordenar por  Recomendados ⌄» sin caja (field/dropdown `type="text"` `text-label`), del ancho de su texto, y la vista a 48 en todos los anchos. Lo usa 04 Productos. Sin Figma (2026-12-29). |
| Show view | `show-view` · `active-view` | booleano · `list` · `grid` | apagado · `grid` | control/view-switcher. Emite `chint:view` (`detail.view`). También en Mobile desde 2026-12-30 (Figma lo oculta). |

Los booleanos de Figma que vienen activados (Show count, Show sort) arrancan apagados en código: son atributos de presencia.

## Eventos

| Evento | Cuándo | `detail` |
| --- | --- | --- |
| `chint:filters` | Clic en Filtros. | — |
| `chint:clear` | Clic en «Borrar filtros». | — |
| `chint:view` | Cambio de vista. | `{ view }` |

El orden lo maneja el `<chint-field-dropdown>` del slot (`change`, `.value`).

## Tokens

- Grilla: entre controles de una fila `space/gap/sm`, entre filas `space/gap/md`. Buscador, orden y vista miden 48 por debajo de 1024 y 56 desde 1024. La barra pone `size="sm"` al dropdown del slot `sort`.
- Buscador y orden con borde en reposo `color/border/subtle`; hover con la línea en `color/border/brand`; abiertos o con foco, esa línea + el anillo `color/border/brand-soft` (2026-12-23).
- Cantidad `role/body` en `color/text/secondary`.
- `TODO` (token): ancho mínimo de «Ordenar por» desde 1024 (Figma 300 · 216) sin variable; se usa `layout/card-min` (280). Por debajo ocupa lo que queda de su fila.

## Distribución con `count-below` (2026-12-30)

Es la de las tres páginas con listado. El número va después de lo que lo cambia (búsqueda y filtros) y junto a lo que cuenta.

- Desde 1024 px: buscador a todo el ancho; chips y «Borrar filtros»; cantidad a la izquierda, orden y vista a la derecha.
- Por debajo de 1024 px: buscador; Filtros y orden; chips; cantidad y vista.

## Distribución sin `count-below` (2026-12-23)

- Desde 1024 px: una sola fila con el buscador (todo el ancho que queda), «Ordenar por» (field/dropdown Size=sm con caja y «Ordenar por:» adentro) y la vista. Con cantidad, la cantidad va en su propia fila arriba. Debajo, los chips.
- Sin orden ni vista, el buscador ocupa toda la fila (2026-12-30).
- Sin buscador, desde 1024: la cantidad a la izquierda y el orden y la vista a la derecha, en la misma fila.
- Por debajo de 1024 px: buscador a todo el ancho; Filtros (izquierda), orden y vista (derecha); chips. En Mobile, con cantidad y orden, la vista sube a la fila de la cantidad (2026-12-30): los tres controles no entran juntos en 390 px. Sin cantidad, el orden va en la fila de Filtros.
- Con Filtros (por debajo de 1024), su columna toma el ancho del botón y el orden se achica con puntos suspensivos (`max-inline-size: 100%`). Antes «Ordenar por: Recomendados» se montaba sobre Filtros en Mobile (audit 2026-12-23).
- Historial: del 2026-12-21 al 2026-12-23 el orden fue `type="text"` («Ordenar por: valor ⌄» sin caja) en la fila de la cantidad. Volvió a tener caja para quedar en la fila del buscador.
- `TODO` (diseño): reflejar en Figma la fila única, la caja del orden, el borde `border/subtle` y los 56 desde 1024.
