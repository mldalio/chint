# chint-menu-family

Figma: [menu/family · 682:628](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=682-628) · Ficha: [doc/menu-family](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1471-5214) (página 00 Documentación)

> Ítem de la columna de familias del mega menú. Device: Desktop (columna del mega menú) o Mobile (drawer, Nivel 1). State: Default, Selected (familia cuyas subfamilias se están mostrando; acento + role/body-strong en color/text/brand) y Pressed (Mobile, clic o tap). Texto vía propiedad Label.
> — descripción del componente en Figma

```html
<!-- Columna de familias del mega menú (Desktop) -->
<chint-menu-family href="/productos/riel-din" selected>Riel DIN</chint-menu-family>

<!-- Drawer, Nivel 1 (abre el Nivel 2) -->
<chint-menu-family device="mobile">Riel DIN</chint-menu-family>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Label | contenido (slot por defecto) | texto | — | Nombre de la familia, de los datos. |
| Device | `device` | `desktop` · `mobile` | `desktop` | Lo pone el navbar (columna del mega menú o drawer). |
| State=Selected | `selected` | booleano | — | Familia cuyas subfamilias se muestran. Lo maneja el navbar (puntero o foco). `aria-current="true"`. |
| State=Pressed | — | — | — | `:active` (Mobile). |
| — | `href`, `target`, `aria-label` | | | Con `href` es un `<a>`; sin `href`, un `<button>`. |

## Tokens

- Desktop: padding `space/padding/sm-md` · `md` (2026-12-21; antes `sm`), gap `space/gap/sm-md`, `radius/md`, texto `role/body`. Hover: fondo `color/bg/subtle`. Selected: fondo `color/bg/brand-subtle`, acento (accent Menu=Default) de `size/accent-sm-width` × `size/accent-sm-height` en `gradient/brand-vertical` con `radius/xs`, y texto `role/body-strong` en `color/text/brand`.
- Mobile: padding `space/padding/md` · `space/padding/sm-md`, `radius/lg`, fondo `color/bg/page`, texto `role/body-strong`, chevron `icon/sm`. Pressed: `color/bg/brand-subtle` y `color/text/brand`.

## Pendientes (TODO)

- Ninguno.
