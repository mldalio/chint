# chint-search

Figma: [search · 904:26954](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=904-26954) · Ficha: [doc/search](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1531-6718) (página 00 Documentación) · Flujo: [Buscador general · 406:1261](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=406-1261)

> Enlace al pie de las sugerencias que lleva a la página de resultados con el término buscado. También se activa con Enter cuando no hay ninguna sugerencia resaltada.
> — descripción de las variantes en Figma (el set no tiene descripción)

```html
<chint-search href="/buscar?q=contactor">Ver todos los resultados para “contactor”</chint-search>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Label | contenido | texto | «Ver todos los resultados para “…”». |
| State (Default · Hover) | — |  | `:hover`. |
| — | `href` | URL | Página de resultados con el término (`TODO`: URL, docs/urls.md). |

Enter en la barra sin sugerencia resaltada lo resuelve quien arma el buscador (el navbar navega a la misma URL).

## Tokens

- Padding `space/padding/md`, gap `space/gap/sm`. Texto `role/body-strong` en `color/text/link`; flecha `icon/arrow-right` en `icon/sm`, del color del texto.
- Hover: `color/text/link-hover` y subrayado.

## Pendientes (TODO)

- El set no tiene descripción propia (solo las variantes).
