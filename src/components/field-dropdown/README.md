# chint-field-dropdown

Figma: [field/dropdown · 1154:3601](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1154-3601) · Ficha: [doc/field-dropdown](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1402-4565) (página 00 Documentación)

> Campo desplegable con etiqueta visible. Borde color/border/control (≥3:1, WCAG 1.4.11). En código: &lt;label&gt; asociada al &lt;select&gt; o combobox. State=Closed / Open: en el prototipo, clic en el control abre y cierra el menú.
> Label: "Show Label" lo muestra arriba del control; "Label inside" lo muestra dentro, antes del valor ("Label: Valor"). Usar uno u otro. El menú abierto queda anclado 8 px debajo del control con o sin label.
> — descripción del componente en Figma

```html
<chint-field-dropdown name="tipo" show-label>
  <span slot="label">Tipo de contenido</span>
  <chint-dropdown-option slot="options" value="todos">Todos los contenidos</chint-dropdown-option>
  <chint-dropdown-option slot="options" value="fichas">Fichas técnicas</chint-dropdown-option>
  <chint-dropdown-option slot="options" value="cad" unavailable>CAD</chint-dropdown-option>
</chint-field-dropdown>

<chint-field-dropdown name="orden" label-inside>
  <span slot="label">Ordenar</span>
  <chint-dropdown-option slot="options" value="az" selected>Nombre A–Z</chint-dropdown-option>
  <chint-dropdown-option slot="options" value="za">Nombre Z–A</chint-dropdown-option>
</chint-field-dropdown>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Label | slot `label` | texto | — | Siempre es el nombre accesible, aunque no se muestre. |
| Show Label | `show-label` | booleano | **apagado** | En Figma viene activado. Etiqueta arriba del control. |
| Label inside | `label-inside` | booleano | apagado | «Label: Valor» dentro del control. Usar uno u otro. |
| — | `text-label` | booleano | apagado | Solo con `type="text"` y `label-inside`: muestra la etiqueta, sin dos puntos («Ordenar por  Recomendados ⌄»); en Mobile queda solo el valor. Lo pone results/toolbar con `sort-type="text"` (2026-12-29). Sin Figma. |
| Size | `size` | `md` · `sm` | `md` | md: control de 58 (formularios). sm: 48 (56 con `radius/lg` desde 1024), `radius/md`, borde `border/subtle` sin sombra, hover y foco como search/bar (2026-12-23). Lo usa «Ordenar por» en `<chint-results-toolbar>`. |
| Type | `type` | `field` · `text` · `chip` | `field` | text (2026-12-21): sin caja, «Ordenar por: valor ⌄». Desde 2026-12-23 `<chint-results-toolbar>` ya no lo usa (el orden es Size=sm); etiqueta en `text/secondary` (con `label-inside`), valor en strong, chevron `icon/sm`, menú alineado a la derecha. Por debajo de 480 px se oculta la etiqueta. |
| — | `filter` | booleano | apagado | Filtro de una página. Con un valor elegido: línea `border/brand` de 1 px y texto en `text/brand` strong. Un solo ícono, la flecha: se quita eligiendo la primera opción (valor vacío, «Todas las familias»). Sin elegir: texto strong en `icon/muted`. Reemplaza a `clearable`, que sumaba una × (2026-12-30). Sin Figma. |
| — | `searchable` | booleano | apagado | Buscador dentro del menú («Buscar <etiqueta>»); se limpia al cerrar. Sin Figma. |
| — | `sheet` | booleano | apagado | Por debajo de 1024 el menú se abre desde abajo en un `<dialog>` modal (handle, título, Cerrar, foco atrapado; 2026-12-30) con velo `bg/inverse` a `opacity/scrim`. Sin Figma. |
| — | `fill` | booleano | apagado | Relleno gris plano, sin borde ni sombra; hover y foco pasan a blanco con el anillo suave de search/bar (`border/brand-soft`, y `border/brand` abierto o con foco). Con `aria-invalid="true"` en el host, borde `border/error`. Hoy lo usa solo el formulario de `<chint-contact-page>`; «Ordenar por» ya no (es Size=sm sin relleno). Decisión 2026-12-18. Gris `color/bg/subtle` (2026-12-22: antes `color/bg/soft`, que ya no usaba nadie); un formulario puede pedir otro con la variable `--chint-field-fill`. **TODO:** propiedad sin reflejar en Figma. |
| State=Open | `open` | booleano | apagado | Lo cambia el usuario; también se puede poner por JS. |
| (slot Options de dropdown/menu) | slot `options` | `<chint-dropdown-option>` | — | |
| — | `name` · `value` · `form` | texto | `value` = la opción elegida | Form-associated: se envía en un `<form>` y vuelve a la opción inicial con `reset()`. |

`type="chip"` es la caja de los filtros en la fila que se desliza en Mobile y Tablet de 05 Descargas. Partes para estilar desde afuera: `value` e `inline-label`.

## Comportamiento

- El control es un `<button>` con `aria-haspopup="listbox"`, `aria-expanded` y, como nombre accesible, la etiqueta y el valor.
- Clic, Enter o Espacio abren y cierran; flecha abajo o arriba abren. Al abrir, el foco va a la opción elegida.
- Elegir una opción cierra el menú, devuelve el foco al control y emite `input` y `change` (solo si cambió el valor).
- Esc cierra y devuelve el foco. Clic afuera o Tab fuera del campo cierran sin elegir.
- Como un `<select>`: si ninguna opción tiene `selected`, vale la primera que se puede elegir.
- Sin etiqueta propia (por ejemplo dentro de `<chint-variant-selector>`), toma como nombre accesible la propiedad `fallbackLabel`, que pone el contenedor.
- `focus()` lleva el foco al control (el host no es enfocable). Lo usa la ficha para devolver el foco al cambiar de variante (2026-12-23).
- Error de un formulario: con `aria-invalid="true"` en el host, el control interno también lo informa, y la propiedad `describedByElements` (array con el elemento del mensaje) lo vincula para lectores de pantalla (2026-12-30).
- El menú se abre 8 px debajo del control, con su mismo ancho, en la capa 2 (DESIGN.md §2 · Capas).

## Tokens

- Etiqueta `role/body` en `color/text/secondary`; gap `space/gap/sm`.
- Control: alto 58, padding `space/padding/md`, `color/bg/page`, borde `border/default` en `color/border/control`, radio `radius/lg`, sin sombra (2026-12-21).
- Valor `role/body` en `color/text/primary`, con puntos suspensivos si no entra. Etiqueta interna en `color/text/secondary`.
- Chevron `chevron-down` / `chevron-up` (`icon/md`) en `color/icon/muted`, a 16 del valor.

## Pendientes (TODO)

- Gap de 6 entre la etiqueta interna y el valor, sin token: se usa `space/gap/xs` (4).
- `filter`, `searchable`, `sheet` y `type="chip"` sin Figma.
- `sheet`: sin arrastre para cerrar (el handle es decorativo).
- El gris del filtro sin elegir usa `color/icon/muted` (#6e6e6e): no hay un token de texto con ese valor.
- Figma no tiene Hover, Focus ni Disabled del control, ni variante Mobile: el foco usa el anillo estándar. Size=sm tiene Hover y Open como search/bar solo en código (2026-12-23).
- Size=sm en Figma usa `border/default`; en código `border/subtle` (2026-12-23).
