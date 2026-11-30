# chint-product-see-more

Figma: [product/see-more · 761:173](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=761-173) · Ficha: [doc/product-see-more](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1425-4851) (página 00 Documentación)

> Pie de grupo para expandir la lista completa. En código: &lt;button aria-expanded&gt;.
> Solo se muestra si el grupo tiene más de 3 productos (ver product/related-group).
> Texto: "Ver los/las [total] [productos del grupo]", con el mismo número que el contador del encabezado (ej.: "Ver las 6 bobinas").
> — descripción del componente en Figma

```html
<chint-product-see-more>Ver las 6 bobinas ↓</chint-product-see-more>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Text | contenido | texto | Lo arma la página con el total del grupo. |
| — | `open` | booleano | `aria-expanded`. Alterna con el clic. Abierto, el texto pasa a «Ver menos ↑» (slot `open-label` para cambiarlo). |
| — | evento `toggle` | `detail.open` | Para que el grupo muestre u oculte las filas que sobran. |

## Tokens

- `color/bg/brand-subtle`, radio `radius/sm`, padding `space/padding/sm-md` y `space/padding/lg`. Texto `role/body-strong` en `color/text/link`; hover `color/text/link-hover` (Figma no lo dibuja).

## Pendientes (TODO)

- Ninguno.
