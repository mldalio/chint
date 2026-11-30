# chint-carousel-arrow

Figma: [carousel/arrow · 761:170](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=761-170) · Ficha: [doc/carousel-arrow](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1369-3813) (página 00 Documentación)

> Flecha de carrusel, 44×44 (área táctil mínima). Necesita aria-label "Anterior"/"Siguiente".
> — descripción del componente en Figma

```html
<chint-carousel-arrow direction="previous"></chint-carousel-arrow>
<chint-carousel-arrow direction="next"></chint-carousel-arrow>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Direction | `direction` | `previous` · `next` | `previous` | Ícono `arrow-left` / `arrow-right`. |
| — | `aria-label` | texto | «Anterior» / «Siguiente» | Los textos de la descripción de Figma. |
| — | `disabled` · `href` · `target` |  |  | Como en button (`src/base/action-element.js`). |

## Tokens

- 44 × 44 = ícono `icon/md` (20, trazo 1.75) + `space/padding/sm-md` por lado.
- Fondo `color/bg/brand-subtle`, borde interior `color/bg/highlight` de `border/default`, ícono `color/icon/brand`, radio `radius/full`.
- Foco: anillo estándar.

## Pendientes (TODO)

- Figma no define Hover, Pressed ni Disabled (Disabled solo cambia el cursor).
