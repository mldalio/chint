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
| State=Open | `open` | booleano | — | Submenú desplegado: `aria-expanded="true"`, texto `role/body-strong` en `color/text/brand`. |
| State=Current page | `current` | booleano | — | `aria-current="page"`. |
| State=Hover · Pressed · Focus | — | — | — | `:hover`, `:active` y `:focus-visible`. |
| — | `href`, `target`, `aria-controls`, `aria-label` | | | Con `href` es un `<a>`; sin `href`, un `<button>`. `aria-controls` apunta al panel que abre. |

## Tokens

- Desktop: padding `space/padding/xs` · `space/padding/sm`, gap `space/gap/xs`, `radius/sm`, texto `role/body` en `color/text/primary`, chevron `icon/sm` en `color/icon/default`. Hover: `color/text/brand` subrayado. Pressed: `color/bg/brand-subtle`. Current page: línea inferior `border/strong` en `color/border/brand`, padding vertical `space/padding/sm-md` y sin padding lateral.
- Mobile: padding `space/padding/md`, gap `space/gap/sm-md`, `radius/lg`, fondo `color/bg/page`, texto `role/body-xl-strong`. Hover `color/bg/subtle`, Pressed `color/bg/brand-subtle`. Current page: barra izquierda `border/strong` en `color/border/brand`, `radius/none`.
- Focus: anillo global separado (`:focus-visible`), no el borde de 2 px pegado de la variante Focus.

## Pendientes (TODO)

- Figma: el Hover de Desktop tiene las variables de `role/body` enlazadas pero no el estilo (aplicar el estilo propaga el subrayado a todas las variantes del set).
