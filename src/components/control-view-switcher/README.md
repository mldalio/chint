# chint-control-view-switcher

Figma: [control/view-switcher · 446:2644](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=446-2644) · Ficha: [doc/control-view-switcher](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1414-4626) (página 00 Documentación)

> Alterna resultados entre vista lista y grilla. Usar en Encabezado de segmento.
> — descripción del componente en Figma

```html
<chint-control-view-switcher active-view="list"></chint-control-view-switcher>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Active view | `active-view` | `list` · `grid` | `list` | También `.activeView` en JS. |
| — | `size` | `md` | 48 · 56 | `md`: 48 en todos los anchos. Sin él, 48 por debajo de 1024 y 56 desde 1024. Lo pone results/toolbar con `sort-type="text"` (2026-12-29). |
| — | evento `change` | `detail.view` | — | Al elegir la otra vista. La página cambia la grilla de resultados. |

## Comportamiento

- Dos `<chint-button-icon>`: la vista activa en Type=Primary y la otra en Tertiary (así está en Figma). Tamaño a la altura del buscador de results/toolbar: md (48) por debajo de 1024 y lg (56) desde 1024 (2026-12-23; en Figma, sm). El corte es `64em`, como results/toolbar (2026-12-28). Íconos `list` (icon/view-list) y `layout-grid` (icon/view-grid).
- Cada botón lleva `aria-pressed` y nombre accesible «Lista» o «Grilla»; el grupo se llama «Vista».

## Tokens

- Sin caja (prueba del 2026-12-22): solo los dos botones, gap `space/gap/xs`.
- Botones: los de button/icon md y lg (`bg/brand-subtle` e `icon/brand` en Primary; `icon/default` en Tertiary).

## Pendientes (TODO)

- Figma muestra una caja con borde y botones sm: reflejar la versión sin caja y a la altura del buscador. Los nombres accesibles «Lista», «Grilla» y «Vista» están en la descripción del set en Figma.
