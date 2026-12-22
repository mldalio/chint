# chint-product-mini-card

Figma: [product/mini-card · 1246:3645](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1246-3645) (00 Componentes · Componentes — Blog)

> Producto relacionado compacto para sidebars: foto, nombre y link a la ficha.
> — descripción del componente en Figma

```html
<chint-product-mini-card href="/productos/nxc-25-220v-50-60hz">
  <img slot="image" src="…" alt="">
  Contactor CHINT NXC-25
  <span slot="link">Ver producto</span>
</chint-product-mini-card>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Name | contenido (slot por defecto) | texto | De los datos. |
| Link | slot `link` | texto | «Ver producto». |
| Photo | slot `image` | `<img alt="">` | Foto entera (`contain`) en `multiply`. Sin foto, el recuadro queda vacío. |
| — | `href`, `target` | | Toda la card es un `<a>` a la ficha. |

## Tokens

- Fila con gap `space/gap/md`; textos con gap `space/gap/xs` en `color/text/primary`: nombre `role/body-sm-strong`, link `role/label-lg`.
- Foto sobre `color/bg/subtle`, `radius/md`.
- Foco: anillo estándar alrededor de la card.

## Pendientes (TODO)

- El set está en hex sin variables. Foto de 72 sin token: se usa `size/thumbnail-lg` (80).
- Sin Hover en Figma. En código (2026-12-22): el nombre pasa a `text/brand` y «Ver producto» a `text/link` subrayado, sin relleno (igual que card/family y card/product).
