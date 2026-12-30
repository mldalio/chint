# chint-filter-group

Figma: [filter/group · 1541:16520](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1541-16520) · Ficha: [doc/filter-group](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1378-4055) (página 00 Documentación)

> Grupo de filtros: encabezado (filter/group-header, con su estado expuesto) y un slot "Options" donde se agregan instancias de filter/option. Para cerrarlo, poner el encabezado en Collapsed y apagar "Show options". Show divider: línea debajo del grupo para separarlo del siguiente dentro de filter/panel (apagarla en el último grupo). Type=Divider: grupos separados por línea dentro de filter/panel. Type=Box: cada grupo en su caja (color/bg/soft, radius/lg, padding space/padding/md), como la columna de filtros de 04 Productos y el panel de filtros en Mobile; sin divisor.
> — descripción del componente en Figma

```html
<chint-filter-group open show-divider>
  <span slot="title">Cantidad de polos</span>
  <chint-filter-option slot="options" name="polos" value="1" show-count>1 polo <span slot="count">12</span></chint-filter-option>
  <chint-filter-option slot="options" name="polos" value="2" show-count>2 polos <span slot="count">8</span></chint-filter-option>
</chint-filter-group>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Header · Title | slot `title` | texto | — | Es también el nombre accesible del grupo de opciones. |
| Options (slot) | slot `options` | `<chint-filter-option>` | — | Cantidad libre. |
| Show options + Header State | `open` | booleano | **cerrado** | En Figma son dos props (Collapsed y Show options apagado para cerrar); en código, un solo atributo. En Figma viene abierto. |
| Type | `type` | `divider` · `box` | `divider` | Box: cada grupo en su caja; no lleva divisor. |
| Show divider | `show-divider` | booleano | apagado | Solo Type=Divider. Apagarlo en el último grupo del panel. |
| Ver más (n) (frame `1220:5111`) | `max-options` + slots `more` y `less` | número | sin tope | Con más opciones que el tope (8 en 04 Productos) se ven las primeras N y un botón «Ver más (n)» (n = las que faltan) despliega el resto en el mismo lugar; ya desplegado dice «Ver menos». Slots `more` y `less`: textos del botón (por defecto «Ver más» y «Ver menos»). No está en 00 Componentes: en Figma es un texto suelto. |
| — | `show-search` | booleano | apagado | Buscador arriba de las opciones (search/bar Size=sm Compact, placeholder «Buscar en {título}»), solo si hay 9 opciones visibles o más (`SEARCH_MIN_OPTIONS`, más que las que entran antes de «Ver más»). Filtra en el lugar: con texto se ven todas las coincidencias, sin el tope de `max-options`. Desde 2026-12-23; sin nodo en Figma. |
| — | `icon` | `plus` | flecha | `plus`: + cerrado y − abierto (`icon/md`) en lugar de la flecha, como faq/item. Sin Figma (2026-12-29). |
| — | `title-icon` · `title-icon-type` | nombre de ícono · `line` · `glass` | sin ícono · `line` | Ícono decorativo delante del título (`src/base/title-icon.js`). line: Lucide, `icon/md`; glass: `src/base/icons-glass-sm.js`, `icon/2xl`. Pasa al encabezado. Sin Figma (2026-12-29). |
| — | `::part(options)` · `::part(more)` | — | — | Partes para ajustar desde la página (04 Productos alinea «Ver más» con las opciones). |

## Comportamiento

- El encabezado es un `<chint-filter-group-header>` (botón con `aria-expanded`), conectado a las opciones con `src/base/disclosure.js`. Cerrado, las opciones quedan `hidden`.
- Al abrir o cerrar con el encabezado emite `toggle` (`event.detail.open`). Cambiar `open` desde JS no emite el evento.
- Las opciones van en un contenedor con `role="group"`, o `radiogroup` si todas son de selección única (Radio o None), con el título como nombre.
- Con `max-options`, las opciones no se reordenan (2026-12-23; antes lo elegido subía arriba): con la lista plegada se ven las primeras N y, además, las elegidas que quedan más abajo, cada una en su lugar. Las opciones ya vienen de menor a mayor desde `src/data/`. Si hay menos opciones que el tope, no hay botón ni se reordena.
- Búsqueda (`show-search`, `src/base/option-search.js`): compara sin mayúsculas, tildes ni espacios, y con coma decimal igual a punto («10a» encuentra «10 A», «tension» encuentra «Tensión»). Las opciones que no coinciden quedan con `data-chint-search-hidden` (no se toca `hidden`, que la página usa para las opciones sin resultados). Sin coincidencias, el aviso «No hay opciones con «…».» va en una región `role="status"` que siempre está. Enter no envía nada.
- «Ver más» (2026-12-23): desplegada, la lista mide lo mismo que plegada más media opción (el alto se mide antes de abrir, no es un valor fijo) y se desplaza adentro, con `overscroll-behavior: contain`. Antes la columna crecía sin fin (Corriente, con 150 valores). Al buscar no hay scroll.
- Al abrir, el panel entra con un fundido de 180 ms que baja `space/gap/xs` (`src/base/disclosure.js`, solo `opacity` y `transform`); cerrar es instantáneo. Con `prefers-reduced-motion`, solo el fundido (2026-12-23).

## Tokens

- Fondo `color/bg/page`. Gap `space/gap/sm-md` entre encabezado, opciones y divisor.
- Divisor: 1 px (`border/default`) en `color/border/default`.
- Type=Box: `color/bg/soft` (`#f9f9f9`), `radius/lg`, padding `space/padding/md-lg` vertical (20) y `space/padding/lg` lateral (prueba: 24 en Desktop, 20 en Mobile; en Figma es `md` en los cuatro lados).

## Pendientes (TODO)

- «Ver más (n)»: en Figma es un texto suelto en Inter Bold 14 con un azul a mano; en código button Tertiary (`<chint-button type="tertiary">`). Falta cambiarlo en Figma por un button Tertiary.
- El gap entre opciones está enlazado al primitivo `space/6`, sin semántico: se usa `space/gap/xs` (4).
- Buscador del grupo (`show-search`) sin nodo en Figma.
- Movimiento de apertura: duración y curva escritas a mano hasta que existan tokens de movimiento.
