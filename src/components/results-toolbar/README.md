# chint-results-toolbar

Figma: [results/toolbar · 1558:9689](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1558-9689) (00 Componentes · 4 · Controles y formularios)

> Barra superior de un listado de resultados (03 Resultados y 04 Productos), justo arriba de la grilla. Breakpoint=Desktop: fila principal con el buscador del nivel (Search: search/bar Size=sm, Show search; ocupa el espacio libre), la cantidad (Count, role/body en color/text/secondary), «Ordenar por» (field/dropdown Size=sm con Label inside: Recomendados · Código A–Z · Código Z–A; con texto buscado se suma «Más relevantes») y la vista (Show view, control/view-switcher). Los cuatro controles miden 48. Debajo, solo con filtros aplicados (Show applied): slot Applied con los chips (chip/filter Selected con ×) y «Borrar filtros». Breakpoint=Mobile (Tablet y Mobile): buscador; Filtros (Show filters, abre el panel de filtros) + chips; cantidad + orden (solo con el valor). En código, Breakpoint es media query.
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
| Breakpoint | — | Desktop · Mobile | — | Media query: una fila desde 1024; por debajo, dos filas (Tablet usa la variante Mobile, con vista). |
| Show filters | `show-filters` | booleano | apagado | Botón Filtros (button Secondary sm con `funnel`). Solo se ve por debajo de 1024. Emite `chint:filters`. |
| Filters · Counter | `filters-count` | número | — | Con filtros aplicados: ícono + contador, sin texto, `aria-label` «Filtros (n)». Texto del botón: slot `filters-label` (por defecto «Filtros»). |
| Show search · Search | `show-search` · slot `search` | booleano · `<chint-search-bar size="sm">` | apagado | En Figma viene activado. Buscador del nivel: ocupa el espacio libre de la fila (Desktop) o una fila propia (Mobile). |
| Show applied · Applied (slot) | `show-applied` · slot `applied` | booleano · `<chint-chip-filter>` | apagado | Chips de lo aplicado. «Borrar filtros» (button Tertiary, slot `clear-label`) emite `chint:clear`; por debajo de 1024 no se muestra (va en el pie del panel de filtros). |
| Show count · Count | `show-count` · slot `count` | booleano · texto | apagado | En Figma viene activado. Se anuncia al cambiar (`aria-live`). |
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
- `TODO` (token): ancho de «Ordenar por» (Figma 300 Desktop y Tablet, 216 Mobile) sin variable; se usa `layout/card-min` (280) y, en Mobile, `layout/card-min` + `space/padding/2xl`.
