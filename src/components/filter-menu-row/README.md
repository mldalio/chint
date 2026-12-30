# chint-filter-menu-row

Figma: [filter/menu-row · 1578:5059](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1578-5059) (00 Componentes · 4 · Controles y formularios)

> Fila del panel de filtros en Tablet y Mobile (filter/drawer), como en Macroled. Pantalla Lista: una fila por nivel del catálogo (Familia, Subfamilia) y por filtro técnico; Label = nombre del filtro (role/body-strong), Value = lo elegido (role/body en color/text/secondary; Show value apagado si no hay nada elegido) y chevron-right. Al tocarla se abre la pantalla Detalle del mismo panel: barra con Volver (button/icon Secondary sm, chevron-left) y el título, y las opciones: filter/option Radio para Familia y Subfamilia (elegir lleva a ese nivel) y filter/option Checkbox para los filtros técnicos (se aplican con «Ver N resultados»). State: Default y Pressed (tap). Misma medida y tokens que menu/family Mobile (56 de alto, radius/lg).
> — descripción del componente en Figma

```html
<chint-filter-menu-row show-value>Subfamilia<span slot="value">Disyuntor</span></chint-filter-menu-row>
<chint-filter-menu-row>Polos</chint-filter-menu-row>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Label | contenido | texto | — | Nombre del nivel o del filtro. |
| Value · Show value | slot `value` · `show-value` | texto · booleano | apagado | En Figma Show value viene activado. Una línea, con «…» si no entra. |
| State | — | Default · Pressed | — | Pressed es `:active`. |
| — | `title-icon` · `title-icon-type` | nombre de ícono · `line` · `glass` | sin ícono · `line` | Ícono decorativo delante del título (`src/base/title-icon.js`). line: Lucide, `icon/md`; glass: `src/base/icons-glass-sm.js`, `icon/2xl`. El mismo que en filter/group. Sin Figma (2026-12-29). |

Es un `<button>` (el foco va adentro). El evento es el `click` nativo: la página abre el detalle.

## Tokens

- Como menu/family Mobile: padding `space/padding/md` · `space/padding/sm-md`, gap `space/gap/sm-md`, `radius/lg`, fondo `color/bg/page`.
- Label `role/body-strong` en `color/text/primary`; Value `role/body` en `color/text/secondary`; chevron `icon/sm` en `color/icon/default`.
- Pressed: `color/bg/brand-subtle`, texto `color/text/brand`, chevron `color/icon/brand`.
