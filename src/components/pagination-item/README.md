# chint-pagination-item

Figma: [pagination/item · 1119:3502](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1119-3502) · Ficha: [doc/pagination-item](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1369-3864) (página 00 Documentación)

> Ítem de paginación. Type=Page (número, con estado Current para la página actual), Prev/Next (anterior/siguiente; en mobile apagar "Show label" para dejar solo la flecha), Ellipsis (separador "…", no interactivo). Estados alineados con el resto del sistema: Hover = color/bg/subtle, Focus = borde 2 px color/border/focus, Current = color/bg/brand. Disabled solo aplica a Prev/Next (primera o última página).
> — descripción del componente en Figma

```html
<nav aria-label="Paginación">
  <chint-pagination-item type="prev" href="?p=1" show-label></chint-pagination-item>
  <chint-pagination-item type="page" href="?p=1">1</chint-pagination-item>
  <chint-pagination-item type="page" current>2</chint-pagination-item>
  <chint-pagination-item type="ellipsis"></chint-pagination-item>
  <chint-pagination-item type="next" href="?p=3" show-label></chint-pagination-item>
</nav>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Type | `type` | `prev` · `next` · `page` · `ellipsis` | `prev` |  |
| Number | contenido | número | — | Type=Page. En Prev/Next el contenido reemplaza «Anterior» / «Siguiente». |
| Show label | `show-label` | booleano | **apagado** | En Figma viene activado. Sin texto, el link lleva `aria-label` «Anterior» / «Siguiente». |
| State=Current | `current` | booleano | apagado | Solo Page: `aria-current="page"`. |
| State=Disabled | `disabled` | booleano | apagado | Prev/Next en la primera o última página. |
| State (Hover, Focus) | — |  |  | Pseudoclases. |
| — | `href` | URL | — | Con `href` es un `<a>`; si no, un `<button>`. |

## Tokens

- Alto 40: `space/padding/sm` + interlineado 24; Prev/Next con padding horizontal `space/padding/sm-md`; Page y Ellipsis 40 × 40.
- Fondo `color/bg/page`, borde interior `color/border/default`, radio `radius/xs`, gap `space/gap/xs`. Texto `role/body-strong` (en Figma, tamaño e interlineado de `type/body` con `type/body/weight-strong`); chevron `icon/md` en `color/icon/default`.
- Hover `color/bg/subtle`. Current `color/bg/brand` con `color/text/inverse`. Disabled `color/text/disabled`.

## Pendientes (TODO)

- El texto no tiene estilo `role/*` aplicado (variables de `type/body` con peso strong): se usa `role/body-strong`.
- Focus: la descripción pide borde de 2 px; se usa el anillo estándar (AGENTS.md).
- Page sin `aria-label` («Página 2»): no hay texto en Figma.
