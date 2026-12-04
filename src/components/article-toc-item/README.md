# chint-article-toc-item

Figma: [article/toc-item · 1246:3663](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1246-3663) (00 Componentes · Componentes — Blog)

> Ítem del índice "En este artículo". State=Active marca la sección visible (scroll spy).
> — descripción del componente en Figma

```html
<nav aria-label="En este artículo">
  <chint-article-toc-item href="#chint-introduccion" active>Introducción</chint-article-toc-item>
  <chint-article-toc-item href="#chint-materiales-necesarios">Materiales necesarios</chint-article-toc-item>
</nav>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Label | contenido (slot por defecto) | texto | — | |
| State | `active` | booleano | apagado | Active = sección visible: `aria-current="location"`. El scroll spy lo maneja `<chint-article-page>`. |
| — | `href` | `#id` | — | Link a la sección. |

## Tokens

- Fila con gap `space/gap/sm-md` y padding vertical `space/padding/xs`; indicador de `border/strong` × `size/accent-sm-height`.
- Default: indicador `color/border/strong`, etiqueta `role/body-sm` en `color/text/secondary`.
- Active: indicador `gradient/brand-vertical` (barra de ítem activo del sistema), etiqueta `role/body-sm-strong` en `color/text/primary`.

## Pendientes (TODO)

- El set está en hex sin variables (#dbdbdb, #212121, #4d4d4d); el indicador activo de Figma es gris oscuro, no el gradiente. Confirmar.
- Padding vertical de 6 sin token (se usa `space/padding/xs`, 4). Sin Hover.
