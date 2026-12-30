# chint-filter-group-header

Figma: [filter/group-header · 1174:3445](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1174-3445) · Ficha: [doc/filter-group-header](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1378-3959) (página 00 Documentación)

> Encabezado de un grupo de filtros: título y flecha para abrir/cerrar. Se usa dentro de filter/group.
> — descripción del componente en Figma

Normalmente no se escribe a mano: `<chint-filter-group>` lo arma en su Shadow DOM y le pasa el título.

```html
<chint-filter-group-header open>Cantidad de polos</chint-filter-group-header>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Title | contenido (slot por defecto) | texto | — | |
| State | `open` | booleano: Expanded = `open`, Collapsed = sin `open` | **Collapsed** | En Figma viene en Expanded. Pone `aria-expanded` en el botón y cambia la flecha (`chevron-up` / `chevron-down`). |
| — | `icon` | `plus` | flecha | `plus`: + cerrado y − abierto (`icon/md`) en lugar de la flecha, como faq/item. Sin Figma (2026-12-29). |
| — | `title-icon` · `title-icon-type` | nombre de ícono · `line` · `glass` | sin ícono · `line` | Ícono decorativo delante del título (`src/base/title-icon.js`). line: Lucide, `icon/md`; glass: `src/base/icons-glass-sm.js`, `icon/2xl`.  Sin Figma (2026-12-29). |

## Comportamiento

- Es un `<button>` (Tab, Enter, Espacio). El elemento no cambia `open` solo: lo maneja `<chint-filter-group>` con `src/base/disclosure.js`. La propiedad `.trigger` es el botón interno.

## Tokens

- Título `role/body-lg-strong` en `color/text/primary`; flecha `icon/sm` (16) en `color/icon/default`. Gap `space/gap/sm`. Alto 28 (interlineado de body-lg).
- Hover (2026-12-23): título en `color/text/brand` y flecha en `color/icon/brand`, con un fundido de color de 120 ms. No cambia el peso.

## Pendientes (TODO)

- Figma no tiene Hover ni Focus: el Hover está solo en código (2026-12-23) y el foco usa el anillo estándar.
