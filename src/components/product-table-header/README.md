# chint-product-table-header

Figma: [product/table-header · 757:149](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=757-149) · Ficha: [doc/product-table-header](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1421-4725) (página 00 Documentación)

> Encabezado de grupo en la tabla de especificaciones (Generales, Eléctricas, etc.).
> — descripción del componente en Figma

```html
<chint-product-table-header><h3>Eléctricas</h3></chint-product-table-header>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Title | contenido (slot por defecto) | texto o un `h2`–`h4` de la página | El componente no crea encabezados: si el título es un encabezado, lo escribe la página. |

## Tokens

- `color/bg/soft` (antes `bg/table-header`, 2026-12-09), padding `space/padding/md` y `space/padding/lg`, línea inferior `border/default` en `color/border/default`.
- Título `role/body-lg` en `color/text/primary`.

## Pendientes (TODO)

- La ficha usa product/spec-group, que tiene su propio encabezado (con cantidad y padding de 14). Confirmar si table-header sigue haciendo falta o se reemplaza.
