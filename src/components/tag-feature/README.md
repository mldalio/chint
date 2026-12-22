# chint-tag-feature

Figma: [tag/feature · 414:913](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=414-913) · Ficha: [doc/tag-feature](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1358-3676) (página 00 Documentación)

> Etiqueta solo visual (no interactiva) para características técnicas. Unifica chip/característica y chip/característica interactiva.
> — descripción del componente en Figma

```html
<chint-tag-feature>220 VCA</chint-tag-feature>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Label | contenido (slot por defecto) | texto | — | Viene de los datos. |
| State | — | Default | — | No es interactiva. |

## Tokens

- Fondo `color/bg/soft` con borde interno de `border/default` en `color/border/subtle` (muy sutil, no suma alto), texto `role/label-strong` (bold) en `color/text/muted` (2026-12-22, pedido del equipo; contraste bajo, ver `text/muted` en DESIGN.md §4).
- Padding `space/padding/xs` + `space/padding/sm-md`, radio `radius/full`. Alto 24.
- Texto que no entra: se corta con «…».

## Pendientes (TODO)

- Ninguno.
