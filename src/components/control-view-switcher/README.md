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
| — | evento `change` | `detail.view` | — | Al elegir la otra vista. La página cambia la grilla de resultados. |

## Comportamiento

- Dos `<chint-button-icon>` sm: la vista activa en Type=Primary y la otra en Tertiary (así está en Figma). Íconos `list` (icon/view-list) y `layout-grid` (icon/view-grid).
- Cada botón lleva `aria-pressed` y nombre accesible «Lista» o «Grilla»; el grupo se llama «Vista».

## Tokens

- `color/bg/page`, borde `border/default` en `color/border/subtle`, radio `radius/md`, padding `space/padding/sm`, gap `space/gap/xs`.
- Botones: los de button/icon sm (`bg/brand-subtle` e `icon/brand` en Primary; `icon/default` en Tertiary).

## Pendientes (TODO)

- Los nombres accesibles «Lista», «Grilla» y «Vista» no son textos de Figma: salen de los valores de Active view y de la descripción de los íconos.
