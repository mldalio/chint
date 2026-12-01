# chint-text-eyebrow

Figma: [text/eyebrow · 860:296](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=860-296) · Ficha: [doc/text-eyebrow](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1358-3719) (página 00 Documentación)

> Antetítulo (eyebrow) en mayúsculas sobre un título: NOSOTROS, NOVEDAD, BLOG TÉCNICO. Solo decorativo; en código va como <p> encima del <h1>/<h2>, no como encabezado.
> — descripción del componente en Figma

```html
<chint-text-eyebrow>Nosotros</chint-text-eyebrow>
<h2>Más de 30 años en energía eléctrica</h2>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Label | contenido (slot por defecto) | texto en caja normal | — | La mayúscula la pone el estilo (`text-transform`). |

## Tokens

- `role/label-strong` en `color/text/brand`, en mayúsculas, con tracking de 6 % (capa Label en Figma; `letter-spacing: 0.06em`).
- El host tiene rol `paragraph` (ElementInternals): es un párrafo, no un encabezado.

## Pendientes (TODO)

- Ninguno.
