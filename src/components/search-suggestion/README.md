# chint-search-suggestion

Figma: [search/suggestion · 885:479](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=885-479) · Ficha: [doc/search-suggestion](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1531-6557) (página 00 Documentación) · Flujo: [Buscador general · 406:1261](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=406-1261)

> Ítem de resultado del buscador (autocompletado). Comparte reglas de estado con dropdown/option: Hover = fondo gris (color/bg/subtle); Focus = borde azul de 2 px (color/border/focus), para navegación con teclado. No tiene estado Selected: elegir un resultado lleva a la ficha del producto, por eso usa flecha en vez de check. Loading muestra el skeleton mientras llegan resultados. Se usa dentro de search/results.
> — descripción del componente en Figma

```html
<div role="list">
  <chint-search-suggestion show-thumbnail href="/productos/nxc-25-220v-50-60hz">
    NXC-25 220V 50/60Hz
    <span slot="meta">Comando motor · Contactores · 25 A</span>
    <img slot="image" src="…" alt="">
  </chint-search-suggestion>
  <chint-search-suggestion size="sm" show-thumbnail loading></chint-search-suggestion>
</div>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Name | contenido | texto | — | |
| Meta | slot `meta` | texto | — | |
| Show thumbnail | `show-thumbnail` | booleano | **apagado** | En Figma viene activado. |
| — | slot `image` | `<img alt="">` | — | Foto del producto en la miniatura; sin imagen, placeholder/image. |
| Size | `size` | `md` · `sm` | `md` | md en Desktop; sm en Mobile y Tablet (flujo 406:1261). |
| State=Loading | `loading` | booleano | apagado | Esqueleto; sin link. |
| State (Hover, Focus) | — |  |  | `:hover` y `:focus-visible`. |
| — | `href` | URL | — | Ficha del producto. Todo el ítem es un `<a>`. |

El host toma `role="listitem"`: va dentro de un `role="list"` (search/results o el panel del navbar).

## Tokens

- md: padding `space/padding/md`, gap `space/gap/sm-md`, nombre `role/body-xl`. sm: padding `space/padding/sm-md`, gap `space/gap/sm`, nombre `role/body`. Meta `role/body-sm` en `color/text/secondary`; textos con gap `space/gap/xs`.
- Miniatura `size/thumbnail-sm` (md) · `size/thumbnail-xs` (sm), `color/bg/brand-subtle`, `radius/xs`, con placeholder/image de `icon/lg` · `icon/md` en `color/icon/brand` a `opacity/placeholder`.
- Flecha `icon/arrow-right` en `icon/md`, `color/icon/default`; con Hover y Focus, `color/icon/brand`. Hover `color/bg/subtle`. Radio `radius/sm`.
- Loading: miniatura y barras en `color/bg/muted`; barras de `space/padding/md` y `sm-md` de alto (sm: `sm-md` y `sm`), `radius/xs`.

## Pendientes (TODO)

- Sin animación del esqueleto: no hay tokens de movimiento (DESIGN.md §6).
- Focus: Figma dibuja un borde de 2 px pegado; se usa el anillo estándar separado (AGENTS.md).

**Prueba 2026-12-29 · `divider`** (atributo de presencia): fila de lista sin radio ni padding lateral, con línea inferior `border/default`, miniatura de 56 sobre `bg/subtle`, nombre `role/body-strong` y flecha `icon/sm`; hover sin fondo, nombre `text/brand`. Lo usa el panel de búsqueda del navbar. Sin Figma.
