# chint-product-media

Figma: [product/media · 1510:4979](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1510-4979) · visor: [product/media-viewer · 1510:5008](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1510-5008) · Ficha: doc/product-media (página 00 Documentación)

> Foto del producto en la ficha (siempre una): panel color/bg/subtle con la foto entera adentro, zoom al pasar el mouse, botón Ampliar (visor a pantalla completa) y Compartir.

Se construyó primero en código a pedido del equipo (2026-12-01, a partir de la ficha de Macroled) y después se pasó a Figma.

```html
<chint-product-media slot="image" share-title="NXC-25">
  <img src="https://s3.coresagroup.com/CHINT/B2B/925735.png" alt="Contactor NXC-25">
</chint-product-media>
```

## Props

| Figma | En código | Notas |
| --- | --- | --- |
| Photo | `<img>` hijo | `src` y `alt`. El componente arma sus propias copias (foto, zoom y visor). Si cambia, se actualiza. |
| Show share | — | Siempre en la ficha. |
| State (Default · Zoom) | — | El zoom es hover (`(hover: hover) and (pointer: fine)`, desde 1024 px). |
| Breakpoint | — | Media query. |
| product/media-viewer | `openViewer()` | Visor `<dialog>` modal a pantalla completa en `bg/page` con cerrar; Esc cierra. |
| — | `share-title` | Título que se pasa a la hoja de compartir del sistema. Por defecto, `document.title`. |

## Comportamiento

- **Panel:** 1:1 a todo el ancho de la columna, `color/bg/subtle` con `radius/xl` y padding `space/padding/2xl`. Tope de alto: alto de la ventana − `layout/navbar-height` − 2 × `space/section/lg`, para que la foto, las migas y Compartir entren en pantalla debajo del navbar fijo (el tope achica el alto, no el ancho).
- **Foto:** entra entera (`object-fit: contain`) en el área del panel menos el padding, sea vertical, apaisada o cuadrada; nunca se recorta. `mix-blend-mode: multiply` funde el fondo blanco de las fotos opacas con el panel: las transparentes y las de fondo blanco se ven iguales.
- **Zoom:** lupa circular que sigue el cursor sobre la foto (queda dentro del panel, no tapa la columna de datos), con la foto al 250 %. Decorativo (`aria-hidden`). En Tablet y Mobile no hay zoom: tocar la foto abre el visor.
- **Ampliar:** button/icon Primary sm con `zoom-in` (icon/zoom-in), arriba a la derecha del panel. Clic en la foto también abre el visor.
- **Compartir:** button Secondary sm con `share-2` (icon/share). Con pantalla táctil usa la hoja nativa (`navigator.share`); con mouse copia el enlace y muestra «Enlace copiado» (`role="status"` para lectores de pantalla).
- **Foto rota o sin foto:** placeholder/image, sin Ampliar ni zoom.
- **Carga:** mientras la foto nueva no llegó (la primera o al cambiar de variante), un anillo azul gira en el centro del panel. La foto anterior se queda hasta que la nueva está lista.

## Tokens

- Panel `color/bg/subtle`, `radius/xl`, padding `space/padding/2xl`; Ampliar a `space/padding/md` del borde.
- Gap entre panel y Compartir `space/gap/sm-md`.
- Zoom: borde `color/border/subtle`, `radius/xl`, `elevation/overlay`, separado `space/gap/3xl` del panel.
- Visor: `color/bg/page`; barra con padding `space/padding/md` · `layout/gutter`.
- «Enlace copiado»: `role/label-lg` en `text/success`.

## Pendientes (TODO)

- Duración del fundido del zoom y del aviso (120 ms fijos): no hay tokens de movimiento.
- Factor de zoom (250 %) y tope de alto de la foto: confirmar con diseño.
- El visor no tiene scrim (no hay token): es a pantalla completa sobre `bg/page`.
