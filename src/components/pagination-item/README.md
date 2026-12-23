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

Desde 2026-12-23 el ítem tiene el aspecto y la medida de [button](../button/README.md) md, para que la paginación se lea como el resto de los botones (en Figma sigue con su set propio de 40).

- Alto 48: `space/padding/sm-md` + interlineado de `role/body-sm` (24). Page y Ellipsis 48 × 48; Prev/Next con padding horizontal `space/padding/lg` (sin texto, cuadrados). En Mobile 40 (`space/padding/sm`), como button sm.
- Texto `role/body-sm-strong`, flecha `icon/sm`, radio `radius/md`, gap `space/gap/xs`.
- Page, Prev y Next como button Secondary: `color/bg/page`, borde `gradient/brand-vertical` de `border/default` (dibujado con un border real en `::before`, parejo en pantallas al 125 o 150 %), `color/text/brand` e `color/icon/brand`. Hover `color/bg/brand-subtle`. Pressed `color/bg/brand-subtle`, borde `border/strong` y escala 0.97 (sin escala con `prefers-reduced-motion`).
- Current como button Primary: `color/bg/brand` con `color/text/on-brand`, sin borde.
- Ellipsis: sin fondo ni borde, `color/text/tertiary`.
- Disabled: `color/text/disabled` con borde `color/border/subtle`.

## Pendientes (TODO)

- Figma (pagination/item) sigue en 40 de alto, padding `space/padding/sm`, `radius/xs`, `role/body-strong` e `icon/md`, con Hover `bg/subtle`: reflejar el cambio a button md (2026-12-23).
- Movimiento: duraciones y curva escritas a mano (120 · 160 ms) hasta que existan tokens de movimiento.
- Focus: la descripción pide borde de 2 px; se usa el anillo estándar (AGENTS.md).
- Page sin `aria-label` («Página 2»): no hay texto en Figma.
