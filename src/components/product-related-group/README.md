# chint-product-related-group

Figma: [product/related-group · 1265:3484](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1265-3484) · Ficha: [doc/product-related-group](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1494-5548) (página 00 Documentación)

> Grupo de productos relacionados (repuestos, accesorios) con encabezado, filas en un slot y pie "Ver todo" opcional. Items: slot para product/related-row; el espaciado y los radios ya están resueltos, solo hay que soltar filas. Header y See more están expuestos para editar título, categoría, contador, descripción y texto del pie desde la instancia. Regla: Items muestra hasta 3 filas. Show see more = true solo si el total del grupo (Count) es mayor a 3; con 3 o menos se muestran todas las filas y no hay pie.
> — descripción del componente en Figma

Anotación de Figma: «Ver todo» expande la lista en el lugar (`<button aria-expanded>`); al expandir, se muestran todas las filas.

```html
<chint-product-related-group open>
  <span slot="title">Contactos auxiliares</span>
  <span slot="see-more">Ver los 9 contactos auxiliares ↓</span>
  <chint-product-related-row href="/productos/…" show-arrow>Contacto auxiliar frontal 1NA+1NC <span slot="detail">NXC-AUX F4-11</span></chint-product-related-row>
  …
</chint-product-related-group>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Header · Title | slot `title` | texto | — | Título del product/group-header. |
| Header · Count | — | — | — | Se calcula: cantidad de filas. |
| Header · State (Open · Closed) | `open` | booleano | apagado | Acordeón: cierra filas y pie. Emite `toggle` (`detail.open`). |
| Items | filas hijas | `<chint-product-related-row>` | — | Cantidad libre; se muestran 3 hasta expandir. Cada fila recibe `role="listitem"`. |
| Show see more · See more · Text | slot `see-more` | texto | — | Se muestra solo con más de 3 filas. Abierto: «Ver menos ↑» (product/see-more). |
| — | `expanded` | booleano | apagado | Lista completa (lo alterna el pie). |

## Comportamiento

- Los hijos se reparten con asignación manual de slots (`slotAssignment: 'manual'`): las filas que no se muestran quedan sin asignar (fuera de la vista y del orden de tabulación), sin tocar el HTML.
- Encabezado: `<button aria-expanded>` conectado al panel con `src/base/disclosure.js`.

## Tokens

- `color/bg/page` (sin gris desde 2026-12-21; antes `bg/soft`), borde `border/default` en `color/border/default`, `radius/lg`.
- Filas con padding `space/padding/sm` y gap `space/gap/sm`. Pie en `color/bg/brand-subtle` con padding `space/padding/sm` (sin arriba).

## Pendientes (TODO)

- Padding y gap de las filas: en Figma usan el primitivo `space/8` (en código `space/padding/sm` y `space/gap/sm`).
