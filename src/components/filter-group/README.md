# chint-filter-group

Figma: [filter/group · 1174:3446](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1174-3446) · Ficha: [doc/filter-group](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1378-4055) (página 00 Documentación)

> Grupo de filtros: encabezado (filter/group-header, con su estado expuesto) y un slot "Options" donde se agregan instancias de filter/option. Para cerrarlo, poner el encabezado en Collapsed y apagar "Show options". Show divider: línea debajo del grupo para separarlo del siguiente dentro de filter/panel (apagarla en el último grupo).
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
| Show divider | `show-divider` | booleano | apagado | Apagarlo en el último grupo del panel. |

## Comportamiento

- El encabezado es un `<chint-filter-group-header>` (botón con `aria-expanded`), conectado a las opciones con `src/base/disclosure.js`. Cerrado, las opciones quedan `hidden`.
- Al abrir o cerrar con el encabezado emite `toggle` (`event.detail.open`). Cambiar `open` desde JS no emite el evento.
- Las opciones van en un contenedor con `role="group"`, o `radiogroup` si todas son de selección única (Radio o None), con el título como nombre.
- Sin animación de apertura: no hay tokens de movimiento (DESIGN.md §6).

## Tokens

- Fondo `color/bg/page`. Gap `space/gap/sm-md` entre encabezado, opciones y divisor.
- Divisor: 1 px (`border/default`) en `color/border/default`.

## Pendientes (TODO)

- El gap entre opciones está enlazado al primitivo `space/6`, sin semántico: se usa `space/gap/xs` (4).
