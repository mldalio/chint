# chint-filter-drawer

Figma: [filter/drawer · 1295:4108](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1295-4108) · Ficha: [doc/filter-drawer](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1389-4313) (página 00 Documentación)

> Panel de filtros para tablet y mobile. Se abre desde el botón Filtros de results/toolbar. Mobile: pantalla completa (390 × alto de la pantalla). Tablet: panel lateral derecho de 400 px a todo el alto, con overlay. Body: filter/panel con Show header apagado (expuesto para editar los grupos). Footer fijo: Limpiar + "Ver N resultados" con la cantidad que resulta de los filtros elegidos.
> — descripción del componente en Figma

```html
<chint-button type="secondary" show-left-icon id="abrir-filtros">Filtros</chint-button>

<chint-filter-drawer id="filtros">
  <span slot="title">Filtros</span>
  <chint-filter-group slot="groups" open show-divider>…</chint-filter-group>
  <chint-filter-group slot="groups" open>…</chint-filter-group>
  <span slot="clear-label">Limpiar</span>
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
| Footer · Clear · Label | slot `clear-label` | texto | — | button Secondary lg. |
| Footer · Apply · Label | slot `apply-label` | texto | — | button Primary lg. «Ver N resultados»: la cantidad la calcula la página con los datos y actualiza este texto. |
| — | `open` | booleano | cerrado | Abierto = `<dialog>` con `showModal()`. También `show()` y `close()`. |

## Comportamiento

- `<dialog>` modal en el top layer: foco atrapado, Esc cierra, clic en el fondo cierra, y al cerrar el foco vuelve al botón que lo abrió. El foco inicial va al botón Cerrar (`<chint-button-icon>` Tertiary md, ícono `x`, `aria-label` «Cerrar»).
- **Limpiar**: destilda todas las opciones y emite `chint:clear`. No cierra.
- **Ver N resultados**: emite `chint:apply` y cierra.
- Al abrirse o cerrarse emite `toggle` (`event.detail.open`).
- Mobile (≤ 767): pantalla completa. Desde 768: panel lateral derecho a todo el alto. En Desktop la página usa `<chint-filter-panel>` en la columna lateral, no el drawer.
- Body con desplazamiento propio; encabezado y footer quedan fijos.
- No bloquea el desplazamiento de la página de atrás: haría falta estilar `html`/`body`, que está prohibido (AGENTS.md). El body del drawer usa `overscroll-behavior: contain`.
- Sin animación de entrada: no hay tokens de movimiento.

## Tokens

- Fondo `color/bg/page`. Bordes de 1 px (`border/default`) en `color/border/default` debajo del encabezado y arriba del footer.
- Encabezado: padding `space/padding/sm-md` (vertical), `md` (izquierda) y `sm` (derecha); título `role/body-xl-strong` (el mismo que filter/panel-header).
- Body: padding `space/padding/md`.
- Footer: padding `sm-md` arriba y `md` en el resto; gap `space/gap/sm-md`. Limpiar ajusta a su texto; Ver resultados ocupa el resto.

## Pendientes (TODO)

- El título es negro puro en Figma, sin variable: se usa `color/text/primary`.
- El ancho de 400 en Tablet no tiene token: se usa `layout/measure` (400).
- Overlay de Tablet: no hay token de scrim; queda el `::backdrop` nativo del navegador.
