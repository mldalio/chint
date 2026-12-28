# chint-accent

Figma: [accent · 421:2476](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=421-2476)

> Acento gráfico de marca (barras en degradé) que acompaña títulos y menús. Menu=Default para títulos de sección; Menu=Menu2 para el menú. Es decorativo: en código va con aria-hidden.
> — descripción del componente en Figma

```html
<chint-accent menu="menu2"></chint-accent>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Menu | `menu` | `default` · `menu2` | `default` | Default 6 × 24 (`size/accent-sm-*`); Menu2 8 × 32 (`size/accent-*`). |

## Tokens

`gradient/brand-vertical`, `radius/2xs`, `size/accent-width` · `size/accent-height`, `size/accent-sm-width` · `size/accent-sm-height`.

## Notas

- Radio `radius/2xs` (2026-12-18): con `radius/xs`, sobre un ancho de 6 u 8, las puntas quedaban totalmente redondeadas. `TODO` (diseño): reflejarlo en Figma.
- Dónde se usa: `<chint-section-heading>` (Menu2) y `<chint-menu-family>` Selected (Default).
- `TODO` (diseño): la descripción de Figma dice «Menu=Default para títulos de sección; Menu=Menu2 para el menú», pero en el sitio se usa al revés (títulos de sección con Menu2, menú con Default, medidas de DESIGN.md §5).
