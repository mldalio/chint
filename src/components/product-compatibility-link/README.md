# chint-product-compatibility-link

Figma: [product/compatibility-link · 761:118](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=761-118) · Ficha: [doc/product-compatibility-link](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1441-4841) (página 00 Documentación)

> Aviso de compatibilidad en la ficha de un accesorio: a qué productos le sirve. En código, todo el bloque es un enlace a la pestaña Compatibilidad.
> — descripción del componente en Figma

```html
<chint-product-compatibility-link href="#compatibilidad">
  <img slot="image" src="…" alt="">
  Encaja en 2 contactores
  <span slot="detail">NXC-25 y NXC-32, del rango 25-38A.</span>
  <span slot="action">Ver ↓</span>
</chint-product-compatibility-link>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Title | contenido | texto | Lo arma la página con los datos (cantidad y tipo de producto). |
| Detail | slot `detail` | texto | Modelos compatibles. |
| Action | slot `action` | texto | Por defecto «Ver ↓» (texto de Figma). |
| Image (capa) | slot `image` | `<img>` | Foto del producto. Si no llega, la miniatura no se muestra. |
| — | `href` | URL | Destino: la pestaña Compatibilidad de la ficha. Todo el bloque es un solo `<a>`. |

## Tokens

- Fondo `color/bg/brand-subtle`, borde `border/default` en `color/border/brand`, radio `radius/sm`, padding `space/padding/md`, gap `space/gap/md`.
- Miniatura `size/thumbnail` en `color/bg/subtle`, radio `radius/xs`, padding `space/padding/2xs` (la imagen la llena).
- Title `role/body-lg-strong` en `color/text/primary`; Detail `role/body-sm` en `color/text/secondary`; Action `role/body-sm` en `color/text/link` (hover `color/text/link-hover`, Figma no lo dibuja).

## Pendientes (TODO)

- Ninguno.
