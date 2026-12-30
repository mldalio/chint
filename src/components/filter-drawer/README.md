# chint-filter-drawer

Figma: [filter/drawer · 1295:4108](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1295-4108) · Ficha: [doc/filter-drawer](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1389-4313) (página 00 Documentación)

> Panel de filtros para tablet y mobile. Se abre desde el botón Filtros de la barra de resultados. Mobile: bottom sheet anclado abajo, a todo el ancho, con handle (size/handle-*), esquinas superiores radius/xl y alto según el contenido hasta el 88 % de la pantalla (el cuerpo se desplaza). Tablet: panel lateral derecho de 400 px a todo el alto. Detrás, scrim color/bg/inverse a opacity/scrim. Body: filter/panel con Show header apagado y grupos filter/group Type=Box. Footer fijo: «Borrar filtros» (button Tertiary) + «Ver N resultados» (button Primary md) con la cantidad que resulta de los filtros elegidos.
> — descripción del componente en Figma

```html
<chint-button type="secondary" show-left-icon id="abrir-filtros">Filtros</chint-button>

<chint-filter-drawer id="filtros" show-footer>
  <span slot="title">Filtros</span>
  <chint-filter-group slot="groups" open>…</chint-filter-group>
  <chint-filter-group slot="groups">…</chint-filter-group>
  <span slot="clear-label">Borrar filtros</span>
  <span slot="apply-label">Ver 36 resultados</span>
</chint-filter-drawer>

<script type="module">
  document.querySelector('#abrir-filtros').addEventListener('click', () => document.querySelector('#filtros').show());
</script>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Title | slot `title` | texto | — | Es el nombre accesible del diálogo. |
| Body · Panel · Groups | slot `groups` | `<chint-filter-group>` | — | Se pasan al `<chint-filter-panel>` interno (sin encabezado). |
| Footer · Clear · Label | slot `clear-label` | texto | — | button Tertiary md («Borrar filtros»). |
| Footer · Apply · Label | slot `apply-label` | texto | — | button Primary md, del ancho de su texto y alineado a la derecha (2026-12-28; antes ocupaba todo el ancho libre). «Ver N resultados»: la cantidad la calcula la página con los datos y actualiza este texto. |
| Show footer | `show-footer` | booleano | **apagado** | En Figma viene activado. Sin pie, el drawer es de navegación: bottom sheet de subfamilias con `<chint-filter-option control="none" href>` en el slot `groups`. |
| — | `open` | booleano | cerrado | Abierto = `<dialog>` con `showModal()`. También `show()` y `close()`. |

## Comportamiento

- `<dialog>` modal en el top layer: foco atrapado, Esc cierra, clic en el fondo cierra, y al cerrar el foco vuelve al botón que lo abrió. El foco inicial va al botón Cerrar (`<chint-button-icon>` Tertiary md, ícono `x`, `aria-label` «Cerrar»).
- **Borrar filtros**: destilda todas las opciones y emite `chint:clear`. No cierra.
- **Ver N resultados**: emite `chint:apply` y cierra.
- Al abrirse o cerrarse emite `toggle` (`event.detail.open`).
- Mobile (≤ 767): bottom sheet anclado abajo con handle, alto según el contenido hasta el 88 % de la pantalla. Desde 768: panel lateral derecho a todo el alto. Detrás, scrim. En Desktop la página usa `<chint-filter-panel>` en la columna lateral, no el drawer. Para un alto fijo, la página define `--chint-filter-drawer-size` (04 Productos: `75dvh`, así no salta entre Lista y Detalle).
- **Contenido (2026-12-30, 04 Productos y 08 Blog; Figma sin reflejar):** sin caja gris (grupos Type=Divider). Línea `color/border/subtle` solo entre titulares, nunca entre opciones. Elección única: filter/option None (fondo `color/bg/brand-subtle`); varias: Checkbox. Hasta 2 grupos cortos, una sola pantalla; 3 o más, o listas largas, Lista (filter/menu-row) y Detalle.
- Body con desplazamiento propio; encabezado y footer quedan fijos.
- No bloquea el desplazamiento de la página de atrás: haría falta estilar `html`/`body`, que está prohibido (AGENTS.md). El body del drawer usa `overscroll-behavior: contain`. `src/base/scroll-guard.js` frena la rueda y el arrastre que empiezan sobre el panel (2026-12-30).
- Movimiento (audit 2026-12-23): el panel entra desde su borde (derecha desde 768, abajo en Mobile) en 320 ms y sale por el mismo lado en 240 ms; el scrim aparece con un fundido. Con `@starting-style` y `allow-discrete`; donde no hay soporte, abre y cierra sin animación. Con `prefers-reduced-motion`, solo un fundido. TODO (diseño): tokens de movimiento (DESIGN.md §6); duraciones y curvas escritas en el CSS.

## Tokens

- Fondo `color/bg/page`. Bordes de 1 px (`border/default`) en `color/border/default` debajo del encabezado (solo Tablet) y arriba del footer.
- Scrim: `color/bg/inverse` a `opacity/scrim`.
- Mobile: esquinas superiores `radius/xl`; handle `size/handle-width` × `size/handle-height` en `color/border/strong`, `radius/2xs`, a `space/padding/sm-md` del borde; encabezado con `space/padding/sm` arriba; footer con `space/padding/xl` abajo.
- Encabezado: padding `space/padding/sm-md` (vertical), `md` (izquierda) y `sm` (derecha); título `role/body-xl-strong` (el mismo que filter/panel-header).
- Body: padding `space/padding/md`.
- Footer: padding `sm-md` arriba y `md` en el resto; gap `space/gap/sm-md`. Limpiar ajusta a su texto; Ver resultados ocupa el resto.

## Pendientes (TODO)

- El ancho de 400 en Tablet no tiene token: se usa `layout/measure` (400).
- Sin arrastre para cerrar el bottom sheet (el handle es decorativo).
