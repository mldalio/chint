# chint-filter-group

Figma: [filter/group · 1541:16520](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1541-16520) · Ficha: [doc/filter-group](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1378-4055) (página 00 Documentación)

> Grupo de filtros: encabezado (filter/group-header, con su estado expuesto) y un slot "Options" donde se agregan instancias de filter/option. Para cerrarlo, poner el encabezado en Collapsed y apagar "Show options". Show divider: línea debajo del grupo para separarlo del siguiente dentro de filter/panel (apagarla en el último grupo). Type=Divider: grupos separados por línea dentro de filter/panel. Type=Box: cada grupo en su caja (color/bg/container, radius/lg, padding space/padding/md), como la columna de filtros de 04 Productos y el panel de filtros en Mobile; sin divisor.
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

## Comportamiento

- El encabezado es un `<chint-filter-group-header>` (botón con `aria-expanded`), conectado a las opciones con `src/base/disclosure.js`. Cerrado, las opciones quedan `hidden`.
- Al abrir o cerrar con el encabezado emite `toggle` (`event.detail.open`). Cambiar `open` desde JS no emite el evento.
- Las opciones van en un contenedor con `role="group"`, o `radiogroup` si todas son de selección única (Radio o None), con el título como nombre.
- Con `max-options`, lo elegido sube arriba de la lista (con `order`, sin mover nodos, para no perder el foco) y se ve aunque haya más elegidas que el tope. Las opciones ya vienen de menor a mayor desde `src/data/`. Si hay menos opciones que el tope, no hay botón ni se reordena.
- Sin animación de apertura: no hay tokens de movimiento (DESIGN.md §6).

## Tokens

- Fondo `color/bg/page`. Gap `space/gap/sm-md` entre encabezado, opciones y divisor.
- Divisor: 1 px (`border/default`) en `color/border/default`.
- Type=Box: `color/bg/table-header` `#f9f9f9` (prueba 2026-12-09; en Figma es `color/bg/container`), `radius/lg`, padding `space/padding/md` vertical y `space/padding/lg` lateral (prueba: 24 en Desktop, 20 en Mobile; en Figma es `md` en los cuatro lados).

## Pendientes (TODO)

- «Ver más (n)»: en Figma es un texto suelto en Inter Bold 14 con un azul a mano; en código button Tertiary (`<chint-button type="tertiary">`). Falta cambiarlo en Figma por un button Tertiary.
- El gap entre opciones está enlazado al primitivo `space/6`, sin semántico: se usa `space/gap/xs` (4).
