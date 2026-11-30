# chint-filter-panel

Figma: [filter/panel · 1294:12682](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1294-12682) · Ficha: [doc/filter-panel](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1389-4101) (página 00 Documentación)

> Panel de filtros completo: encabezado (filter/panel-header, expuesto), divisor y slot Groups con instancias de filter/group. En desktop va en la columna lateral (280 px). En tablet y mobile se usa dentro de filter/drawer.
> — descripción del componente en Figma

```html
<chint-filter-panel show-header show-clear>
  <span slot="title">Filtrar</span>
  <span slot="clear-label">Limpiar filtros</span>
  <chint-filter-group slot="groups" open show-divider>
    <span slot="title">Formato</span>
    <chint-filter-option slot="options" name="formato" value="pdf" show-count>PDF <span slot="count">36</span></chint-filter-option>
  </chint-filter-group>
  <chint-filter-group slot="groups" open>…</chint-filter-group>
</chint-filter-panel>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Show header | `show-header` | booleano | **apagado** | Muestra el encabezado y el divisor. En Figma viene activado. En el drawer va apagado. |
| Header · Title | slot `title` | texto | — | |
| Header · Clear label | slot `clear-label` | texto | — | |
| Header · Show clear | `show-clear` | booleano | apagado | |
| Groups (slot) | slot `groups` | `<chint-filter-group>` | — | Cantidad libre. `show-divider` en todos menos el último. |

## Comportamiento

- «Limpiar filtros» destilda todas las `<chint-filter-option>` de los grupos y emite **un** `chint:clear` (no un `change` por opción). También se puede llamar `panel.clear()`.
- `panel.options` devuelve las opciones de todos los grupos.
- El ancho lo da la columna donde se ubica (280 en Desktop según la pantalla); el panel no fija ancho.

## Tokens

- Fondo `color/bg/page`. Gap `space/gap/md` entre encabezado, divisor y grupos, y entre grupos.
- Divisor: 1 px (`border/default`) en `color/border/default`.
