# download-tile

`<chint-download-tile>` — acceso destacado a una descarga en 01 Home (sección Descargas).

- **Figma:** sin nodo. Prueba del 2026-12-23, pedido del equipo («algo más original» que card/download). `TODO` (diseño): dibujar el set.
- Card `bg/page`, borde `border/subtle`, `radius/xl`; toda la card es un solo `<a>` (`href`).
- Arriba, un escenario con el degradé `gradient/brand` (celeste → azul) y tres hojas dibujadas en CSS (`bg/page`, `radius/sm`, `elevation/card`; la de adelante con `elevation/overlay`) que asoman desde abajo. Decorativo (`aria-hidden`). El contenido de las hojas depende de `kind`:
  - `catalog`: tapa con `gradient/indigo` y título en blanco.
  - `list`: hoja con encabezado `bg/brand` y filas de código y descripción.
  - `library`: un archivo por hoja con su ícono en `icon/brand` (`file-pdf-line`, un ícono propio de línea con «PDF», adelante; `drafting-compass` y `badge-check` atrás). Las dos hojas de atrás van al `opacity/scrim` (55 %). 
- Hover (o foco de teclado): las hojas de atrás se abren en abanico y la de adelante sube; borde `border/brand`; el botón pasa a `bg/brand` con ícono `icon/inverse`, sin moverse. Con `prefers-reduced-motion`, sin transición.
- Abajo: título `role/heading-3` (h3 de la página por slot), bajada `role/body` en `text/secondary` y acción `role/body-strong` en `text/link`: con el botón del ícono (`bg/brand-subtle`, `size/thumbnail-sm`, `radius/md`) a la derecha, separada por un divisor `border/subtle`. Escenario en proporción 4:3.
- `TODO` (diseño): proporción del escenario (16:10), tamaño y giros de las hojas y movimiento sin token.

| Atributo | Valores |
| --- | --- |
| `kind` | `catalog` (por defecto) · `list` · `library` |
| `href` | destino del link |
| `target` | opcional, se pasa al link (`_blank` abre en otra pestaña, con `rel="noopener"`) |
| `action-icon` | `arrow-right` (por defecto, lleva a otra página) · `download` (baja un archivo) |

| Slot | Contenido |
| --- | --- |
| `title` | `<h3>` con el nombre |
| `description` | bajada: qué se encuentra en el archivo |
| `summary` | opcional: bajada corta que reemplaza a `description` en Mobile (`horizontal`) y en Tablet (`vertical`). Las bajadas están pensadas para no pasar de dos líneas |
| `action-label` | texto de la acción |
| `sheet-front` · `sheet-left` · `sheet-right` | `<img>` opcional de la hoja de adelante y de las dos de atrás: reemplaza el dibujo de esa hoja, a sangre y recortada al formato A4 (`object-fit: cover`, desde arriba). Imágenes verticales en proporción A4, por ejemplo 840 × 1188 px, con `alt=""` (son decorativas) |

```html
<chint-download-tile kind="list" href="/lista-de-productos.pdf" action-icon="download">
  <h3 slot="title">Lista de productos</h3>
  <span slot="description">Códigos para armar tu pedido.</span>
  <span slot="action-label">Descargar lista</span>
</chint-download-tile>
```

## `layout`

`vertical` (por defecto, 01 Home) u `horizontal` (05 Descargas, 2026-12-28): la ilustración va al costado del texto, para un acceso más bajo.

En Mobile, `horizontal` es una fila compacta: miniatura, título (`role/body-lg`), bajada (`summary`, o `description` si no hay; `role/body-sm`) y el botón del ícono; la etiqueta de la acción queda solo para lectores de pantalla.
