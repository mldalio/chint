# chint-search-bar

Figma: [search/bar · 812:3133](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=812-3133) · Ficha: [doc/search-bar](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1527-6567) (página 00 Documentación) · Flujo: [Buscador general · 406:1261](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=406-1261) (página 03 Buscador y resultados)

> Barra de búsqueda. Layout=Horizontal para desktop y tablet; Layout=Compact para mobile. Se envía con Enter o la tecla Buscar del teclado (type="search" + enterkeyhint="search"); no lleva botón Buscar. Con texto, el escrito va en peso strong y aparece el botón de limpiar (button/icon Tertiary sm). En mobile usar el placeholder corto “Código o modelo”. Se usa en el panel de búsqueda del navbar (flujo Buscador general, 406:1261).
> — descripción del componente en Figma

```html
<chint-search-bar name="q"></chint-search-bar>
<chint-search-bar layout="compact" name="q"></chint-search-bar>
<chint-search-bar value="contactor"></chint-search-bar>
<script>
  const bar = document.querySelector('chint-search-bar');
  bar.addEventListener('input', () => sugerir(bar.value));                 // sugerencias en vivo
  bar.addEventListener('chint:search-submit', (e) => buscar(e.detail.query)); // Enter
</script>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Layout | `layout` | `horizontal` · `compact` | `horizontal` | Compact para Mobile. Quien usa la barra elige el layout (no cambia solo por media query, porque el placeholder también cambia). |
| Size | `size` | `md` · `sm` | `md` | md 64: buscador principal (navbar, encabezado de Descargas): blanco y elevado. sm 48: dentro de `<chint-results-toolbar>` (slot `search`), a la altura de field/dropdown sm y la vista; `radius/md` (`radius/lg` desde 1024). Las dos medidas son blancas y elevadas (decisión 2026-12-18). |
| Placeholder | `placeholder` | texto | «Buscá por código, modelo o familia» | El de Figma. |
| Value | `value` | texto | — | Valor inicial. También la propiedad `value`. |
| State | — | Empty · Focus · Filled · Typing | — | No es atributo: Empty/Filled salen del valor; Focus/Typing, del foco (`:focus-within`). |
| Show scope · Scope | — |  |  | No construido (ver Pendientes). |
| — | `name` | texto | — | `name` del `<input>`. |
| — | `aria-label` | texto | «Buscar» | Nombre accesible del campo (no hay etiqueta visible). |
| — | `clear-label` | texto | «Limpiar» | `aria-label` del botón de limpiar. |

El elemento interno es `<form role="search">` con `<input type="search" enterkeyhint="search" autocomplete="off">`. La propiedad `input` devuelve ese `<input>` para enlazarlo a un listado de sugerencias.

## Eventos

| Evento | Cuándo | `detail` |
| --- | --- | --- |
| `input` | Cada cambio del texto (incluido Limpiar). Nativo, cruza el Shadow DOM. | — |
| `chint:search-submit` | Enter (o la tecla Buscar del teclado) con texto. | `{ query }` |

Las teclas (↑ ↓ Esc) burbujean desde la barra: el panel de sugerencias del flujo 406:1261 las puede escuchar en el host.

## Tokens

- Sombra: `elevation/card` + una capa con tinte de marca (`color/bg/brand` a `opacity/overlay-pressed`, desplazamiento `space/gap/sm`, desenfoque `space/gap/2xl`), en todos los estados. **TODO** (tokens): pasarla a un estilo de efecto de Figma (p. ej. `elevation/raised`).
- Todas las barras de búsqueda (navbar, Descargas, results/toolbar de 04 Productos, columna del Blog) son blancas y elevadas. El relleno gris plano es solo de los campos de formulario (09 Contacto), no de la búsqueda (decisión 2026-12-18; antes, el 2026-12-15, Size=sm y el atributo `fill` iban en gris).
- Alto 64: padding `space/padding/sm` alrededor de un campo de 48 (padding `space/padding/sm-md` + interlineado 24). Fondo `color/bg/page`, radio `radius/lg`, `elevation/card`. Hover: anillo de `border/strong` en `color/border/brand-soft` (sin sombra); foco: línea de `border/default` en `color/border/brand` por fuera + el mismo anillo por dentro (el salto hover → foco es suave y el tamaño no cambia). El foco de teclado sigue con el anillo separado.
- Borde interior de `border/default`: Empty `color/border/subtle`, Filled `color/border/default`, Focus y Typing `color/border/focus`. Compact: Empty y Filled `color/border/default`; Typing con `border/strong` (2 px).
- Campo: ícono `icon/search` en `icon/md`, `color/icon/default` en reposo y `color/icon/brand` con hover o foco, gap `space/gap/sm-md`, padding lateral `space/padding/md` (Horizontal) o `space/padding/sm-md` (Compact).
- Horizontal: placeholder `role/body` en `color/text/tertiary`, texto `role/body-strong` en `color/text/primary`.
- Compact: placeholder `role/label-lg`, texto `role/body-sm-strong`.
- Limpiar: [`<chint-button-icon>`](../button-icon/README.md) Tertiary sm con `x`, solo con texto.

## Pendientes (TODO)

- Show scope / Scope (selector «Todos los documentos ▾»): no se construye hasta que se definan sus opciones y comportamiento.
- Texto del botón de limpiar («Limpiar», de la descripción) y del campo («Buscar»): no hay texto de accesibilidad en Figma.
