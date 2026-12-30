# chint-button-icon

Figma: [button/icon · 841:333](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=841-333) · Ficha: [doc/button-icon](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1352-3588) (página 00 Documentación)

> Botón de ícono genérico (lupa, hamburguesa, cerrar, etc.). Cambiá el ícono haciendo swap de la capa "Icon" por cualquier icon/* del mismo tamaño. State: Default, Hover, Focus y Open (el panel o menú que controla está desplegado).
> — descripción del componente en Figma

```html
<chint-button-icon icon="search" aria-label="Buscar"></chint-button-icon>
<chint-button-icon type="secondary" size="md" icon="menu" aria-label="Menú" aria-controls="menu-principal"></chint-button-icon>
<chint-button-icon type="tertiary" size="md" icon="x" aria-label="Cerrar"></chint-button-icon>
<chint-button-icon type="tertiary" icon="arrow-up-right" href="https://…" target="_blank" aria-label="Abrir en otra pestaña"></chint-button-icon>
```

## Props

| Figma | Atributo | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Type | `type` | `primary` · `secondary` · `tertiary` | `primary` | |
| Size | `size` | `sm` (32) · `md` (48) · `lg` (56) | `sm` | Igual que en Figma. |
| State | — | Default · Hover · Focus · Pressed · Disabled | — | Hover, Pressed y Focus son `:hover`, `:active` y `:focus-visible`. Disabled es `disabled`. |
| Open (descripción) | `open` | booleano | apagado | El panel que controla está abierto: `aria-expanded="true"` y aspecto de Pressed. |
| Icon (swap) | `icon` | nombre de Lucide | `search` | Cualquiera de `src/base/icons.js` (galería en la demo). |
| — | `aria-label` | texto | — | **Obligatorio**: el botón no tiene texto visible. Sin él, avisa por consola. |
| — | `aria-controls` | id del panel | — | Si está, el botón expone `aria-expanded` (abierto o cerrado). Se pasa por referencia de elemento, porque un id no cruza el Shadow DOM. |
| — | `href` · `target` | URL | — | Con `href` es un link `<a>`. |
| — | `disabled` | booleano | apagado | |

El componente no abre ni cierra nada: quien lo usa escucha el `click` y alterna `open` y el panel.

## Movimiento

- Movimiento (audit 2026-12-23): fondo y color con un fundido de 120 ms; al apretar, escala 0,97 (como button). Sin escala con `prefers-reduced-motion`. TODO (diseño): tokens de movimiento (DESIGN.md §6); duraciones y curvas escritas en el CSS.

## Tokens

- sm: padding `space/padding/sm`, radio `radius/sm`, ícono `icon/sm` (16, trazo 1.5).
- md: padding `space/padding/sm-md`, radio `radius/md`, ícono `icon/lg` (24, trazo 2).
- lg: padding `space/padding/md`, radio `radius/lg`, ícono `icon/lg` (24, trazo 2).
- Primary: fondo `color/bg/brand-subtle`, ícono `color/icon/brand`; Hover agrega borde `color/border/brand`; Pressed fondo `color/bg/brand` e ícono `color/icon/inverse`; Disabled: el mismo botón de Default (`color/bg/brand-subtle` + `color/icon/brand`) atenuado a `opacity/disabled` (40 %), sin hover ni pressed (2026-12-18; Figma usa fondo `color/bg/muted`, que se confundía con Secondary).
- Secondary: fondo `color/bg/subtle`, ícono `color/icon/default`; Hover `color/bg/muted`; Pressed `color/bg/muted` con borde `color/border/strong`.
- Tertiary: sin fondo, ícono `color/icon/default`; Hover y Pressed `color/bg/subtle`.
- Bordes de `border/default`, interiores (no cambian el tamaño). Foco: `outline` de `border/focus` en `color/border/focus`, separado 2 px, solo con teclado.

## Pendientes (TODO)

- **Open:** la descripción de Figma lo nombra, pero el set no tiene variante Open (tiene Pressed). En código, Open usa el aspecto de Pressed. Confirmar o sumar la variante.
- **Disabled:** en Secondary y Tertiary se ve igual que Default (Primary: atenuado a `opacity/disabled`, ver Tokens). Sin una diferencia visual, no se distingue de un botón activo.
- **Anillo de foco:** igual que en button, Figma dibuja 2 px pegado; el token `border/focus` vale 1 y se usa el token.

**Prueba 2026-12-29 · `tone`** (`default` · `on-dark`, solo Type Tertiary): círculo sin fondo con aro claro e ícono `icon/inverse`; hover con velo claro; abierto, círculo `bg/page` con ícono `icon/brand`. Lo usa `<chint-navbar overlay>`. Sin Figma.

**Prueba 2026-12-29 · `round`** (atributo de presencia): botón circular (`radius/full`) en cualquier Type. En Tertiary sobre fondo claro suma un aro `border/default`; abierto, `bg/brand-subtle` con ícono `icon/brand`. Lo usa la lupa de `<chint-navbar overlay>`. Sin Figma.
