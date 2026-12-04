# chint-callout-info

Figma: [callout/info · 1246:3638](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1246-3638) (00 Componentes · Componentes — Blog)

> Nota destacada dentro del contenido (advertencias o consejos importantes).
> — descripción del componente en Figma

```html
<chint-callout-info>Importante<span slot="text">Nunca omitas el enclavamiento entre los contactores…</span></chint-callout-info>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Title | contenido (slot por defecto) | texto | |
| Text | slot `text` | texto | |

El host tiene `role="note"`. El ícono (`info`, `icon/lg`) es decorativo.

## Tokens

- Caja `color/bg/subtle`, `radius/lg`, padding `space/padding/lg`, gap `space/gap/md`.
- Ícono `color/icon/default`. Título `role/body-strong` y texto `role/body` en `color/text/primary`, gap `space/gap/xs`.

## Pendientes (TODO)

- El set está en hex sin variables (fondo #f3f3f3, radio 16, textos #212121 y #333).
