# chint-menu-primary

Figma: [menu/primary · 804:1284](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=804-1284) · Ficha: [doc/menu-primary](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1471-5101) (página 00 Documentación)

> Ítem del menú principal de la navbar. Device: Desktop o Mobile. State: Default, Hover (puntero encima), Focus (teclado, anillo color/border/focus), Pressed (clic o tap), Open (submenú desplegado) y Current page (sección en la que está el usuario).
> — descripción del componente en Figma

```html
<!-- Barra del navbar (Desktop) -->
<chint-menu-primary submenu aria-controls="mega-menu">Productos</chint-menu-primary>
<chint-menu-primary href="/descargas" current>Descargas</chint-menu-primary>

<!-- Drawer (Mobile y Tablet) -->
<chint-menu-primary device="mobile" submenu>Productos</chint-menu-primary>
<chint-menu-primary device="mobile" href="/nosotros">Nosotros</chint-menu-primary>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Label | contenido (slot por defecto) | texto | — | |
| Device | `device` | `desktop` · `mobile` | `desktop` | Lo pone el navbar según dónde va el ítem (barra o drawer). No es una media query: el drawer también se usa en Tablet. |
| Submenu | `submenu` | booleano | apagado | En Figma viene encendido. Muestra el chevron (abajo en Desktop, a la derecha en Mobile) y, si no hay `href`, expone `aria-expanded`. |
| State=Open | `open` | booleano | — | Submenú desplegado: `aria-expanded="true"`, fondo `color/bg/brand-subtle`, texto en `color/text/brand` (mismo peso) y chevron hacia arriba. |
| State=Current page | `current` | booleano | — | `aria-current="page"`. |
| State=Hover · Pressed · Focus | — | — | — | `:hover`, `:active` y `:focus-visible`. |
| — | `href`, `target`, `aria-controls`, `aria-label` | | | Con `href` es un `<a>`; sin `href`, un `<button>`. `aria-controls` apunta al panel que abre. |

## Tokens

Revisión del 2026-12-04 (`docs/decisiones.md`), en código y en el set de Figma: ningún estado cambia el tamaño, el padding ni el peso; un solo trazo por ítem (sin doble subrayado).

- Desktop: pastilla de 40, padding `space/padding/sm` · `space/padding/sm-md`, gap `space/gap/xs`, `radius/md`, texto `role/body-lg` (16 → 18, Book) en `color/text/primary` en todos los estados (2026-12-18, antes `role/body`), chevron `icon/sm` en `color/icon/default`. Hover: `color/bg/subtle`. Pressed: `color/bg/brand-subtle` + `color/text/brand`. Open: como Pressed y chevron girado 180°. Current page: `color/text/brand` e indicador sólido de 3 (`border/strong` × 1,5, `TODO` token; más fino que el de tab, 2026-12-18) en `color/border/brand`, del ancho del texto y con las esquinas de arriba en `radius/2xs` (2026-12-18, como el sitio global de CHINT). Dentro de `<chint-navbar>` baja hasta el borde inferior de la barra con `--chint-menu-primary-indicator-offset`; suelto, va al pie de la pastilla.
- Mobile: padding `space/padding/md`, gap `space/gap/sm-md`, `radius/lg`, fondo `color/bg/page`, texto `role/body-xl-strong`. Hover `color/bg/subtle`, Pressed `color/bg/brand-subtle` y escala 0,98. Current page: acento `size/accent-sm-*` en `gradient/brand-vertical` (como menu/family Selected) y `color/text/brand`; conserva `radius/lg`.
- Focus: anillo global separado (`:focus-visible`), no el borde de 2 px pegado de la variante Focus.
- Movimiento: colores en 120 ms; el chevron gira en 200 ms. Con `prefers-reduced-motion`, sin transiciones. En `forced-colors`, los indicadores pasan a `CanvasText`.

## Pendientes (TODO)

- Tokens de movimiento (duración y curva).
- Figma: Focus sigue dibujando el borde de 2 px pegado (en código, anillo separado).

**Prueba 2026-12-29 · `tone`** (`default` · `on-dark`, solo Device Desktop): sobre la portada, texto `text/inverse` en pastillas `radius/full`; abierto, pastilla `bg/page` con texto `text/brand`. Lo pone `<chint-navbar overlay>`. Sin Figma.

**Variables del navbar (prueba 2026-12-29):** `--chint-menu-primary-radius` (radio de la pastilla Desktop, por defecto `radius/md`) y `--chint-menu-primary-open-bg` (fondo de Open, por defecto `bg/brand-subtle`). Las usa `<chint-navbar overlay>` en la cápsula blanca.
