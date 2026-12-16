# chint-modal-product-downloads

Figma: [modal/product-downloads · 1279:5586](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1279-5586) · Ficha: [doc/modal-product-downloads](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1548-6983) (página 00 Documentación)

> Lista todas las descargas de un producto. Se abre desde «Descargas» en card/product.
> Size=Desktop: modal centrado de layout/modal-width (560) como máximo. Size=Mobile: bottom sheet anclado abajo, a todo el ancho, con handle. Detrás, scrim color/bg/inverse a opacity/scrim.
> Header: imagen, nombre (Product name) y descripción (Description) del producto, y Cerrar (button/icon Secondary md). Downloads: slot con download/row (Breakpoint según el tamaño). Show image se edita desde la instancia.
> — descripción del componente en Figma

```html
<chint-modal-product-downloads id="descargas" show-image>
  <img slot="image" src="…" alt="">
  <span slot="name">NXC-25 110V 50/60Hz</span>
  <span slot="description">Contactor 3 polos + Aux. 1NA</span>
  <chint-download-row icon="file-text" href="…">Ficha técnica<span slot="format">PDF</span></chint-download-row>
  <chint-download-row icon="drafting-compass" href="…">Plano CAD 2D<span slot="format">DWG</span></chint-download-row>
</chint-modal-product-downloads>

<script type="module">
  // card/product emite chint:downloads al tocar «Descargas»: la página arma el modal con src/data/ (getProductDownloads).
  document.querySelector('#descargas').show();
</script>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Product name | slot `name` | texto | — | Nombre accesible del diálogo. |
| Description | slot `description` | texto | — | Sin dato, no se muestra. |
| Show image | `show-image` + slot `image` | booleano · `<img alt="">` | **apagado** | En Figma viene activado. Sin imagen, placeholder/image. |
| Downloads (slot) | hijos | `<chint-download-row>` | — | Lista (`role="list"`). |
| Size | — | | | Media query: modal centrado desde 768; bottom sheet en Mobile. |
| — | `open` · `show()` · `close()` | | cerrado | `<dialog>` con `showModal()`. Evento `toggle` (`detail.open`). |

## Comportamiento

- `<dialog>` modal en el top layer: foco atrapado, Esc y clic en el scrim cierran; el foco vuelve a lo que lo abrió.
- Cuerpo con desplazamiento propio si no entra (alto máximo: la pantalla menos `layout/gutter` arriba y abajo; en Mobile, 88 %).
- Sin animación de entrada: no hay tokens de movimiento.

## Tokens

- Desktop: `color/bg/page`, `radius/xl`, `elevation/overlay`, ancho `layout/modal-width` (con `layout/gutter` de margen), padding `space/padding/lg`, gap `space/gap/lg`.
- Header: imagen `size/thumbnail-lg` (Mobile `size/thumbnail`), gap `space/gap/md`; nombre `role/body-lg-strong`, descripción `role/body-sm` en `color/text/secondary` (gap `space/gap/xs`).
- Lista: gap `space/gap/sm`.
- Mobile: esquinas superiores `radius/xl`, handle `size/handle-*` en `color/border/strong`, padding `space/padding/md`, gap `space/gap/md`.
- Scrim: `color/bg/inverse` a `opacity/scrim`.

## Pendientes (TODO)

- Datos: la ficha técnica se genera al descargar, con los datos de la ficha. Faltan los demás tipos de archivo y su formato (`getProductDownloads` en `src/data/productos.js`).
- Sin arrastre para cerrar el bottom sheet (el handle es decorativo).
