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
| Breakpoint | — | Desktop · Mobile | — | Media query. La cantidad siempre va en su fila arriba. Desde 1024, buscador · orden · vista en una fila; por debajo, buscador en su fila y Filtros · orden · vista en otra (Tablet usa la variante Mobile, con vista). |
| Show filters | `show-filters` | booleano | apagado | Botón Filtros (button Secondary md con `funnel`, 48 como el orden y la vista). Solo se ve por debajo de 1024. Emite `chint:filters`. |
| Filters · Counter | `filters-count` | número | — | Con filtros aplicados: ícono + contador, sin texto, `aria-label` «Filtros (n)». Texto del botón: slot `filters-label` (por defecto «Filtros»). |
| Show search · Search | `show-search` · slot `search` | booleano · `<chint-search-bar size="sm">` | apagado | En Figma viene activado. Buscador del nivel: ocupa el espacio libre de la fila (Desktop) o una fila propia (Mobile). |
| Show applied · Applied (slot) | `show-applied` · slot `applied` | booleano · `<chint-chip-filter>` | apagado | Chips de lo aplicado. «Borrar filtros» (button Tertiary, slot `clear-label`) emite `chint:clear`; por debajo de 1024 no se muestra (va en el pie del panel de filtros). |
| Show count · Count | `show-count` · slot `count` | booleano · texto | apagado | En Figma viene activado. Fila propia arriba de la barra. Se anuncia al cambiar (`aria-live`). |
| Show sort | `show-sort` · slot `sort` | booleano · `<chint-field-dropdown label-inside>` | apagado | En Figma viene activado. Las opciones las pone la página. |
| Show view | `show-view` · `active-view` | booleano · `list` · `grid` | apagado · `grid` | control/view-switcher. Emite `chint:view` (`detail.view`). No se muestra en Mobile (≤ 767). |

Los booleanos de Figma que vienen activados (Show count, Show sort) arrancan apagados en código: son atributos de presencia.

## Eventos

| Evento | Cuándo | `detail` |
| --- | --- | --- |
| `chint:filters` | Clic en Filtros. | — |
| `chint:clear` | Clic en «Borrar filtros». | — |
| `chint:view` | Cambio de vista. | `{ view }` |

El orden lo maneja el `<chint-field-dropdown>` del slot (`change`, `.value`).

## Tokens

- Grilla: entre controles de una fila `space/gap/sm`, entre filas `space/gap/md`. Buscador, orden y vista miden 48 (Size=sm). La barra pone `size="sm"` al dropdown del slot `sort`.
- Cantidad `role/body` en `color/text/secondary`.
- `TODO` (token): ancho de «Ordenar por» en Desktop (Figma 300) sin variable; se usa `layout/card-min` (280). En la variante Mobile ocupa su fila.

## Distribución (2026-12-21)

- Fila de arriba: la cantidad a la izquierda y «Ordenar por» al extremo derecho, en texto (`<chint-field-dropdown type="text" label-inside>`: «Ordenar por: valor ⌄»). Lo pone la barra: la página solo entrega el dropdown en el slot `sort`.
- Desde 1024 px, debajo: buscador (todo el ancho que queda) y selector de vista, los dos blancos con borde. Ya no se alinea con la grilla (se quitó `--chint-results-toolbar-trailing`).
- Por debajo de 1024 px: buscador a todo el ancho; Filtros (izquierda) y vista (derecha, solo Tablet); chips.
- Sin buscador (05 Descargas), desde 1024: la cantidad y «Ordenar por» (y la vista, si está) comparten una sola fila, con el orden en la última columna de la grilla (`data-inline`).
- Desde 2026-12-21 el orden y la vista ya no llevan relleno gris (`fill`); son blancos con borde, como la barra de búsqueda.
