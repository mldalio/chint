# chint-button

Figma: [button · 414:908](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=414-908)

> Botón de acción. Right icon intercambiable: flecha (ir/ver) o descarga. El ícono de filtros (Show filter icon, a la izquierda) se usa solo en botones que abren filtros. Type=Tertiary es el botón tipo link (sin fondo ni borde), para acciones secundarias como "Ver todo"; disponible en tamaños md y lg.
> — descripción del componente en Figma

```html
<chint-button type="primary" show-right-icon>Ver productos</chint-button>
<chint-button type="secondary" show-left-icon>Filtros</chint-button>
<chint-button type="primary" show-right-icon right-icon="download">Descargar catálogo</chint-button>
<chint-button type="tertiary" href="/productos" show-right-icon>Ver todo</chint-button>
<chint-button type="secondary" tone="on-dark" show-right-icon>Contacto</chint-button>
```

## Props

| Figma | Atributo | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Type | `type` | `primary` · `secondary` · `tertiary` | `primary` | Tertiary es el botón tipo link. |
| Tone | `tone` | `default` · `on-dark` | `default` | `on-dark` sobre `color/bg/inverse` (footer, bandas oscuras). |
| Size | `size` | `sm` (40) · `md` (48) · `lg` (56) | `md` | Tertiary solo tiene md y lg (24 de alto); `sm` se toma como `md`. |
| State | — | Default · Hover · Pressed · Focus · Disabled | — | Hover, Pressed y Focus son `:hover`, `:active` y `:focus-visible`. Disabled es el atributo `disabled`. |
| Label | contenido (slot por defecto) | texto | — | El texto va en el HTML (indexable). |
| Show text | — | — | — | Se resuelve solo: si el slot está vacío, no se muestra el texto. Un botón sin texto necesita `aria-label`. |
| Show left icon | `show-left-icon` | booleano | apagado | |
| Left icon | `left-icon` | nombre de Lucide | `funnel` | En Figma, `icon/filters`. Solo en botones que abren filtros. |
| Show right icon | `show-right-icon` | booleano | **apagado** | En Figma viene activado; en código los booleanos son atributos de presencia y arrancan apagados (AGENTS.md). |
| Right icon | `right-icon` | `arrow-right` · `download` | `arrow-right` | |
| Show counter | `show-counter` | booleano | apagado | Size=sm y md (Figma; md desde 2026-12-01). Pastilla `radius/full` con `role/label-strong`: en Secondary `bg/brand` + `text/on-brand`, en Primary `bg/page` + `text/brand`. Botón Filtros de 04 Productos. |
| Counter | slot `counter` | texto | — | Cantidad, por ejemplo de filtros aplicados. Si el botón queda sin texto, poner `aria-label`. |
| — | `href` | URL | — | Si está, el botón es un `<a>` (navega); si no, un `<button>` (acción). |
| — | `target` | `_blank` … | — | Solo con `href`. Con `_blank` agrega `rel="noopener"`. |
| — | `disabled` | booleano | apagado | En un link, quita el `href` y pone `aria-disabled="true"`. |
| — | `loading` | booleano | apagado | Envío en curso (2026-12-30): `loader-circle` que gira a la izquierda del texto y `aria-busy`. Mantiene el color y el foco (no es `disabled`) y no responde al clic. El texto («Enviando…») lo cambia quien lo usa. Sin Figma. |
| — | `aria-label` | texto | — | Se pasa al botón interno. Obligatorio si no hay texto. |

Íconos disponibles: los de `src/base/icons.js`. Para sumar uno, importarlo ahí.

## Tokens

- Tamaños: padding `space/padding/sm-md` + `md` (sm), `sm-md` + `lg` (md), `md` + `xl` (lg); gap `space/gap/sm` (`xs` en Tertiary); radio `radius/md` (`radius/xs` en Tertiary).
- Texto: `role/label-lg-strong` (sm), `role/body-sm-strong` (md), `role/body-strong` (lg).
- Íconos: `icon/sm` con trazo 1.5 (sm, md y todo Tertiary), `icon/md` con trazo 1.75 (lg).
- Primary: `color/bg/brand` → `brand-hover` → `brand-pressed`; texto `color/text/on-brand`, ícono `color/icon/inverse`. Disabled: `color/bg/muted` + `color/text/disabled`.
- Secondary: fondo `color/bg/page` (`bg/brand-subtle` en hover y pressed), borde `gradient/brand-vertical` de `border/default` (`border/strong` en pressed), texto `color/text/brand`. Disabled: borde `color/border/subtle`.
- Tertiary: texto `color/text/link` (subrayado en hover, `text/link-hover` en pressed), ícono `color/icon/brand`.
- On dark: Primary blanco (`bg/page`) con texto de marca; Secondary transparente con borde `bg/page` y texto `text/inverse`; Tertiary en `text/inverse`. Foco en `color/bg/page`.
- Foco: `outline` de `border/focus` en `color/border/focus`, separado 2 px, solo con teclado.

## Comportamiento

- El borde se dibuja en `::before`, así puede ser un gradiente y cambiar de grosor en Pressed sin mover el contenido (en Figma el trazo es interior). El grosor es un `border` real transparente con el gradiente de fondo y una máscara que deja solo el borde: el navegador lo ajusta a píxeles enteros y queda parejo en pantallas con escala de 125 o 150 % (2026-12-23; antes era padding + máscara y un lado salía más grueso).
- El texto no se corta en dos líneas: si no entra, se trunca con «…».
- Hover solo con mouse (`@media (hover: hover) and (pointer: fine)`).
- Envío de formularios: el `<button>` interno está en el Shadow DOM y no envía un `<form>` de la página. `<chint-contact-page>` lo resuelve con `requestSubmit()` y un submit nativo oculto, para que Enter también envíe.

## Pendientes (TODO)

- Opacidades con tokens (desde 2026-11-30): Disabled On dark `opacity/disabled`, Tertiary On dark Pressed `opacity/pressed`, relleno de Secondary On dark `opacity/overlay-hover` y `opacity/overlay-pressed` (en Figma esos dos rellenos siguen escritos: la opacidad de una pintura no se enlaza a variables).
- **Anillo de foco:** en Figma la variante Focus tiene un trazo de 2 px pegado al botón; el token `border/focus` vale 1 y AGENTS.md pide separarlo 2 px. Se usa el token. Confirmar el grosor.
- **Size=sm inconsistente en Figma:** según el estado cambia el padding (12 u 8) y el estilo de texto (`label-lg-strong`, `body-sm-strong` o `label-strong`). Se usa el de State=Default: padding 12/16 y `role/label-lg-strong`.
- **Tertiary Pressed:** el ícono está enlazado a `color/bg/brand-hover` (mismo valor que `text/link-hover`). En On dark, Pressed usa `text/disabled` y `border/strong` al 80 %: confirmar que es intencional.
- `loading`: duración del giro (800 ms) escrita a mano, sin token. Con `prefers-reduced-motion` el ícono no gira.
- **Sin movimiento:** no hay tokens de duración ni curva; los cambios de estado no se animan.
