# DESIGN.md — Design system de Chint Argentina

Referencia de diseño para todas las personas del equipo y todas las IAs (Claude, Codex, Cursor u otras). Se lee junto con [AGENTS.md](./AGENTS.md).

- **Los tokens salen de Figma; los componentes se definen en el código** (decisión 2026-12-21). Este archivo resume los tokens de Figma y las reglas de los componentes; Storybook es la referencia viva de cada componente.
- Si algo de este archivo contradice una suposición de la IA, manda este archivo.
- Si falta un token, un estado o un componente, **no se inventa**: se deja un `TODO` en el código y se avisa al equipo.
- Los `TODO` de este archivo son decisiones o datos pendientes. Se completan a medida que el diseño pasa de wireframe a final.

> Este archivo vive solo en el repo. La copia de la página 00 Plan del proyecto de Figma ya no se actualiza (decisión 2026-12-30).

---

## 1. Fuente de verdad

| Qué | Dónde |
| --- | --- |
| Tokens (variables y estilos) y pantallas | Figma: [Wireframes - CHINT](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT) (file key `nXF3np2alZS19qd64wv1LX`) |
| Tokens documentados (muestras) | Página **00 Tokens** (`320:258`) |
| Componentes | El código (`src/components/`), su README y su story en Storybook. La página **00 Componentes** (`414:899`) es el punto de partida y puede estar desactualizada |
| Pantallas | Una página por pantalla en Figma (lista en AGENTS.md · Fuente de verdad). Historial: ya no se mantienen y mandan el código y Storybook |
| Recursos de marca | Página **00 Recursos brand** (`358:34`) |
| Este documento, AGENTS.md y CLAUDE.md | El repo. La copia en la página **00 Plan del proyecto** (`1344:3493`) ya no se actualiza (2026-12-30) |
| Fichas `doc/<nombre>` de cada componente | Página **00 Documentación** (`1344:3494`). Ya no se actualiza: la documentación vive en Storybook |
| Tokens en código | `tokens/figma/` (export) → `tokens/tokens.json` → `src/styles/tokens.css` y `roles.css` (no editar a mano) |

- Figma manda solo sobre los **tokens**; el código y Storybook mandan sobre los **componentes y las páginas** (cómo se ven, cómo se comportan y qué bloques lleva cada página). Si el código de un componente y su set de Figma no coinciden, manda el código y se anota la diferencia.
- Cada variable semántica lleva su descripción de uso, visible en Dev Mode y por el MCP de Figma. El nombre CSS sale del nombre de la variable (§2 · Nombres en código), no del code syntax.
- Los **wireframes**, las pantallas y la página de componentes de Figma sirven para entender el origen de las decisiones, no para construir: se construye en el código.

---

## 2. Arquitectura de tokens: dos niveles

```
1 · Primitive   →   2 · Semantic   →   componente
valores crudos      roles con modos     usa SOLO Semantic
                    (Mobile · Tablet · Desktop · Large · Wide)
```

| Nivel | Colecciones en Figma | ¿Se usa en componentes? |
| --- | --- | --- |
| 1 · Primitive | `Color` (79), `Space` (21), `Radius` (8), `Border` (2), `Type` (33), `Breakpoint` (6), `Opacity` (5). Un solo modo (`Value`) | Nunca directo |
| 2 · Semantic | `Color` (52, modo Light), `Dimension` (69, modos Mobile · Tablet · Desktop · Large · Wide), `Type` (28, modos Desktop · Mobile · Wide; Wide = Desktop) | Sí: es lo único que usan los componentes |

Sin nivel de componente (Mapped), igual que en Macroled Arq: cada componente se enlaza directo a los semánticos. Si un componente necesita un valor que no existe, se agrega un semántico nuevo que sirva para todos.

Además de variables, Figma tiene **estilos de texto** `role/*` (§6) y **estilos de efecto** `elevation/*` (§5). No son variables, pero se exportan y salen en CSS.

### Reglas de oro

1. Los componentes usan solo Semantic. Nunca un Primitive, nunca un valor suelto.
2. Prohibidos los valores sueltos: nada de `#hex`, `px`, `rem` escritos a mano.
3. Los modos viven solo en Semantic.
4. Si falta un rol, se agrega en Semantic, para todos. No se crea un color para un caso puntual.
5. Los nombres de Figma y de código son los mismos.
6. Texto: todo texto usa un estilo `role/*` y un color Semantic (`color/text/*`). Nunca tamaño, peso, interlineado ni color sueltos.

### Nombres en código

- Prefijo obligatorio: `--chint-`. Las barras pasan a guiones: `color/text/primary` → `--chint-color-text-primary`.
- El nombre de la colección no forma parte del nombre CSS.
- El nombre CSS sale **del nombre de la variable**. Desde 2026-11-30 el code syntax Web de todas las variables de Figma es el mismo nombre CSS (`var(--chint-radius-md)`), así Dev Mode muestra lo que se escribe en código.
- `radius/full` existe como Primitive y como Semantic: en CSS hay una sola variable, `--chint-radius-full`.
- **Unidades:** en Figma todo se mide en px (la opacidad de 0 a 100); en `tokens.css` color sale en hex, la opacidad como número de 0 a 1, texto, espaciado, íconos y layout en **rem** (base 16 px) para respetar el tamaño de fuente que elige el usuario. Radios, bordes, breakpoints y `layout/viewport` siguen en px.

| Figma | CSS |
| --- | --- |
| `color/text/primary` | `--chint-color-text-primary` |
| `space/gap/md` | `--chint-space-gap-md` |
| `type/body/size` | `--chint-type-body-size` |
| `font/family/sans` | `--chint-font-family-sans` |
| `elevation/card` (estilo de efecto) | `--chint-elevation-card` |
| `gradient/brand` (estilo de pintura) | `--chint-gradient-brand` |

### Convivencia con Webflow

- **Regla:** todo lo que sale al DOM global lleva el prefijo `chint-`. Nada nuestro pisa clases, variables o scripts de Webflow (ni al revés).
- **Elementos:** `<chint-button>`, `<chint-product-card>`. Los estilos internos quedan encerrados en el Shadow DOM. Dentro del Shadow DOM las clases no llevan prefijo.
- **Clases fuera del Shadow DOM:** `chint-<componente>` y modificadores `chint-<componente>--<variante>`. Nunca clases genéricas sueltas (`active`, `hidden`, `container`).
- **Variables CSS:** solo `--chint-*`. **Atributos:** `data-chint-*`. **Eventos:** `chint:<nombre>`. **localStorage:** `chint:<clave>`. **@keyframes:** `chint-<nombre>`. **JS:** un único global, `window.Chint`.
- **Slots:** el contenido por slot vive en el DOM de Webflow y hereda sus estilos. Lo que tiene que verse igual siempre va dentro del componente.
- **Tipografía:** CHINTinno se carga a nivel página en Webflow (el `@font-face` no funciona dentro del Shadow DOM). Cada componente la pone en su `:host` con `--chint-font-family-sans` (`ChintElement`).
- **SEO:** el template del CMS imprime el `<h1>` (nombre) en el HTML y lo pasa por slot; el resto lo trae el componente desde Typesense.
- En Figma no se usa el prefijo: se agrega en código.

### Capas (z-index)

El z-index no es un token: es una escala fija de código.

| Capa | Qué |
| --- | --- |
| 0 | Contenido y componentes aislados |
| 1 | Una pieza sobre su propio fondo dentro de un componente |
| 2 | Menús desplegables (select, buscador) |
| 3 | Barras fijas dentro de la página |
| 4 | navbar (con su menú y buscador) |
| top layer | Diálogos nativos (`showModal`): modal de descargas, panel de filtros, visor de fotos. Scrim `color/bg/inverse` a `opacity/scrim` |

- Un componente que ordena sus propias piezas con z-index se aísla con `isolation: isolate` y queda en la capa 0.
- Lo que se abre encima de todo va en un `<dialog>` con `showModal()`, no con un z-index alto.

### Modos en código: clamp() y escalones

La configuración está en `tokens/modes.json`. Desktop es la base (`:root` sin media query).

- **Fluido con `clamp()` siempre que se puede.** Toda dimensión que cambia entre Mobile y Desktop interpola entre el valor Mobile (a 390 px de ancho) y el valor Desktop (a 1440 px). Por debajo de 390 vale Mobile; por encima de 1440, Desktop. Tablet (768) queda cubierto por la interpolación: no tiene bloque propio.
- **Escalones por media query** solo para lo que `clamp()` no puede cubrir: Large (`min-width: 1920px`) y Wide (`min-width: 2560px`), que cambian por encima del tope de Desktop.
- Lo que no cambia entre modos queda fijo.

```css
/* Generado: gutter 20 px (Mobile) → 40 px (Desktop), 64 px desde 1920 */
:root { --chint-layout-gutter: clamp(var(--chint-space-20), 0.7857rem + 1.9048vw, var(--chint-space-40)); }
@media (min-width: 1920px) { :root { --chint-layout-gutter: var(--chint-space-64); } }
```

- En un componente, las variaciones de layout que no son de un token (cambiar de columna a fila, ocultar una parte) van con media query: `@media (max-width: 767px)` para Mobile.

### Breakpoints y grilla

| Modo | Ancho de referencia en Figma | En código |
| --- | --- | --- |
| Mobile | 390 | `max-width: 767px` (y extremo bajo del `clamp()`) |
| Tablet | 768 | `768–1023px`: interpolado por `clamp()` |
| Desktop | 1440 | Base. Extremo alto del `clamp()` |
| Large | 1920 | `min-width: 1920px` |
| Wide | 2560 | `min-width: 2560px` |

- Primitivos de breakpoint: sm 480 · md 768 · lg 1024 · xl 1440 · 2xl 1920 · 3xl 2560.
- **Ancho máximo del contenido:** `layout/max-width` = 1440 px (decisión 2026-12-23, como macroled.com.ar). El contenido se centra con `layout/gutter` a los lados; los fondos de banda, el hero, el navbar y el footer siguen a todo el ancho.
- **Grilla de cards:** ancho mínimo `layout/card-min` (160 px en Mobile → 280 px en Desktop) y `layout/card-min-wide` (340 px). Columnas con `repeat(auto-fill, minmax(var(--chint-layout-card-min), 1fr))`.
- Ancho de lectura: `layout/measure` (400 px, texto corto) y `layout/measure-wide` (520 px, párrafos).

### Color de página y bloques oscuros

- El sitio es **claro**. No hay modo oscuro de página, ni switch, ni `prefers-color-scheme`. Semantic · Color tiene un solo modo (Light).
- **No hay cards oscuras.** Todas las cards van sobre fondo claro.
- **El footer y las bandas oscuras** usan los semánticos inversos del mismo modo Light: fondo `color/bg/inverse`, texto `color/text/inverse`, íconos `color/icon/inverse`. No hay bloque Dark ni atributo de tema.
- Si en el futuro aparece otro bloque oscuro (por ejemplo un hero sobre foto), se documenta acá antes de construirlo.

---

## 3. Nivel 1 · Primitive

Estos valores **no se usan en componentes**. Están acá para entender de dónde salen los semánticos. Fuente: CHINT Brand VI Visual Identity Guidelines (3.2 y 3.4), según la página 00 Tokens.

- **Color** (`color/*`): `white`, `black`; escalas de 50 a 950 de `brand` (CHINT Blue, 600 = #1e50e6), `indigo`, `light-blue` (700 = #1aa6e6) y `neutral` (900 = #333333, CHINT Black; además `neutral/10` #fdfdfd y `neutral/25` #f9f9f9, desde 2026-12-01); `red` de 50 a 900 (CHINT Red, 500 = #ff0a50); estados `success`, `warning` y `error` (50, 100, 500, 600, 700); secundarios `secondary/green`, `lime`, `teal`, `mint`, `sage` y `mist`.
- **Espaciado** (`space/*`): 0, 2, 3, 4, 5, 6, 8, 12, 14, 16, 20, 24, 32, 40, 48, 56, 64, 80, 96, 128, 160.
- **Radio** (`radius/*`): 0, 2, 4, 8, 12, 16, 24 y `full` (999).
- **Borde** (`border/*`): 1 y 2.
- **Opacidad** (`opacity/*`): 12, 20, 40, 45 y 80 (%).
- **Tipografía** (`font/*`): tamaños 10, 12, 13, 14, 15, 16, 18, 20, 22, 24, 28, 32, 36, 40, 48, 56, 64; interlineados 14, 16, 24, 26, 28, 32, 36, 40, 44, 48, 56, 64, 72; familia `sans`; pesos `regular` y `bold`.
- **Breakpoint** (`breakpoint/*`): sm 480, md 768, lg 1024, xl 1440, 2xl 1920, 3xl 2560.

---

## 4. Semantic · Color

Un solo modo (Light). Grupos: fondo `color/bg/*`, texto `color/text/*`, borde `color/border/*`, ícono `color/icon/*`.

Cómo elegir un token:

1. **¿Qué propiedad es?** Fondo → `color/bg/*`. Texto → `color/text/*`. Ícono → `color/icon/*`. Borde → `color/border/*`.
2. **¿Qué jerarquía o rol tiene?** Texto: primary para títulos, secondary para lectura, tertiary para lo secundario. Fondos: page, subtle, muted, inverse. Marca: brand (CHINT Blue), accent (CHINT Light Blue), attention (CHINT Red, solo acentos puntuales).
3. **¿En qué estado está?** `-hover`, `-pressed`, `highlight` (activo o seleccionado), `disabled`, `focus`, `error`, `success`, `warning`.

### Fondos

| Token | Primitivo | Uso |
| --- | --- | --- |
| `color/bg/page` | `white` #ffffff | Fondo principal de página, tarjetas y paneles. |
| `color/bg/subtle` | `neutral/50` #f3f3f3 | Bandas de sección, bloques destacados y filas alternas. |
| `color/bg/muted` | `neutral/100` #efefef | Inputs, chips y bloques secundarios. |
| `color/bg/soft` | `neutral/25` #f9f9f9 | Un escalón más oscuro que bg/page y más claro que bg/subtle. Cajas de filtros (filter/group Box), contenedores con filas encima (product/related-group, product/spec-group) y encabezados de tabla. Desde 2026-12-09 reemplaza a `bg/table-header` y `bg/container`. |
| `color/bg/inverse` | `brand/950` #081029 | Footer y bandas oscuras. Siempre con text/inverse encima. |
| `color/bg/brand` | `brand/600` #1e50e6 | CHINT Blue. Botón primario y bloques de marca. Con text/on-brand encima. |
| `color/bg/brand-hover` | `brand/800` #17369a | Hover de bg/brand (botón primario). |
| `color/bg/brand-pressed` | `brand/900` #18317a | Pressed de bg/brand (botón primario). |
| `color/bg/brand-subtle` | `brand/50` #eef3fe | Fondo suave de marca: avisos informativos, tags. |
| `color/bg/accent` | `light-blue/700` #1aa6e6 | CHINT Light Blue. Botones y bloques de acento. Con text/on-accent encima. |
| `color/bg/accent-hover` | `light-blue/800` #1784ba | Hover de bg/accent. |
| `color/bg/accent-subtle` | `light-blue/50` #eef9ff | Fondo suave celeste. |
| `color/bg/highlight` | `indigo/100` #e9ebf9 | Ítem activo o seleccionado: menú, filtros, filas. |
| `color/bg/indigo` | `indigo/600` #3d3ad9 | Franjas y barras decorativas. |
| `color/bg/attention` | `red/500` #ff0a50 | CHINT Red. Solo badges y acentos puntuales, nunca fondos grandes. |
| `color/bg/success-subtle` | `success/50` #ecfdf3 | Fondo de avisos de éxito. |
| `color/bg/warning-subtle` | `warning/50` #fffaeb | Fondo de avisos de advertencia. |
| `color/bg/error-subtle` | `error/50` #fef3f2 | Fondo de avisos de error. |
| `color/bg/info-subtle` | `light-blue/100` #d7f0ff | Fondo de avisos informativos. |

### Texto

| Token | Primitivo | Uso |
| --- | --- | --- |
| `color/text/primary` | `neutral/900` #333333 | Títulos y texto principal (CHINT Black). |
| `color/text/secondary` | `neutral/800` #505050 | Texto de apoyo y descripciones. |
| `color/text/tertiary` | `neutral/700` #5a5a5a | Metadatos y placeholders. No para información importante. |
| `color/text/muted` | `neutral/500` #919191 | Texto muy tenue entre tertiary y disabled (3,2:1 sobre blanco): solo etiquetas decorativas sin información crítica (tag de tipo del blog). No cumple AA para texto normal. |
| `color/text/disabled` | `neutral/400` #b4b4b4 | Elementos inactivos. No para texto que se tenga que leer. |
| `color/text/inverse` | `white` #ffffff | Texto sobre bg/inverse. |
| `color/text/brand` | `brand/600` #1e50e6 | Texto destacado en azul de marca. |
| `color/text/link` | `brand/600` #1e50e6 | Links en texto corrido. |
| `color/text/link-hover` | `brand/800` #17369a | Hover de links. |
| `color/text/highlight` | `indigo/600` #3d3ad9 | Texto del ítem activo (con bg/highlight). |
| `color/text/on-brand` | `white` #ffffff | Texto sobre bg/brand. |
| `color/text/accent` | `light-blue/900` #176891 | Texto celeste de acento sobre bg/accent-subtle (chips de familia). Tono 900 por contraste (≥4,5:1). |
| `color/text/on-accent` | `neutral/900` #333333 | Texto sobre bg/accent (el blanco no da contraste). |
| `color/text/attention` | `red/600` #e0003f | CHINT Red en texto: ofertas, etiquetas. Tono 600 por contraste. |
| `color/text/success` | `success/700` #067647 | Mensajes de éxito. |
| `color/text/warning` | `warning/700` #b54708 | Mensajes de advertencia. |
| `color/text/error` | `error/700` #b42318 | Mensajes de error. |

### Bordes

| Token | Primitivo | Uso |
| --- | --- | --- |
| `color/border/subtle` | `neutral/100` #efefef | Divisores suaves entre filas. |
| `color/border/default` | `neutral/200` #e1e1e1 | Bordes de cards e inputs. |
| `color/border/strong` | `neutral/300` #d2d2d2 | Bordes con más presencia: inputs en hover. |
| `color/border/control` | `neutral/500` #919191 | Borde de controles de formulario (desplegables, chips, inputs). ≥3:1 sobre blanco (WCAG 1.4.11). |
| `color/border/brand` | `brand/600` #1e50e6 | Botón secundario y elementos seleccionados. |
| `color/border/brand-soft` | `brand/100` #dce6fd | Anillo suave de marca: hover y foco con mouse de campos de búsqueda y de texto (search/bar, formulario de contacto). El foco de teclado sigue siendo `color/border/focus`. Desde 2026-12-15. |
| `color/border/accent` | `light-blue/300` #a0e6ff | Borde celeste suave: etiquetas de acento sobre bg/accent-subtle (tag de familia del blog). Decorativo. |
| `color/border/focus` | `brand/500` #3463ec | Anillo de foco en todo elemento interactivo. |
| `color/border/error` | `error/500` #f04438 | Inputs con error, siempre con mensaje en text/error. |

### Íconos

| Token | Primitivo | Uso |
| --- | --- | --- |
| `color/icon/default` | `neutral/700` #5a5a5a | Íconos generales. |
| `color/icon/muted` | `neutral/600` #6e6e6e | Íconos secundarios y decorativos. |
| `color/icon/brand` | `brand/600` #1e50e6 | Íconos en azul de marca. |
| `color/icon/highlight` | `indigo/600` #3d3ad9 | Ícono del ítem activo. |
| `color/icon/inverse` | `white` #ffffff | Íconos sobre fondos oscuros. |
| `color/icon/attention` | `red/500` #ff0a50 | Íconos de acento en CHINT Red. |

- Scrim (velo detrás de lo que se abre encima): `color/bg/inverse` a `opacity/scrim` (§5 · Opacidad, §8 · Overlays).

---

## 5. Semantic · Dimension

Valores en px por modo (Mobile · Tablet · Desktop · Large · Wide). Cuando el valor cambia entre Mobile y Desktop, en código es un `clamp()` (§2).

### Espaciado

| Token | Mobile | Tablet | Desktop | Large | Wide | Uso |
| --- | --- | --- | --- | --- | --- | --- |
| `space/section/2xs` · `xs` · `sm` · `md` · `lg` · `xl` | 24 · 32 · 40 · 56 · 96 · 128 | = Desktop | 32 · 48 · 64 · 96 · 128 · 160 | = Desktop | = Desktop | Separación vertical entre secciones de página |
| `space/section/padding-top` y `-bottom` | 24 | 32 | 48 | 48 | 48 | Padding vertical de cada sección de página: resumen de la ficha, panel de pestaña, banda de relacionados. Un solo ritmo para todas |
| `space/gap/none` · `xs` · `sm` · `sm-md` · `md` · `md-lg` | 0 · 4 · 8 · 12 · 16 · 20 | igual | igual | igual | igual | Distancia entre elementos |
| `space/gap/lg` · `xl` · `xl-2xl` · `2xl` · `3xl` · `4xl` · `5xl` · `6xl` | 20 · 24 · 32 · 32 · 48 · 56 · 64 · 96 | = Desktop | 24 · 32 · 40 · 48 · 64 · 80 · 96 · 128 | = Desktop | = Desktop | Distancia entre elementos |
| `space/padding/none` · `2xs` · `xs` · `sm` · `sm-md` · `md` · `md-lg` | 0 · 3 · 4 · 8 · 12 · 16 · 20 | igual | igual | igual | igual | Relleno interno |
| `space/padding/lg` · `xl` · `xl-2xl` · `2xl` · `3xl` · `4xl` · `5xl` · `6xl` | 20 · 24 · 32 · 32 · 48 · 56 · 64 · 96 | = Desktop | 24 · 32 · 40 · 48 · 64 · 80 · 96 · 128 | = Desktop | = Desktop | Relleno interno |

- **gap** es la distancia *entre* elementos; **padding**, el aire *dentro* de un bloque; **section**, la distancia *entre* bloques de página.
- `space/section/padding-top` y `-bottom`: en código se usa el `clamp()` calculado desde los valores por modo de Figma. **Desde 1440 px el espaciado no crece** (Large y Wide = Desktop, decisiones 2026-12-01), igual que el texto: en pantallas grandes solo crecen `layout/gutter` y el margen que deja `layout/max-width`.
- Mismo nombre, mismo valor: `space/gap/*` y `space/padding/*` valen lo mismo en cada modo (salvo `padding/2xs` 3, que no tiene par en gap).

### Layout

| Token | Mobile | Tablet | Desktop | Large | Wide | Uso |
| --- | --- | --- | --- | --- | --- | --- |
| `layout/gutter` | 20 | 32 | 40 | 64 | 64 | Margen lateral de la página. Lo aplica la sección, no cada componente |
| `layout/max-width` | 1440 | | | | | Ancho máximo del contenido |
| `layout/modal-width` | 560 | | | | | Ancho máximo de un modal centrado (modal/product-downloads). Desde 2026-12-01 |
| `layout/measure` · `measure-wide` | 400 · 520 | | | | | Ancho máximo de texto corto · de párrafos |
| `layout/card-min` | 160 | 280 | 280 | 280 | 280 | Ancho mínimo de card en grillas |
| `layout/card-min-wide` | 340 | | | | | Ancho mínimo de card ancha |
| `layout/navbar-height` | 80 | | | | | Alto del header (navbar) |
| `layout/viewport` | 390 | 768 | 1440 | 1920 | 2560 | Ancho de referencia del modo (solo informativo) |

### Medidas de componentes

Desde 2026-11-30. Medidas fijas que comparten varios componentes y no son espaciado. Mismo valor en todos los modos; scope Width/Height.

| Token | Valor | Uso |
| --- | --- | --- |
| `size/thumbnail` | 52 | Lado de la miniatura de producto o archivo en filas de lista (product/related-row, product/compatibility-link, document/row). |
| `size/accent-width` · `size/accent-height` | 8 · 32 (alias `space/8` · `space/32`) | Acento de títulos de sección (accent Menu=Menu2, en section/heading). En código, radio `radius/2xs` (2026-12-18). |
| `size/thumbnail-lg` | 80 (alias `space/80`) | Imagen de card/family Size sm (mega menú). |
| `size/thumbnail-sm` · `size/thumbnail-xs` | 40 · 32 (alias `space/40` · `space/32`) | Miniatura de search/suggestion Size md · sm. Desde 2026-12-01. |
| `size/play` | 56 (alias `space/56`) | Ícono de play sobre la miniatura de un video (card/blog-article Type=Video). Desde 2026-12-01. |
| `size/handle-width` · `size/handle-height` | 40 · 4 (alias `space/40` · `space/4`) | Handle de un bottom sheet (filter/drawer y modal/product-downloads en Mobile). Desde 2026-12-01. |
| `size/accent-sm-width` · `size/accent-sm-height` | 6 · 24 (alias `space/6` · `space/24`) | Acento de menú (accent Menu=Default, en menu/family Selected). |
| `size/menu-column` | 280 | Columna de familias del mega menú (menu/family Desktop). |

### Radio y borde

| Token | Valor | Uso |
| --- | --- | --- |
| `radius/none` | 0 | Sin redondeo. Bloques a sangre: header, franjas y fondos de sección. |
| `radius/2xs` | 2 | Detalles mínimos: indicadores, barras de selección, marcas finas. |
| `radius/xs` | 4 | Elementos ≤ 20 px de alto: tags, badges, checkbox. |
| `radius/sm` | 8 | Elementos ~32 px (botón volver, chips) e imágenes dentro de una card (xl − padding). |
| `radius/md` | 12 | Elementos de 40–50 px: botones, buscador, inputs, botón de ícono, ítems de menú de 40–48 px. |
| `radius/lg` | 16 | Elementos de 56–64 px: filas de lista e ítems de menú mobile. |
| `radius/xl` | 24 | Contenedores ≥ 80 px: cards, tarjetas, paneles. Tope de la escala. |
| `radius/full` | 999 | Círculo o pastilla completa: redes sociales, avatares, íconos circulares. |
| `border/default` | 1 | Grosor de bordes y divisores. |
| `border/focus` | 1 | Grosor del anillo de foco. |
| `border/strong` | 2 | Elemento seleccionado. |

### Íconos

| Token | Tamaño | Trazo | Uso |
| --- | --- | --- | --- |
| `icon/sm` | 16 | 1.5 | Chevrons de listas y menús, links, íconos junto a texto de 14–16 px, botones sm |
| `icon/md` | 20 | 1.75 | Íconos de button lg, ítems con texto de 20 px, redes sociales |
| `icon/lg` | 24 | 2 | button/icon md y lg (buscar, cerrar, menú) |
| `icon/xl` | 24 | `TODO` | Tamaño de ícono xl (hoy igual que lg) |
| `icon/2xl` | 32 | `TODO` | Tamaño de ícono 2xl |

- El grosor de trazo no es variable: sale de la descripción de cada token y se aplica en `src/base/icons.js`. `TODO` (diseño): trazo de `icon/xl` y `icon/2xl`.

### Elevación (estilos de efecto)

| Estilo | CSS | Uso |
| --- | --- | --- |
| `elevation/card` | `--chint-elevation-card` | Sombra muy suave para cards; siempre combinar con borde `color/border/subtle` 1 px. |
| `elevation/overlay` | `--chint-elevation-overlay` | Menús, desplegables, tooltips y paneles que se abren encima del contenido. |

### Gradientes (estilos de pintura)

No son variables: son estilos de pintura de Figma (página 00 Tokens · Gradientes). Se exportan a `tokens/figma/paint-styles.json` y salen como `--chint-gradient-*` (`linear-gradient`).

| Estilo | Valor | Uso |
| --- | --- | --- |
| `gradient/brand` | #50C8FF → #1E50C8, horizontal | Secondary gradient A (brandbook) |
| `gradient/brand-vertical` | #50C8FF → #1E50C8, de arriba hacia abajo | Barra de ítem activo y borde del button Secondary |
| `gradient/brand-hover` · `gradient/brand-pressed` | gradient/brand oscurecido 8 % · 16 % | Estados de un botón «Gradient» que hoy no existe en el set `button` |
| `gradient/indigo` | #1D50E6 → #3D3AD9 | Hero, banners |
| `gradient/green` | #A0F000 → #14C832 | Secondary gradient B (brandbook) |

- Los estilos de pintura `color/*` repiten las variables de Semantic · Color: no se exportan.

### Opacidad

Desde 2026-11-30. Primitivos en la colección `1 · Primitive · Opacity` (`opacity/12`, `20`, `40`, `45`, `55`, `80`); los componentes usan los semánticos de `2 · Semantic · Dimension` (mismo valor en todos los modos). En Figma se guardan de 0 a 100; en CSS salen de 0 a 1.

| Token | Valor | Uso |
| --- | --- | --- |
| `opacity/disabled` | 40 % | Elemento deshabilitado sobre fondo oscuro (button On dark Disabled) y, desde 2026-12-18, button/icon Primary Disabled sobre cualquier fondo: el mismo botón atenuado. |
| `opacity/pressed` | 80 % | Pressed que atenúa el elemento (button Tertiary On dark Pressed). |
| `opacity/overlay-hover` | 12 % | Velo claro de hover sobre fondo oscuro: `color/bg/page` a esta opacidad (button Secondary On dark Hover). |
| `opacity/overlay-pressed` | 20 % | Velo claro de pressed sobre fondo oscuro (button Secondary On dark Pressed). |
| `opacity/placeholder` | 45 % | Ilustraciones de reemplazo cuando falta un dato (placeholder/image). |
| `opacity/scrim` | 55 % | Velo detrás de lo que se abre encima (bottom sheet, modal, panel de filtros, visor): `color/bg/inverse` a esta opacidad. Desde 2026-12-01. En CSS: `color-mix(in srgb, var(--chint-color-bg-inverse) calc(var(--chint-opacity-scrim) * 100%), transparent)`. |

- La opacidad de un relleno (pintura) no se puede enlazar a una variable en Figma: los velos de 12 y 20 % siguen escritos en el relleno, y en código usan `opacity/overlay-*` con `color-mix()`.

### Proporciones de imagen

Los ratios no son variables: en código se aplican con `aspect-ratio`. Foto de la ficha (product/media): panel **1:1** en todos los tamaños con la foto entera adentro (decisiones 2026-12-01). `TODO` (diseño): ratios de card de producto y card de accesorio.

---

## 6. Tipografía: Semantic · Type y estilos role/*

Familia única: **CHINTinno** (la tipografía de CHINT; reemplaza a Futura BT desde 2026-12-30). Sin otra familia en el sitio.

- Pesos disponibles: **Light (300), Regular (400) y Bold (700)** (archivos en `fonts/`, fuera del repo). No se usa otro peso sin sumar antes su archivo. Hoy ningún estilo usa Light.
- `TODO` (equipo): confirmar con CHINT la licencia de uso web (los archivos dicen «All rights reserved» y no traen licencia) y pedir o generar una versión liviana (hoy pesan unos 2 MB por peso).
- En código, `--chint-font-family-sans` = `"CHINTinno", sans-serif`. `TODO` (diseño): en Figma la variable `font/family/sans` todavía dice **Inter** y los estilos están en Inter; el código la pisa (`tokens/overrides.json`). Falta también definir la fuente de respaldo mientras carga (hoy `sans-serif` genérico).
- Pesos: Figma guarda el nombre del estilo. **Regular → 400**, **Bold → 700**.

Estilos de texto de Figma (tamaño/interlineado en px). En código son clases `.role-*` en `src/styles/roles.css`. Los tamaños que cambian entre Mobile y Desktop son fluidos con `clamp()` (390 → 1440 px). **Desde 1440 px el texto no crece más** (Large y Wide valen lo mismo que Desktop, decisiones 2026-12-01): el tamaño del texto depende de la distancia de lectura, no del ancho de la pantalla; en pantallas grandes lo que crece es el aire (`layout/gutter`, `layout/max-width`).

| Estilo | Peso | Mobile | Desktop, Large y Wide |
| --- | --- | --- | --- |
| role/display | Bold | 36/40 | 56/64 |
| role/display-sm | Bold | 28/36 | 40/48 |
| role/heading-1 | Bold | 28/36 | 36/44 |
| role/heading-2 | Bold | 22/28 | 28/36 |
| role/heading-3 | Bold | 18/26 | 20/28 |
| role/body-xl · body-xl-strong | Regular · Bold | 16/28 | 18/28 |
| role/body-lg · body-lg-strong | Regular · Bold | 15/24 | 16/28 |
| role/body-lg-strong-tight | Bold | 15/24 | 16/24 |
| role/body · body-strong | Regular · Bold | 15/24 | 15/24 |
| role/body-sm · body-sm-strong | Regular · Bold | 13/24 | 13/24 |
| role/label-lg · label-lg-strong | Regular · Bold | 13/16 | 13/16 |
| role/label · label-strong | Regular · Bold | 12/16 | 12/16 |

- **Escala desde 2026-12-30:** bajó un escalón porque CHINTinno se ve más grande que Futura BT al mismo tamaño. Los valores ya están en las variables de Figma (2 · Semantic · Type).
- Los campos para escribir (`input`, `textarea`) no bajan de 16 px en Mobile, para que iOS no haga zoom (`src/base/chint-element.js`).
- Mínimo 12 px (`role/label`). `role/label-sm` se borró el 2026-12-01: era idéntico a `role/label`.
- **Tracking:** ningún estilo de texto lleva letter-spacing negativo (decisión 2026-12-21). Todos los estilos `role/*` valen 0. Hoy es un override en `tokens/overrides.json` (`textStyles.letterSpacing`) porque los estilos de Figma todavía tienen −2 % y −1 % (`TODO` diseño: ponerlos en 0 en Figma y borrar el override). La única excepción es el eyebrow (text/eyebrow, en mayúsculas), que lleva +6 % en su capa, no en el estilo.
- `TODO` (diseño): la página 00 Tokens muestra roles que no existen como estilos de texto (por ejemplo `role/heading-1-bold`, `role/heading-3-light`, `role/body-medium`, `role/caption`). En código solo existen los 17 de la tabla.
- `TODO` (diseño): `role/body-sm` sigue con interlineado 24 (13/24, 1,85, suelto para metadatos de dos líneas). Pasarlo a 20 achica 4 px los controles que lo usan y ajustan al contenido (button md 48 → 44, sm 40 → 36, tab sm). Primero hay que darles a esos controles un rol propio de etiqueta o un alto fijo.
- No crear estilos por estado. **No cambiar el peso en hover**: hace saltar el layout. Sin excepciones desde 2026-12-23: filter/option Control=None (subfamilias, Blog y Descargas) ya no pasa a strong en hover (un nombre largo bajaba a dos líneas y movía la columna); solo cambia de color, `text/brand` (ícono `icon/brand`) cuando es navegación (`href`, subfamilias de 04 Productos) y `text/primary` cuando se elige en el lugar (Blog, Descargas, donde la elegida ya es azul).
- Si un diseño tiene un tamaño fuera de la escala, se normaliza al rol más cercano.
- Mayúsculas de interfaz: el dato va en caja normal y la mayúscula la pone el estilo (`text-transform`). Los textos que vienen de la base se muestran como llegan, salvo las descripciones de producto y los nombres de categoría, familia, subfamilia y tipo, que se pasan a minúsculas con mayúscula inicial y sin repetir su categoría (decisiones 2026-12-09).

### Movimiento

`TODO` (diseño): tokens de duración y curva. Mientras tanto, las reglas:

- Se anima solo `opacity`, `transform` y colores. Nunca ancho, alto ni posición de layout. Para abrir un desplegable, `grid-template-rows: 0fr → 1fr`.
- Con `prefers-reduced-motion: reduce` se quitan desplazamientos y escalas; quedan los fundidos cortos.
- Hover siempre dentro de `@media (hover: hover) and (pointer: fine)`.

---

## 7. Estados de interacción

| Estado | Qué es | CSS / ARIA |
| --- | --- | --- |
| Default / Empty | Reposo (inputs: vacío con placeholder) | — |
| Hover | Cursor encima | `:hover`, dentro de `@media (hover: hover) and (pointer: fine)` |
| Pressed | Mientras se hace clic | `:active` |
| Current | Página actual | `[aria-current="page"]` |
| Open | Desplegable abierto | `[aria-expanded="true"]` |
| Selected | Opción o pestaña elegida | `[aria-selected="true"]` |
| Filled | Campo con valor | — |
| Focus | Foco de teclado | `:focus-visible` con el token de borde de foco |
| Error | Valor inválido | `[aria-invalid="true"]` + mensaje |
| Disabled | Inactivo | `:disabled` |
| Checked | Checkbox o switch encendido | `[aria-checked="true"]` / `:checked` |
| Loading | Envío o carga en curso | `[aria-busy="true"]` |

**Foco:** anillo separado del componente (`outline` de `--chint-border-focus` en `--chint-color-border-focus` + `outline-offset: 2px`), nunca cambia el tamaño. Solo se dibuja con navegación por teclado (regla global en `src/base/input-modality.js`).

---

## 8. Componentes

Web Components con prefijo `chint-` y Shadow DOM. Todos enlazados a Semantic. Se construyen y se ajustan en el código y se documentan en Storybook; el Anexo A lista el set de Figma que dio su punto de partida.

### Convención de propiedades (Figma y código)

En Figma, **todo en inglés**: nombre del componente, propiedades, valores y capas, sin mezclar idiomas. La **descripción** de cada componente va en español (para qué sirve, cuándo usarlo, con qué no confundirlo).

| Propiedad | Valores | Para qué |
| --- | --- | --- |
| Breakpoint | Desktop · Mobile | Cambios de layout. En código no es una prop: media query |
| Type | según componente | Qué tipo de componente es (nunca "Variant") |
| State | Default · Hover · Pressed · Focus · Disabled (+ los del §7) | En código, Hover, Pressed y Focus son pseudoclases; el resto son props |
| Open | False · True | Desplegables |
| Size | Small · Default · Large | Tamaño |
| Show … | booleano | Mostrar u ocultar una parte |

- **Slots:** se usan siempre que se puede al componentizar en Figma. Cada slot de Figma es un `<slot>` con el mismo nombre en código.
- Las capas se nombran por función (`title`, `media`, `actions`), no por apariencia (`Frame 12`, `Rectangle`).

### Fichas

Se completan a medida que los componentes se construyen (Componente · Variantes / propiedades · Tokens y notas). El detalle de cada uno está en su README y en `docs/components.md`.

| Componente | Variantes / propiedades | Tokens y notas |
| --- | --- | --- |
| `<chint-button>` | Type (primary · secondary · tertiary), Tone (default · on-dark), Size (sm · md · lg), íconos izquierdo y derecho, `show-counter` + slot `counter` (sm · md), `href`, `disabled`, `loading` (envío en curso: ícono que gira, conserva el foco; 2026-12-30) | `bg/brand` (primary), borde `gradient/brand-vertical` (secondary; dibujado con un `border` real para que quede parejo con escala 125/150 %, 2026-12-23), `text/link` (tertiary). Alto 40 · 48 · 56; tertiary 24. Ver su README |
| `<chint-button-icon>` | Type (primary · secondary · tertiary), Size (sm · md · lg), `icon`, `open`, `aria-controls`, `href`, `disabled` | `bg/brand-subtle` (primary; Disabled al 40 % con `opacity/disabled`, 2026-12-18), `bg/subtle` (secondary), sin fondo (tertiary). 32 · 48 · 56. `aria-label` obligatorio. Ver su README |
| `<chint-tag-feature>` | Label (contenido), `tone` (accent) | `bg/soft` con borde interno `border/subtle` (2026-12-15), `role/label-strong` en `text/secondary` (2026-12-23; `text/muted` no llegaba a AA), `radius/full`. Alto 24. No interactiva. `tone="accent"`: sin píldora, solo texto en mayúsculas con `gradient/brand` (no llega a AA en el tramo claro): la etiqueta «Nuevo» |
| `<chint-text-eyebrow>` | Label (contenido, en caja normal) | `role/label-strong` en `text/brand`, mayúsculas por estilo y tracking de 6 %. Rol paragraph |
| `<chint-badge-certification>` | Label (contenido), slot `logo` | `bg/page`, borde `border/subtle`, `radius/md` (2026-12-21), `role/label-lg-strong`. Alto 42 |
| `<chint-control-checkbox>` | `checked`, `disabled`, `name`, `value` | 20 × 20, `radius/xs` (2026-12-18); `bg/brand` tildado. Form-associated (`src/base/form-control.js`) |
| `<chint-control-radio>` | `checked`, `disabled`, `name`, `value` | 16 × 16; anillo `border/brand`. Grupo por `name`, flechas. Form-associated |
| `<chint-chip-filter>` | `selected`, `disabled`, `size`, `show-count` (slot `count`), `show-close` | `bg/page` → `bg/brand-subtle` seleccionado, `radius/full`. Alto 34. Toggle con `aria-pressed` |
| `<chint-carousel-dot>` | `active`, `aria-label` | 8 × 8 `border/default`; activo 24 × 8 `border/brand`. Área táctil de 24 |
| `<chint-carousel-arrow>` | `direction` (previous · next) | 44 × 44, `bg/brand-subtle`, ícono `icon/md`. aria-label «Anterior» / «Siguiente» |
| `<chint-pagination-item>` | `type` (prev · next · page · ellipsis), `current`, `show-label`, `disabled`, `href` | Como button md (2026-12-23): alto 48 (40 en Mobile), `radius/md`, `role/body-sm-strong`, `icon/sm`; Page, Prev y Next como button Secondary (borde `gradient/brand-vertical`, hover `bg/brand-subtle`, pressed con escala); Current como Primary (`bg/brand`) |
| `<chint-pagination>` | `current`, `total`, `href-template`, `nav-label` (o ítems hijos) | `<nav>` con pagination/item, gap `space/gap/sm`; primera, última y vecinas de la actual con «…». Prev/Next sin texto y sin páginas vecinas en Mobile (2026-12-23). Evento `chint:page` |
| `<chint-search-bar>` | `layout` (horizontal · compact), `size` (md 64 · sm 48: en results/toolbar, `radius/md`), `placeholder`, `value`, `name`, `clear-label` | `<form role="search">` + `<input type="search">`. Todas blancas con borde interior `border/default` y sin sombra (2026-12-21): md (navbar, Descargas, columna del Blog) alto 64 `radius/lg`; sm (results/toolbar) 48 (56 desde 1024), con borde en reposo `border/subtle` (2026-12-23). El gris plano es solo de los campos de formulario (decisión 2026-12-18); la sombra se quitó el 2026-12-21. Lupa `icon/default` → `icon/brand` con hover o foco; hover con línea `border/default` en `border/brand` (2026-12-18); foco con esa línea + anillo `border/strong` en `border/brand-soft` (decisión 2026-12-15; Compact Typing 2 px). Limpiar: button/icon Tertiary sm. Eventos `input` y `chint:search-submit` |
| `<chint-search-suggestion>` | Name (contenido), slots `meta` e `image`, `size` (md · sm), `show-thumbnail`, `loading`, `href` | Todo el ítem es un link a la ficha. md: `role/body-xl`, padding `space/padding/md`; sm: `role/body`, padding `space/padding/sm-md`. Meta `role/body-sm` en `text/secondary`; miniatura `bg/brand-subtle`; Hover `bg/subtle` y flecha `icon/brand`. Loading: esqueleto `bg/muted` |
| `<chint-search>` | Label (contenido), `href` | «Ver todos los resultados para “…”»: `role/body-strong` en `text/link` con flecha `icon/sm`; Hover `text/link-hover` subrayado |
| `<chint-search-results>` | sugerencias hijas, `show-footer` + slot `footer` | Carcasa de dropdown/menu: `bg/page`, borde `border/subtle`, `radius/lg`, padding `space/padding/sm`, gap `space/gap/xs`, `elevation/overlay` |
| `<chint-tab>` | `size` (sm · md · lg), `active`, `show-count` (slot `count`), `disabled` | Línea inferior `border/brand` de 4 (`border/strong` × 2, 2026-12-18), el mismo indicador que la página actual de la nav. lg (la ficha): `role/body-xl-strong` en los dos estados, padding lateral `space/padding/lg` e inferior `space/padding/xl` (la línea pasa el ancho de la palabra), hace de título del panel. Rol tab. Va dentro de `<chint-tab-list>` |
| `<chint-tab-list>` | slot `tabs` | Rol tablist, flechas, Inicio y Fin; desplazamiento horizontal. Evento `change`. Con tab/choice, sin línea inferior y gap `space/gap/sm-md` |
| `<chint-tab-choice>` | Label (contenido), `icon`, `active`, `layout` (horizontal · vertical), `disabled`, `glass` | Pestaña con aspecto de botón: `bg/page`, borde `border/default`, `radius/md`, sin sombra (2026-12-21); ícono `icon/md` en `icon/brand` y nombre `role/body-strong` en `text/secondary`. Selected `bg/brand-subtle`, borde `border/strong` `border/brand`, `text/brand`. Rol tab dentro de `<chint-tab-list>`. `glass` (2026-12-30, sin Figma): ícono de vidrio `size/thumbnail`, nombre `role/body-lg-strong`, `radius/lg`, borde `border/subtle`. Lo usa 09 Contacto para el tipo de consulta |
| `<chint-tooltip>` | `position` (auto · top · bottom), slot `title` | Burbuja `bg/inverse` en el top layer; disparador `icon/info` (Active relleno) |
| `<chint-filter-option>` | `control` (checkbox · radio · none), `selected`, `disabled`, `show-count` (slot `count`), `show-icon` + `icon`, `name`, `value`, `href` (None: link de navegación) | Etiqueta `role/body` (16; elegida `role/body-strong`) y cantidad `role/body-sm` desde 2026-12-18. Alto 34; None: 40, padding `space/padding/sm` · `md`, `radius/md` (2026-12-18), `bg/brand-subtle` seleccionado; con cualquier control, la etiqueta elegida va en `text/brand` y strong (2026-12-18). Las opciones sin resultados se ocultan en las páginas (no se deshabilitan). Hover con `bg/subtle` también con Checkbox y Radio (2026-12-23, fila ensanchada `space/padding/sm` con margen negativo, `radius/sm`). La fila es el control (form-associated); dibuja un `<chint-control-*>` inerte |
| `<chint-filter-group-header>` | `open` (State Expanded · Collapsed) | Botón con `aria-expanded`; título `role/body-lg-strong`, flecha `icon/sm`. Hover (2026-12-23): título `text/brand` y flecha `icon/brand`, sin cambio de peso. Lo arma `<chint-filter-group>`. 2026-12-29 (sin Figma): `icon="plus"` (+ y −) y `title-icon` con `title-icon-type` (line · glass) |
| `<chint-filter-group>` | `type` (divider · box), `open` (Show options + State del header), `show-divider`, `max-options`, `show-search`, slots `title`, `options`, `more` y `less` | Con `max-options` y más opciones: las primeras N visibles más las elegidas de más abajo, cada una en su lugar (2026-12-23) y «Ver más (n)» despliega el resto en el lugar (1220:5111). Gap `space/gap/sm-md`, divisor `color/border/default`; Box: `bg/soft`, `radius/xl` (2026-12-21), padding `space/padding/md-lg` vertical y `space/padding/lg` lateral. Con `show-search` y 9 opciones o más, buscador search/bar sm Compact arriba de las opciones, que filtra en el lugar (`src/base/option-search.js`, 2026-12-23). Disclosure (`src/base/disclosure.js`) con fundido corto al abrir; evento `toggle`. 2026-12-29 (sin Figma): `icon="plus"`, `title-icon` y `title-icon-type`, que pasan al encabezado |
| `<chint-filter-panel-header>` | Title (contenido), `clear-label`, `show-clear` | Título `role/body-xl-strong`; acción `<button>` tipo link (`role/body-sm`, `text/link`). Emite `chint:clear` |
| `<chint-filter-panel>` | `show-header`, `show-clear`, slots `title`, `clear-label` y `groups` | Gap `space/gap/md`, divisor `color/border/default`. «Limpiar filtros» destilda las opciones (`clear()`) |
| `<chint-filter-drawer>` | slots `title`, `groups`, `clear-label`, `apply-label`; `show-footer`, `open`, `show()`, `close()` | `<dialog>` modal con título `role/body-xl-strong` (como filter/panel-header) y scrim: bottom sheet con handle en Mobile, panel lateral desde 768. Grupos Type=Box. Footer con «Borrar filtros» (button Tertiary) a la izquierda y Primary md a la derecha, del ancho de su texto (2026-12-28). Eventos `chint:clear`, `chint:apply`, `toggle`. En 04 Productos, dos pantallas como Macroled: Lista (filter/menu-row) y Detalle (Volver + título, opciones); ahí, y en los drawers de 05 Descargas y 08 Blog, nada se aplica hasta «Ver N resultados» (borrador; cerrar lo descarta, 2026-12-28). **Contenido (2026-12-30):** sin caja gris; línea `border/subtle` solo entre titulares, nunca entre opciones; se elige una → filter/option None (fondo `bg/brand-subtle`), se eligen varias → Checkbox; hasta 2 grupos cortos en una pantalla (Blog), 3 o más o listas largas en Lista y Detalle (Productos y Descargas) Alto fijo opcional con `--chint-filter-drawer-size` (Productos: 75dvh, 2026-12-30) |
| `<chint-filter-menu-row>` | Label (contenido), slot `value`, `show-value` | Fila de la Lista del panel de filtros: como menu/family Mobile (56, `radius/lg`, padding `space/padding/md` · `sm-md`); Label `role/body-strong`, Value `role/body` en `text/secondary` (una línea, hasta media fila), `chevron-right`; Pressed `bg/brand-subtle`. `<button>`: abre el Detalle. `title-icon` y `title-icon-type` como filter/group (2026-12-29) |
| `<chint-dropdown-option>` | `selected`, `disabled`, `unavailable` (slot `meta`), `show-meta`, `value` | Alto 48, `radius/md` (2026-12-21); Selected `bg/brand-subtle` + `role/body-strong` en `text/brand` + check. Rol option. `hide-check`: elegida sin check, en los filtros con cantidad (2026-12-30, prueba) |
| `<chint-dropdown-menu>` | slot `options` | `bg/page`, borde `border/subtle`, `radius/lg`, `elevation/overlay`. Listbox con foco itinerante; alto máximo 6 opciones. Evento `change` `searchable`: buscador a todo el ancho arriba de las opciones; barra de desplazamiento fina (2026-12-29) |
| `<chint-field-dropdown>` | slot `label`, `show-label`, `label-inside`, `type` (field · text: solo «valor ⌄» sin caja ni «Ordenar por:», en `text/brand` de peso regular; abierto sin relleno, solo la flecha sube; 2026-12-21), `size` (md 58 · sm 48, 56 desde 1024, `radius/md`, `border/subtle` sin sombra, hover y foco como search/bar: «Ordenar por» de results/toolbar, 2026-12-23), `fill` (gris plano: formulario de Contacto), `open`, slot `options`, `name` | Control de 58, borde `border/control`, `radius/lg`, sin sombra (2026-12-21); menú 8 px debajo (capa 2). Form-associated; `input` y `change` 2026-12-29 (sin Figma): `filter` (elegido: línea y texto azul; se quita con la primera opción), `type="chip"`, `searchable` y `sheet` (opciones desde abajo por debajo de 1024). `text-label`: con `type="text"`, muestra la etiqueta sin dos puntos (2026-12-29) Desde 2026-12-30 (prueba): `sheet` es un `<dialog>` modal con título y Cerrar, y `filter` reemplaza a `clearable` (sin ×) |
| `<chint-variant-option>` | `selected`, `unavailable`, `name`, `value` | Alto 58, `radius/lg`, sin sombra (2026-12-21); Selected borde 2 px `border/brand`; Unavailable punteado claro en `border/default`, texto `text/disabled` tachado; no se puede elegir (decisión 2026-12-16). Rol radio, form-associated (`src/base/radio-control.js`) |
| `<chint-variant-selector>` | slots `attribute`, `value`, `control`, `hint`; `show-value`, `show-control`, `show-hint` | «Atributo: Valor» (`role/body` + `role/body-strong`); el valor sigue a la opción elegida. Control: variant/option o field/dropdown |
| `<chint-variant-table-row>` | `type` (header · row), `selected`, slots `code` y `attr-1` a `attr-4`, `show-attr-3`, `show-attr-4` | Alto 48, `role/body-sm`; Selected `bg/brand-subtle`. Row es un radio; Header, `aria-hidden` |
| `<chint-results-toolbar>` | `show-search` + slot `search`, `show-filters`, `filters-count`, `show-applied` + slot `applied`, `show-count` + slot `count`, `show-sort` + slot `sort`, `show-view`, `active-view` | Barra de 03 Resultados, 04 Productos y 05 Descargas (2026-12-23): desde 1024, una sola fila con buscador (todo el ancho que queda), «Ordenar por» (field/dropdown Size=sm con caja, ancho mínimo `layout/card-min`) y selector de vista, todos de 56 (48 por debajo); buscador y orden con borde `border/subtle`. La cantidad (`role/body` en `text/secondary`), si está, va en su fila arriba; sin buscador comparte la fila con el orden. Debajo, los chips. Por debajo de 1024, buscador a todo el ancho y Filtros (button md) a la izquierda con el orden y la vista (solo Tablet) a la derecha. Eventos `chint:filters`, `chint:clear`, `chint:view`. `sort-type="text"`: orden sin caja y vista a 48 (04 Productos, 2026-12-29) Desde 2026-12-30 (prueba): el botón dice siempre «Filtros» (más el contador) y la vista se ve también en Mobile; la usan además 05 Descargas y 08 Blog por debajo de 1024 **`count-below` (2026-12-30):** buscador a todo el ancho, chips y, junto a la lista, cantidad · orden · vista; por debajo de 1024, buscador, Filtros y orden, chips, cantidad y vista. Lo usan 04 Productos, 05 Descargas y 08 Blog |
| `<chint-control-view-switcher>` | `active-view` (list · grid) | Dos `<chint-button-icon>` (Primary activo, Tertiary) sin caja (2026-12-22), a la altura del buscador: md (48) por debajo de 1024 y lg (56) desde 1024 (2026-12-23). `aria-pressed`; evento `change`. `size="md"`: 48 en todos los anchos (2026-12-29) |
| `<chint-product-spec-row>` | slots `label`, `value`, `info` (`<chint-tooltip>`) | Dos columnas (`space/gap/lg`, `space/padding/lg`); apilada en Mobile. Característica `role/body` en `text/tertiary`, valor `role/body-strong`. Rol row |
| `<chint-product-table-header>` | Title (contenido) | `bg/soft`, `role/body-lg`, padding `space/padding/md` · `lg` |
| `<chint-product-spec-group>` | slots `title`, `rows`, `open` | Borde `border/default`, `radius/xl` (2026-12-21); encabezado `bg/soft` (mismo tono que related-group) con título `role/body-lg-strong` y chevron `icon/brand` (acordeón, abierto en la ficha), sin cantidad de datos. Filas en `role="table"` |
| `<chint-product-related-row>` | Title (contenido), slots `detail`, `image`, `pills` (tag/feature, máximo 2), `action-label`; `show-button`, `show-arrow`, `href` | Sin caja ni radio (2026-12-21): solo una línea inferior `border/subtle` que separa cada fila (la última de un grupo sin pie no la lleva, atributo `last` que pone el grupo). El área de clic es solo «Ver» (button Secondary md, el mismo que Descargar de document/row, link con su hover) o la flecha; la fila no es clickeable. Miniatura `size/thumbnail-lg` en `bg/subtle` `radius/sm`; chips en tone accent debajo del nombre (texto `text/primary`, bold) (`space/gap/sm`). Sin imagen: placeholder/image |
| `<chint-product-accessory-block>` | slots `image`, `title` (h2), filas `<chint-product-accessory-row>` | Un accesorio con variantes: imagen `size/thumbnail-lg` × 2,5 a la izquierda en `bg/subtle` (Mobile: `size/thumbnail-lg` junto al título), título `role/heading-3` y filas entre líneas `border/default`, también cuando hay una sola. Sin caja ni acordeón (2026-12-30): las cajas quedan para las tablas de especificaciones |
| `<chint-product-accessory-row>` | slot `code`, contenido (diferencia), `plain`, `href` | Variante de un accesorio: primero la diferencia `role/body` (`plain`: descripción en `text/secondary`), después el código `role/body-sm` en `text/tertiary` y flecha (2026-12-30); toda la fila es un link |
| `<chint-product-see-more>` | Text (contenido), `open` | `<button aria-expanded>` en sin relleno (2026-12-21), `role/body-strong` en `text/link`. Evento `toggle` |
| `<chint-product-group-header>` | Title (contenido), slot `count`, `show-count`, `open` | Acordeón: `role/body-lg-strong`, pastilla `bg/brand` con `role/label-strong` en `text/on-brand`, chevron `icon/brand`. Evento `toggle` |
| `<chint-product-compatibility-link>` | Title (contenido), slots `detail`, `action` (por defecto «Ver ↓»), `image`; `href` | Title `role/body-lg-strong` (como product/related-row); `bg/brand-subtle`, borde `border/brand`, `radius/lg` (2026-12-21). Todo el bloque es un solo `<a>` a la pestaña Compatibilidad. Sin imagen no hay miniatura |
| `<chint-list-check-item>` | Text (contenido) | ✓ decorativo en `text/success`, texto `role/body` en `text/secondary`. Host `role="listitem"` dentro de un `<ul role="list">` |
| `<chint-stat-item>` | Type (card · divider), slots `value`, `label`, `description`; `show-description`, `regular-label` (Label en `role/body`: datos destacados de la ficha, 2026-12-23) | Value `role/body-xl-strong` en `text/brand`. Card `bg/subtle` + `radius/md`; Divider borde izquierdo de 2 `border/subtle`. Toma el ancho de su columna |
| `<chint-section-heading>` | slots `title` (h2 de la página) y `link` (por defecto «Ver todos»), `show-link`, `href`, `target` | Acento `gradient/brand-vertical`; título `role/heading-2` fluido en todas las medidas (sin pasar a heading-3 en Mobile, 2026-12-28); enlace `role/label-lg-strong` en `text/link` con `arrow-up-right`. En Mobile el enlace va debajo (media query) |
| `<chint-faq-item>` | Question (contenido), slot `answer` (Answer), `open` (State Closed · Open) | `<button aria-expanded>` con `role/body-lg-strong` (como los demás encabezados de acordeón), ícono `plus` → `minus` (`icon/md`); respuesta `role/body` en `text/secondary`. Divisor `border/default`. Evento `toggle` |
| `<chint-logo>` | `size` (lg · md), `tone` (default · on-dark) | SVG de Figma sin editar: lg 131 × 31, md 101 × 24; On dark blanco sobre `bg/inverse`. `role="img"`, no es link |
| `<chint-menu-primary>` | Label (contenido), `device` (desktop · mobile), `submenu`, `open`, `current`, `href`, `aria-controls` | Desktop: pastilla de 40–44, `role/body-lg` (Regular) en todos los estados (2026-12-18), padding `space/padding/sm` · `sm-md`, `radius/md`; Hover `bg/subtle`; Open `bg/brand-subtle` + `text/brand` y chevron arriba; Current `text/brand` con indicador sólido `border/brand` de 3 (`TODO` token) pegado al borde inferior del navbar (2026-12-18, como el sitio global; sin cambio de padding). Mobile: `role/body-xl-strong`, padding `space/padding/md`, `radius/lg`; Current con acento `size/accent-sm-*` (como menu/family). Revisión 2026-12-04. `<a>` con href, `<button>` con submenú (`aria-expanded`) |
| `<chint-menu-family>` | Label (contenido), `device` (desktop · mobile), `selected`, `href` | Desktop: `role/body`, padding `space/padding/sm-md` · `md`, `radius/md`; Hover `bg/subtle`; Selected `bg/brand-subtle` + acento `size/accent-sm-*` en `gradient/brand-vertical` + `role/body-strong` en `text/brand` (2026-12-21). Mobile: `role/body-strong`, `radius/lg`, chevron; Pressed `bg/brand-subtle` |
| `<chint-card-family>` | Title (contenido), slots `detail` e `image`, `size` (sm · md), `layout` (trailing · leading), `show-image`, `show-arrow`, `href` | `bg/page`, `radius/xl`; Hover borde `color/border/brand` y título `text/brand`. sm: imagen `size/thumbnail-lg`, `role/body-strong`; md: imagen `size/thumbnail`, `role/body-lg-strong`, borde `border/subtle`. Toda la card es un link |
| `<chint-navbar>` | `<a slot="links">` (Productos con `data-chint-menu="products"`), slots `cta` y `legal`, `home-href`; `openMega()`, `openDrawer()`; evento `chint:search` | `<header>` + `<nav aria-label="Principal">`. Desktop (≥ 1024): logo lg, menu/primary, button/icon Primary md; mega menú con menu/family y card/family sm Leading sobre `bg/subtle` a sangre (2026-12-21; Figma). Buscar (todas las medidas, flujo `406:1261`): panel debajo de la barra con search/bar, hasta 4 search/suggestion en vivo (`src/data/buscar.js`) y search; `results-href`, `product-href`. Mobile y Tablet: `<dialog>` de tres niveles (menu/primary, menu/family, card/family sm Trailing). Fijo arriba (`position: fixed`; el host reserva `layout/navbar-height`); borde inferior `border/default` y `elevation/card` (2026-12-21; antes `border/subtle`). Capa 4. Mega menú y panel de búsqueda con `elevation/overlay` y velo `bg/inverse` a `opacity/scrim` sobre la página (clic cierra). Mega menú de alto según la lista de familias, tope pantalla − `layout/navbar-height`; la columna izquierda no scrollea y las cards de la derecha sí (2026-12-21: panel más bajo, sin scroll a la izquierda) Teclado del mega menú (2026-12-30, prueba): flechas entre familias, → o Enter entra, ← o Esc vuelve; en táctil, el toque elige la familia |
| `<chint-footer>` | slots `description`, `phone`, `column` (título + links) y `bottom`; `data-chint-icon` en los links de redes; `home-href`, `nav-label` | `bg/inverse` con `text/inverse` e `icon/inverse`, logo On dark. Padding `space/padding/4xl` · `xl-2xl` · `layout/gutter`, gap `space/gap/3xl`; columnas con `space/gap/5xl`. Barra inferior con borde `border/subtle` y `role/body-sm`. Desktop en fila, Tablet marca arriba, Mobile apilado |
| `<chint-document-row>` | Title (contenido), slots `meta` y `action-label`; `icon` (datasheet · catalog · manual · certificate · cad), `href`, `target`, `generate` | Único componente de fila de archivo (absorbió a download/row, 2026-12-21). Card `bg/page`, borde `border/default`, `radius/lg`, sin sombra; ícono glass de Descargas (`size/thumbnail`, dibujo simple de `icons-glass-sm.js`, 2026-12-30); título `role/body-lg-strong`, meta `role/body-sm` en `text/secondary`. Acción button Secondary md (la principal es «Generar ficha técnica» del resumen); en Mobile, button/icon Secondary md con `download` |
| `<chint-download-progress>` | Name (contenido), `open`, `state` (working · done · canceled · error), `value`, `max` | Aviso no modal de una descarga larga (ZIP de 05 Descargas): `bg/page`, `radius/lg`, `elevation/overlay`, fijo abajo (capa 3). Barra de progreso, texto y una acción: Cancelar, Reanudar, Reintentar o Guardar de nuevo. Sin Figma (2026-12-30, prueba) |
| `<chint-breadcrumbs>` | un hijo `<a>`/`<span>` por nivel (Levels 2–5), `nav-label` | `<nav><ol>` con un `<li>` por hijo (slots con asignación manual); `role/body-sm`, niveles `text/tertiary`, separador `text/disabled`, actual `text/brand` con `aria-current` |
| `<chint-card-product>` | `layout` (desktop · mobile-1-column · mobile-2-columns), Name (contenido), slots `pills` (`<chint-tag-feature>`), `description`, `image`, `badge`; `show-copy-code`, `show-downloads`, `reserve-pills`, `hide-view`, `href` | `bg/page`, borde `border/subtle`, `radius/xl`, `elevation/card` en reposo (sombra muy suave, 2026-12-21, pedido de 01 Home; reemplaza el estilo de línea del 2026-12-15; en 2 columns sin sombra); hover con borde `border/default` (2026-12-23); `hide-view` sin «Ver producto», la imagen es el link (Destacados de 01 Home); padding `space/padding/md` y gap `space/gap/md` entre bloques (2026-12-23); imagen sobre panel `bg/soft` `radius/lg` con la foto en `multiply`, como product/media (2026-12-23); etiqueta «Nuevo» (slot `badge`, tag/feature `tone="accent"`) arriba a la izquierda cuando el producto tiene `nuevo` (2026-12-28); nombre `role/body-lg-strong`; «Copiar código» con aviso «Copiado»; con `show-code-info`, el código subrayado punteado en `border/brand` abre «Cómo leer el código»; Descargas (button Secondary) emite `chint:downloads`; Ver producto (button Primary) es el link, y la imagen también lleva a la ficha (2026-12-18; link redundante, fuera del tabulado, con la foto al 104 % en hover). 2 columns sin radio, bordes derecho e inferior, padding y gap `space/padding/sm-md` |
| `<chint-code-guide>` | método `show(sku, botón, card)`, `close()` | «Cómo leer el código»: código del producto partido en segmentos con su significado (`src/data/nomenclatura.js`, provisorio). Popover a un costado de la card en Desktop, hoja inferior en Mobile; `bg/page`, `radius/xl`, `elevation/overlay`. Velo alrededor de la card (queda a la vista con su forma). Sin nodo en Figma (`TODO` diseño). Lo abre el código subrayado (`show-code-info`) de card/product |
| `<chint-card-blog-article>` | `type` (video · article), `size` (default · featured), slots `image`, `category`, `type-label`, `title` (h3), `meta`; `href` | Sin línea, `bg/soft` (`bg/page` sobre bandas grises), `radius/xl` (2026-12-28); video con play translúcido, sin filtro (foto realista en grises y neutros, con el azul de marca solo como detalle); portadas de artículo en `bg/accent-subtle`; portadas por tipo (ver su README); media 323:190 (Featured 502:300) con play `size/play`; padding `space/padding/xl` · `lg`; título en bold y del mismo tamaño en los dos tamaños: `role/body-lg-strong-tight` (18/24); tag de familia: píldora como tag/feature con relleno `bg/soft` y borde `border/subtle`, `role/label-strong` en `text/secondary` y mayúsculas por estilo; tag de tipo en `role/label-strong`, `text/muted` y mayúsculas; meta siempre debajo del título; hover con borde `border/brand`. Sin productos relacionados (van dentro del artículo). Video: play directo sobre la portada; título máximo 3 líneas y fecha al pie; hover con borde `border/brand`. Portadas de marca (provisorias). El link del título cubre la card Tag de tipo en `text/tertiary` desde 2026-12-30 (prueba), por contraste AA `layout="horizontal"` (2026-12-30, prueba): fila de la vista Lista del Blog |
| `<chint-modal-product-downloads>` | slots `image`, `name`, `description`, filas `<chint-document-row>`; `show-image`, `open`, `show()`, `close()` | `<dialog>` modal con scrim: centrado de `layout/modal-width`, `radius/xl`, `elevation/overlay`, padding `space/padding/lg`; en Mobile, bottom sheet con handle. Evento `toggle` |
| `<chint-product-related-group>` | slots `title` y `see-more`, filas hijas, `open`, `expanded` | Caja `bg/page` (sin gris, 2026-12-21), borde `border/default`, `radius/xl`. Acordeón con product/group-header; hasta 3 filas y pie product/see-more que expande en el lugar. Cantidad = filas |
| `<chint-section-related-products>` | slots `title` y `link`, `href`, `show-link`, `controls` (bottom · top), `bleed`, cards hijas | Banda `bg/soft` a sangre (2026-12-18), padding vertical `space/section/sm`; section/heading; track en grilla con scroll-snap de 5 · 3 · 1 cards por página (media queries), todas de la misma altura, carousel/dot. Flechas: dos button/icon Primary md juntos, abajo a la derecha junto a los puntos (`bottom`, la ficha) o arriba a la derecha en lugar del link (`top`, 01 Home) `max-dots` limita los puntos (2026-12-29) |
| `<chint-product-summary>` | slots `breadcrumbs`, `image`, `category`, `title` (h1), `summary`, `variants`, `highlights-title` y `highlights`, `actions`; `show-code-info` (link «Cómo leer el código» debajo del nombre, 2026-12-23); `show-copy-code` (botón «Copiar código» junto al nombre, `icon/sm` en `icon/muted`, 2026-12-21) | Dos columnas (`space/gap/3xl`) desde 1024; foto arriba por debajo. Foto: `<chint-product-media>` en el slot `image`, independiente del alto de los datos y sticky debajo del navbar en Desktop. Nombre `role/heading-1`, categoría como text/eyebrow (`role/label-strong` en `text/brand`, mayúsculas; 2026-12-28), resumen `role/body-lg` en `text/secondary`; datos destacados (stat/item Card, ancho del texto con mínimo 2 × `size/thumbnail-lg`) debajo de las variantes (2026-12-23); divisores `border/default` |
| `<chint-product-media>` | `<img>` hijo (Photo), slot `badge` (etiqueta «Nuevo», arriba a la izquierda), `share-title`; `openViewer()` | Panel 1:1 `bg/subtle` (`radius/xl`, padding `space/padding/2xl`) a todo el ancho de la columna, con tope de alto por pantalla; foto entera (`contain`, nunca recortada) en `multiply`; zoom 250 % al costado con `elevation/overlay` (Desktop, hover); Ampliar y Compartir son dos botones blancos de solo ícono, arriba a la derecha del panel; Ampliar (`expand`) abre product/media-viewer (`<dialog>` a pantalla completa en `bg/page`); Compartir (`share-2`) abre un menú (Copiar enlace, Correo, WhatsApp) |
| `<chint-products-page>` | `data-category`, `data-family` (slugs), slots `hero-image`, `title` (h1) y `lead`, `filter-icons`, slots `articles-title` y `articles`, `href-template` | Listado (04 Productos, `8:2`): banner `bg/brand` con foto, onda, breadcrumbs, título `role/display-sm`, y bajada (2026-12-29, sin Figma); columna de navegación y filtros sin caja, con líneas `border/default`, + y −, ícono glass y cerrados salvo Familia o Subfamilia y los elegidos, chips y «Borrar filtros», control/view-switcher, grilla de card/product separadas por líneas, sin caja ni gap (3 · 2 · 2 a sangre), paginación de 24 (sin «Cargar más», 2026-12-23) y banda de videos `bg/subtle`. Mobile y Tablet: un solo panel «Filtros» de dos pantallas, como Macroled: Lista (filter/menu-row por Familia, Subfamilia y cada filtro, con lo elegido) y Detalle (Volver + título; Familia y Subfamilia de elección única con filter/option None, 2026-12-30; filtros con checkbox). results/toolbar con «Ordenar por» sin caja (incluye «Novedades»: los `nuevo` primero). Datos de `src/data/listado.js` 2026-12-30 (prueba): sugerencias en el buscador, como el navbar; cada filtro se deshace con Atrás; sin resultados con sugerencia, familias y asesor **Desde 2026-12-30** el buscador va en results/toolbar (`count-below`) y no en el banner, que queda más bajo |
| `<chint-product-page>` | `data-product` (slug), slot `title` (h1 del CMS), `href-template` | Ficha completa (06 Ficha, `513:2429`): product/summary (con «Especificaciones»: los 3 primeros atributos como stat/item, 2026-12-23), tab/list (pestaña en `?pestana=`; Documentos desde 2 archivos; tab lg, md en Mobile, 2026-12-28) con paneles Especificaciones · Accesorios · Compatibilidad · Documentos, section/related-products. Datos de `src/data/productos.js` |
| `<chint-card-download>` | `media` (image · icon), `icon`, slots `image`, `title` (h3), `description`, `action` (`<chint-button>`) | Card `bg/page`, borde `border/subtle`, `radius/xl`, sin sombra (2026-12-21). Image: imagen arriba; Icon: ícono `icon/brand` sobre `bg/brand-subtle`. Datos con padding `space/padding/lg` y gap `space/gap/xl`; título `role/body-xl-strong`, descripción `role/body` en `text/secondary`; botón al pie (Primary md, flecha o descarga) |
| `<chint-about-page>` | slots `title` (h1), `hero-image`, `lead`, `actions`, `about-heading`, `about-body`, `company-image`, `company-heading`, `company-body`, `company-action`, `milestones`, `articles-heading`, `articles`, `quick-heading`, `quick` | Nosotros (07 Nosotros, rediseño «About» `855:88`): hero (imagen, bajada `role/body-xl` y button lg), Sobre CHINT (card/family md por categoría, desde `src/data/familias.js`, sin detalle ni imagen) sobre `bg/subtle`, Coresa Group (imagen + intro + stat/item), blog (card/blog-article) sobre `bg/subtle` y Accesos rápidos (card/download). 3 · 2 · 1 columnas |
| `<chint-downloads-page>` | slots `hero-image`, `title` (h1), `lead`, `families-heading`, `families-empty-heading`, `faq-heading`, `faq-body`, `faq-link`, `faq`, `cta` (`<chint-cta-contact>`); `href-template`, `contact-href`, `results-href` | Descargas (05 Descargas, propuesta Unificada `493:348`): encabezado con foto, velo `bg/brand` y onda de marca, título `role/heading-1` en `text/inverse`, padding vertical `space/padding/5xl`, y search/bar md. Estado por URL: inicial (download-tile horizontal de catálogo y lista de productos, «Explorá por tipo de documento» con seis tipos, carrusel «Explorá por familia» y faq/item), con resultados y sin resultados. **Portada** (2026-12-30) como el banner de 04 Productos en cada tipo de documento, en cada familia y en «Todos los documentos» (breadcrumbs, h1 con ese nombre y bajada). Con resultados (2026-12-29): filtros en columna; líneas `border/default` entre bloques; sin «Ordenar por»; filas con «Ver descargas» → modal/product-downloads o «Descargar ficha», y «Descargar todas las fichas» (ZIP) con tipo y familia o búsqueda. Sin resultados: aviso con «¿Quisiste decir …?». cta/contact en los tres. Datos de `src/data/descargas.js` **Filtros desde 2026-12-30:** los de 04 Productos y 08 Blog (filter/group con + y − e ícono glass, filter/option None; en Mobile y Tablet, botón Filtros, chips y filter/drawer en Lista y Detalle); reemplazan a los desplegables del 2026-12-29. **Filas desde 2026-12-29:** filas separadas solo por línea **2026-12-30 (prueba):** el buscador muestra sugerencias como el navbar (search/results) y busca en todas las familias con Enter; el ZIP muestra su avance en download-progress **Desde 2026-12-30**, con resultados, el buscador va en results/toolbar (`count-below`) a todo el ancho, con chips también en Desktop; debajo, cantidad y «Descargar todo». La portada nombra todo lo elegido («Fichas técnicas de Comando motor», «Resultados para «nxc» en …») y reemplaza al título de la lista. Solo «sin resultados» va sin foto |
| `<chint-search-results-heading>` | slots `title` (h1) y `description`, `show-description` | Título `role/heading-2` en `text/primary`, descripción `role/body` en `text/secondary`, gap `space/gap/sm-md` |
| `<chint-cta-contact>` | slots `title` (h2), `text`, `action` (`<chint-button>`), `layout` (horizontal · vertical) | Card `bg/subtle`, `radius/xl` (2026-12-21), padding `space/padding/xl-2xl` · `xl`, gap `space/gap/lg`; título `role/heading-3`, texto `role/body-xl` en `text/secondary`. Vertical en Mobile (media query), botón a todo el ancho. Set en la página 03 (propuesta) |
| `<chint-home-page>` | `href-template`; slots `title` (h1 oculto), `slides`, `featured-heading`, `categories-heading`, `about-image`, `about-eyebrow`, `about-title`, `about-body`, `about-action`, `about-stats`, `articles-heading`, `articles`, `downloads-heading`, `downloads`, `faq-heading`, `faq-body`, `faq-link`, `faq`, `newsletter-image`, `newsletter-title`, `newsletter-text` | 01 Home (`577:1679`; alto del hero según `1686:2836`): hero (carrusel de imágenes con carousel/arrow y carousel/dot, avance automático cada 5 s, 2026-12-21), Destacados (section/related-products sobre `bg/page`, sin «Ver todos» y con las flechas arriba, 2026-12-18; título `size="lg"` como las líneas, carrusel automático y cards sin «Ver producto», 2026-12-21), Soluciones (prueba 2026-12-22, sin Figma: tres paneles Hogar · Industria · Automatización; hover ensancha el panel y muestra macrofamilias, lista pendiente), Categorías («Nuestras líneas destacadas», `<chint-bento-categories>` con Riel DIN destacada, 2026-12-23; debajo de Soluciones, 2026-12-28), Sobre CHINT (prueba, sin Figma: texto, botón y tres stat/item Divider `size="lg"` en fila, con `<chint-world-map>` al costado, 2026-12-23), Descargas (tres `<chint-download-tile>`, prueba 2026-12-23), Blog (card/blog-article), faq/item y Newsletter (velo `bg/brand`, email + button Secondary, destino `TODO` en `src/config.js`). Destacados: productos con `destacado`, en ese orden. Datos de `src/data/productos.js` y `src/data/familias.js` |
| `<chint-contact-page>` | slots `hero-image`, `title` (h1), `lead`, `types` (un h2 por tipo, con `data-chint-type` y `data-chint-icon`) y `descriptions`, `endpoint`, `phone` | 09 Contacto, rediseño 2026-12-30 sin Figma. Portada con foto (la única de la página), velo `bg/brand`, onda y migas, debajo del navbar en cápsula; h1 `role/heading-1` y bajada `role/body-lg` en `text/inverse` (centrados; en Mobile, a la izquierda). Tarjeta de tipos (`radius/xl`, `elevation/overlay`) montada `space/section/sm` sobre la portada, con una tab/choice `glass` por h2 (`?tipo=`; Vertical por debajo de 1024, 2 × 2 en Mobile). Tarjeta del formulario (`border/default`, `radius/xl`): a la izquierda accent, h2 `role/heading-2`, descripción y nota, sin quedar fijas al desplazar; a la derecha los campos del sitio actual (field/text, field/dropdown con buscador y field/file), en gris plano, etiquetas `role/body-strong` en `text/primary`, dos por fila desde 768. Button Primary lg con `loading`; la confirmación reemplaza al formulario; si falla, aviso con `phone`. Validación, honeypot; JSON sin archivo, multipart con archivo, a `config.contactEndpoint` (`TODO`) |
| `<chint-article-step>` | Number (slot `number`), Title (contenido), slot `description` | Número `role/label-lg-strong` en `text/inverse` sobre círculo `bg/inverse`; título `role/body-strong`, descripción `role/body` en `text/secondary`, gap `space/gap/md-lg`. `role="listitem"` dentro de un `<ol role="list">` |
| `<chint-callout-info>` | Title (contenido), slot `text` | `bg/subtle`, `radius/lg`, padding `space/padding/lg`, ícono `info` `icon/lg`; título `role/body-strong`, texto `role/body`. `role="note"` |
| `<chint-product-mini-card>` | Name (contenido), slots `image` y `link`; `href`, `target` | Foto `size/thumbnail-lg` sobre `bg/subtle` `radius/md`; nombre `role/body-sm-strong`, link `role/label-lg`. Toda la card es un `<a>` |
| `<chint-cta-advisor>` | slots `title`, `text`, `action` (`<chint-button tone="on-dark">`) | `bg/brand-pressed`, `radius/xl`, padding `space/padding/xl-2xl` · `lg`; título `role/body-xl-strong` y texto `role/body-sm` en `text/inverse` |
| `<chint-article-toc-item>` | Label (contenido), `href`, `active` (State) | Indicador `border/strong` × `size/accent-sm-height`: `border/strong` (Default) o `gradient/brand-vertical` (Active, `aria-current="location"`); `role/body-sm` en `text/secondary` → `role/body-sm-strong` en `text/primary` |
| `<chint-blog-page>` | slots `hero-image`, `title` (h1), `lead`, `posts` (card/blog-article con `data-chint-type`, `data-chint-family`, `data-chint-featured`), `families-heading`, `families-lead` | 08 Blog (`1234:32179`): portada como el banner de 04 Productos (foto, h1 `role/display-sm` y bajada; 2026-12-30), columna de filtros (filter/group con + y − e ícono glass, filter/option None: Tipo de contenido y Familia, con cantidades), grilla (los 2 destacados Featured están apagados con `DESTACAR = false`, 2026-12-22; decisión pendiente) 3 · 2 · 1 de a 9 con «Ver más», «Explorar por familia» (section/heading y card/family md Leading) sobre `bg/subtle`. Por debajo de 1024, botón Filtros (Secondary md) con filter/drawer; en Mobile, buscador Compact como 04 Productos y 05 Descargas (2026-12-30). Estado en `?tipo=`, `?familia=`, `?q=` 2026-12-30 (prueba): sugerencias en el buscador, como el navbar; cantidad de publicaciones, contador y chips en Filtros por debajo de 1024 Vista grilla o lista por debajo de 1024 **Desde 2026-12-30** el buscador va en results/toolbar (`count-below`) a todo el ancho, con chips también en Desktop, y la portada (título, bajada y migas) sigue los filtros («Videos sobre Comando motor») |
| `<chint-article-page>` | slots de encabezado (`title` h1, `category`, `type`, `meta`, autor), `media`, `duration`, `caption`, `body`, `products-label`, `products`, `cta`, `related-*`; `video-href` | Detalle de artículo o video, la misma página (08 Blog; 2026-12-22): encabezado claro con `role/heading-1` y Compartir (un botón de ícono que abre un menú de 3 opciones, como product/media); debajo, dos columnas: contenido (media 16:9 `radius/xl`, slots `summary-title` y `summary` «En resumen» en `bg/subtle` para quien no quiere ver o leer todo, cuerpo `role/body-lg` con h2 `role/heading-3`) y sidebar fija debajo del navbar al desplazar desde 1024, siempre arriba, con scroll interno sin barra que acompaña al de la página y llega al final cuando termina el contenido (índice article/toc-item con scroll spy, product/mini-card y cta/advisor); relacionados (section/heading con «Ver todo el blog») sobre `bg/soft` |

### Accesorios

- Un **accesorio** es otro producto del catálogo vinculado a un producto. Reemplaza al término «despiece» en todo el sitio (textos, nombres de componentes, campos y código).
- No hay vista explotada ni lista de piezas.
- En la ficha, los accesorios van en una lista plana, todos a la vista: un bloque por producto (product/accessory-block), sin cajas, acordeón ni «Ver los N…» (2026-12-30). Compatibilidad usa la misma lista: un bloque por familia y línea y una fila por cantidad de polos (2026-12-30); product/related-group queda para los relacionados del buscador y Descargas, con **un máximo de 3 filas** y el pie «Ver los N…» (product/see-more). Los productos relacionados van en un carrusel (section/related-products).
- Cada accesorio usa la misma card de producto y lleva a su ficha.
- **Grupos:** los accesorios se agrupan por tipo (lista cerrada, campo `Grupo_accesorio`) y la compatibilidad por familia. Cada fila lleva como máximo **2 chips** (tag/feature, junto al nombre) con lo que la diferencia dentro del grupo, por ejemplo Lateral · Frontal; lo que comparten todas las filas no se muestra.
- **Compatibilidad por serie:** una fila por serie (grupo de variantes), no una por SKU; lleva a la ficha de la primera variante. Planilla y Typesense: `docs/decisiones.md` (2026-12-01).

### Descargas

- La página Descargas muestra **solo cards de producto**: buscador en el encabezado, «Explorá por familia» y, con búsqueda o familia, el listado como 04 Productos (filtro Familia, card/product). Al elegir una, se abre un **modal con todas las descargas** de ese producto. Así se evita una lista infinita de documentos (decisiones 2026-12-02).
- No hay página de despieces: quedó unificada con Descargas.
- El modal es un `<dialog>` con `showModal()`, con scrim, cierre con Esc y foco atrapado; la página de atrás no se desplaza.
- `TODO` (diseño/datos): tipos de archivo (catálogo, ficha técnica, manual, certificados…), cómo se agrupan en el modal y si incluye los archivos de los accesorios.

### Reutilización

- **Botones:** un solo button con Type. El ícono usa el color del texto (`currentColor`).
- **Íconos:** Lucide, desde `src/base/icons.js`, trazo en `currentColor` (AGENTS.md · Íconos). Están todos los de la página 00 Componentes salvo los «Suggested» (se suman cuando un componente los usa). Los íconos propios que no existen en Lucide (por ahora `info-filled`, el estado Active de `icon/info`; `placeholder-image`, de `placeholder/image`, y `file-pdf`, el ícono de archivo de document/row) se exportan como SVG de Figma y se dibujan con relleno. Los logos de redes (`social-instagram`, `social-youtube`, `social-linkedin`, `social-facebook`, de `icon/social/*`) también salen de Figma, con trazo en `currentColor` en su grilla de 20.
- **Botón o link:** `src/base/action-element.js` arma el elemento interno de button y button/icon: `<a>` si hay `href`, `<button>` si no.
- **Cards:** todas claras. Toman el ancho de su columna (FILL); no se pisa el tamaño en la instancia.
- **Portadas y migas (2026-12-30):** todas las páginas menos 01 Home llevan breadcrumbs, siempre desde «Inicio». Sobre portada, en `text/inverse` (`src/components/breadcrumbs/hero-crumbs.js`; las arma el componente). En Mobile, migas, título y bajada van a la izquierda, aunque en Desktop la portada sea centrada (05 Descargas, 07 Nosotros, 09 Contacto), y los títulos de sección usan `role/heading-2`, salvo section/heading lg en 01 Home.
- **Páginas:** `src/base/page.js` da a cada `<chint-*-page>` el alto mínimo (pantalla menos `layout/navbar-height`, para que el footer no suba) y las piezas del esqueleto de carga (migas, título, filtros, barra de resultados, pestañas, cards, resumen de ficha y especificaciones, en `bg/muted`), que cada página arma con su propio layout (decisiones 2026-12-04).
- **Desplegables:** un solo disclosure base en código: `src/base/disclosure.js` (disparador con `aria-expanded` y `ariaControlsElements`, panel con `hidden`). Lo usa `<chint-filter-group>`.
- **Cantidades variables:** en Figma se ocultan las que sobran; en código la cantidad es libre (salvo el tope de 3 filas de accesorios y relacionados).

### Overlays

- Sombra: `elevation/overlay`.
- Scrim: `color/bg/inverse` a `opacity/scrim`, detrás de lo que se abre encima (`::backdrop` de los `<dialog>`).
- Modal de descargas: centrado de `layout/modal-width` en Desktop y Tablet; bottom sheet con handle en Mobile (set `modal/product-downloads`, Anexo A).

---

## 9. Accesibilidad

- Contraste mínimo AA: 4.5 para texto normal y 3 para texto grande. Revisar en especial el texto sobre el color de marca y sobre `color/bg/inverse`. Sobre `color/bg/accent` va `color/text/on-accent` (oscuro): el blanco no da contraste.
- Foco visible en todo elemento interactivo. Área táctil mínima 24 × 24 px.
- Inputs con `<label>` siempre (con `aria-label` si no se muestra); error con `aria-invalid` y mensaje.
- Desplegables con `aria-expanded`; tabs con `role="tablist"`, `role="tab"` y `aria-selected`.
- Avisos para lectores de pantalla (`aria-live`): la región está siempre en la página y vacía, y solo cambia su texto.
- Los íconos decorativos llevan `aria-hidden="true"`; un botón solo con ícono lleva `aria-label`.

---

## 10. Hacer / Evitar

- **Hacer:** usar solo Semantic; reutilizar un componente antes de crear uno; documentar cada componente y variante en Storybook; revisar en Desktop y Mobile; leer los tokens desde Figma por MCP; usar slots; preferir valores fluidos (`clamp()`) a escalones.
- **Evitar:** construir sin un pedido claro de variantes, estados y datos; hex, px o rem a mano; Primitives en componentes; cards oscuras; modo oscuro de página; otra familia tipográfica que no sea CHINTinno; cambiar el peso en hover; que el foco cambie el tamaño; inventar tokens, estados o campos de datos; spanglish en nombres de Figma o de código; la palabra «despiece».

---

## 11. Cómo agregar algo nuevo

1. **Token semántico:** se propone al equipo → se crea en Semantic de Figma con descripción → export por MCP a `tokens/figma/` → `npm run tokens:import` → `npm run tokens` → se documenta acá.
2. **Componente:** primero se revisa si uno existente lo cubre con una variante o propiedad. Si no: se pide con sus variantes, estados y datos → la IA lo construye en `src/components/<nombre>/` con solo tokens semánticos → se documenta en su story de Storybook → se suma al Anexo A (con su node id si tiene set en Figma).
3. **Si algo no está definido:** no se inventa. `TODO`, se suma a §12 y se avisa al equipo.

---

## 12. Pendientes conocidos

> Desde 2026-12-30 en Figma solo se trabajan los tokens: lo que abajo diga «sin reflejar en Figma», «falta dibujarlo» o «falta el nodo» de componentes y páginas ya no es un pendiente. Siguen vigentes los de variables y estilos.

- Figma: instalar CHINTinno (hoy no está disponible en el archivo), cambiar `font/family/sans` de Inter a CHINTinno, pasar los estilos `role/*` a CHINTinno y definir el fallback (§6).
- Figma: roles de la página 00 Tokens que no existen como estilos (§6).
- Figma: poner letterSpacing 0 en los estilos role/* y borrar el override `textStyles.letterSpacing` de `tokens/overrides.json` (§6, 2026-12-21).
- Trazo de `icon/xl` y `icon/2xl`.
- Tokens de movimiento. Hoy, con valores escritos a mano en el CSS (audit 2026-12-23): disclosure, pagination/item, button, button/icon, chip/filter, variant/option, el panel de filter/drawer (entrada 320 ms y salida 240 ms) y, desde 2026-12-28, la entrada de modal/product-downloads, code-guide, tooltip, el menú de field/dropdown, el menú Compartir y el visor de product/media, y las filas que agrega «Ver los N…» de product/related-group.
- Tipografía: `role/body-sm` con interlineado 20 cuando los controles que lo usan (button md y sm, tab sm) tengan un rol de etiqueta o un alto fijo (§6). Token de tracking para mayúsculas (hoy +6 % solo en la capa de text/eyebrow).
- Grosor del anillo de foco: la variante Focus del button dibuja 2 px pegado al borde; el token `border/focus` vale 1 y la regla de código lo separa 2 px.
- button: Size=sm con padding y estilo de texto distintos según el estado; ícono de Tertiary Pressed enlazado a `bg/brand-hover`; Tertiary On dark Pressed en `text/disabled` al 80 %.
- button/icon: la descripción nombra un estado Open que el set no tiene (en código usa el aspecto de Pressed); Disabled de Secondary y Tertiary igual a Default. Primary Disabled en código es el botón de Default al 40 % (`opacity/disabled`, 2026-12-18); Figma sigue con fondo `bg/muted`: reflejar y actualizar la descripción de `opacity/disabled`.
- footer: logo lg en Mobile (la descripción del logo pide md); links sin Hover; URLs de redes.
- chip/filter: Selected hover (#DCE6FD, brand/100) y Disabled (#FAFAFA, #B8B8B8) en hex sin semántico; borde de Hover en el primitivo `neutral/700`; Size sm igual a md.
- control/checkbox y control/radio: bordes de 1,5 px y anillo de 5 px sin token; área táctil de 20 px (checkbox) y 16 px (radio).
- pagination/item: Focus de 2 px pegado.
- tab: padding de 14 y gap de 6 sin semánticos; Active 2 px más alto que Default. Grosores de indicador sin token (2026-12-18): 3 en la página actual de menu/primary (`border/strong` × 1,5) y 4 en tab (`border/strong` × 2); crear dos tokens de borde para indicadores (se usa `border/strong` × 2) y sin reflejar en Figma; tab lg en `role/body-xl-strong` también en Default y con padding lateral `space/padding/lg` (Figma `role/body-xl`, sin padding lateral); menu/primary Desktop en `role/body-lg` (Figma `role/body`). tab/list: gap en el primitivo `space/32`.
- filter/option: padding vertical en el primitivo `space/5`; None a 40 con padding 8 · 16 y `radius/md` en código (2026-12-18); Figma sigue con alto fijo de 34. filter/group: gap entre opciones en el primitivo `space/6`.
- filter/drawer: ancho de 400 en Tablet sin token (se usa `layout/measure`).
- field/dropdown: gap de 6 sin token; sin Hover, Focus ni Disabled del control. dropdown/option: Focus de 2 px pegado.
- variant/option: ancho mínimo de 72 sin token. variant/table-row: columna del código de 220 sin token; sin variante Mobile.
- product/spec-row y product/spec-group: padding vertical de 14 y gap de 10 sin token. product/table-header: confirmar si sigue haciendo falta (spec-group tiene su propio encabezado).
- tooltip: padding horizontal de 14, flecha de 14 × 7 y offset de 19 sin token; ancho máximo de 280 sin token (en Mobile hoy queda en 160).
- carousel/arrow: sin Hover, Pressed ni Disabled.
- search/bar: Show scope sin comportamiento definido.
- card/product: panel `bg/soft` de la imagen, espaciado parejo y chip «Nuevo» (slot `badge`) sin reflejar en Figma; falta el dato de la base que diga qué producto es nuevo (2026-12-23). El set no tiene aplicado `elevation/card` (el código la usa en reposo desde 2026-12-21, como pide la descripción del token); gap entre pills en el primitivo `space/4`; alto de imagen de 160 (1 column) y 140 (2 columns) sin token; la descripción dice que Mobile va sin borde ni radio pero la variante 1 column los tiene.
- product/related-group: padding y gap de las filas en el primitivo `space/8`.
- section/related-products y product/summary: paddings verticales sin variable enlazada en Figma (las variantes no tienen modo propio; valores fijos 48 · 32 · 24 que coinciden con `space/section/padding-*`) y gap de 32 fijo sin variable.
- Ficha: paneles de pestañas en 48 · 32 · 24 sin variable enlazada en Figma (coinciden con `space/section/padding-*`); padding de la barra de pestañas (24) sin variable; accesorios divididos en Repuestos · Accesorios · Complementos sin dato en la base; textos de tooltip de especificaciones (hoy un borrador provisorio en `src/data/ayudas-especificaciones.js`, a revisar por el equipo).
- breadcrumbs: sin Hover.
- navbar: padding lateral de 24 del drawer en Tablet (en código `space/padding/xl`, fluido). Panel de búsqueda con velo solo en código (02 Mega menu muestra el velo del mega menú). Mega menú 2026-12-21: más contraste (`bg/subtle`, borde `border/default`, Selected con `bg/brand-subtle`, más aire en las familias); Figma sin reflejar salvo el gris `bg/subtle`, que ya está en 02 Mega menu.
- product/media: tokens de movimiento del zoom; factor de zoom (250 %) y tope de alto de la foto a confirmar.
- Mega menú: nombres visibles de familias y su imagen no están en la base (provisorio en `src/data/`); URLs de redes del drawer.
- Buscador (flujo 406:1261): URL de la página de resultados (provisoria `/productos?q=…`); búsquedas frecuentes cuando haya datos.
- Ratios de imagen.
- «Cómo leer el código» (2026-12-15, presentación 2026-12-17): `<chint-code-guide>` y el código subrayado de card/product (`show-code-info`) sin nodo en Figma; textos provisorios del PDF de la lista de precios (con errores) a revisar por el equipo; ubicación definitiva de las definiciones (repo o Typesense con `serie`); falta la franja en la ficha. results/toolbar a 56 desde 1024 sin reflejar en Figma (hoy 48).
- Gris de controles y campos (2026-12-18): campos de formulario de 09 Contacto (`fill` de field/dropdown, sin propiedad en Figma) en `color/bg/subtle` (`--chint-field-fill`); desde 2026-12-22 es el único gris de `fill` (los controles de results/toolbar ya no lo usan: desde 2026-12-23 el orden es Size=sm blanco con borde `border/subtle` y la vista son dos botones sin caja). Todo con tokens existentes. Figma sin reflejar: search/bar (Size=sm blanca y elevada, lupa, hover y foco), field/text y field/dropdown en gris, card/product sin `elevation/card`.
- Filtros según la búsqueda en todo el sitio (hoy solo cambian los conteos) y normalización de valores de filtros duplicados por formato (`/` vs `-`, VCA vs VC); ver decisiones 2026-12-09.
- Typesense (conectado el 2026-12-03, colección `chint_productos`, `src/data/README.md`): cargar `agrupar_como`, `serie`, `grupo_accesorio` y `compatible_con` (están vacíos; los accesorios siguen saliendo de `accesorios-inferidos.json` y las variantes se infieren por familia y tipo); faltan campos para descargas además de la ficha técnica, grupo de cada característica, relacionados, nombre comercial, resumen, nombre visible e imagen de categorías y familias. Fuente maestra que alimenta Typesense. `url_web` reservado para la URL de la ficha del CMS.
- 04 Productos con Typesense: en las familias `tipo_subfamilia` = «Categoría», los filtros de atributos tendrían que aparecer después de elegir el «Tipo de producto», pero `<chint-products-page>` arma los grupos de filtros una vez por listado. Hoy se muestran desde el principio (los de alguno de los tipos). Falta que el componente rearme los grupos al cambiar el tipo.
- Estructura de URL de la ficha (`docs/urls.md`).
- Configurar el webhook de n8n del formulario de contacto y el destino del newsletter de 01 Home.
- Contenido y agrupación del modal de descargas.
- Estado de carga de las páginas: en código, esqueleto provisorio (`src/base/page.js`, decisiones 2026-12-04); falta dibujarlo en Figma.
- 04 Productos: «Cargar más» quitado y «Mostrando N de T productos» debajo del título (2026-12-23); vista Lista sin diseño (en código, filas de product/related-row provisorias); «Ver más (n)» de los filtros dibujado a mano en Figma (1220:5111, texto suelto en vez de button Tertiary; en código es un button Tertiary dentro de filter/group con `max-options`) y sin aplicar en el detalle del panel de Tablet y Mobile; filtros por la regla de Typesense (≥ 2 valores y cargados en ≥ 50 % del nivel) también en Productos y en cada categoría, lo que en Productos muestra Corriente con 159 valores; nombres visibles de filtros y valores (hoy los de la base, por ejemplo «Tension» sin tilde); columna lateral de 250 sin token (se usa `size/menu-column`); ancho de «Ordenar por» (300 · 216) sin token; fuente de datos de la banda de videos y notas.
- 04 Productos y 06 Ficha (2026-12-23), sin reflejar en Figma: pagination/item como button md (48; Figma 40), filter/group con buscador (`show-search`) y Hover del encabezado, Familia sin fondo con borde `border/subtle`, «Mostrando N de T productos» debajo del título, results/toolbar en una fila con «Ordenar por» Size=sm (ancho mínimo sin token: se usa `layout/card-min`), search/bar sm y field/dropdown sm con borde `border/subtle`, control/view-switcher a 48 · 56, hover de card/product (`border/default` + `elevation/card`), datos destacados «Especificaciones» y «Cómo leer el código» como link en product/summary. Movimiento (fundido de disclosure, pressed de pagination/item) con valores escritos a mano hasta que haya tokens.
- 04 Productos (2026-12-29), sin reflejar en Figma: banner con buscador, filtros sin caja con + y − e íconos glass (`src/base/icons-glass-sm.js`), «Ordenar por» sin caja y grilla con líneas. Falta la foto y la bajada de cada familia (hoy una foto provisoria).
- button: contador (Show counter) con padding de 5 y mínimo de 18 sin token.
- card/download: el set sigue en Inter y sus textos sin estilo `role/*` (en código `role/body-xl-strong` y `role/body`); descripción en `text/primary` al 80 % (en código `text/secondary`); gap de 8 escrito a mano; alto de la media (260 · 200) e ícono de 48 sin token (en código proporción con `aspect-ratio` e `icon/2xl`).
- 07 Nosotros: el hero no tiene título visible (el h1 va oculto a la vista); «Desde el blog» falta en el frame Desktop · 1440 y sus cards están dibujadas a mano (en código card/blog-article); fuente de datos del blog; imagen de cada categoría en la base; alto de las imágenes sin token (proporciones por frame); gap de 24 de los hitos escrito a mano; URL de Coresa Group; «N publicaciones» de las card/family no se muestra (decisión del equipo, 2026-12-02).
- 05 Descargas: el estado con resultados está dibujado a mano (filtros y «Fila de producto — descargas» sin componentes; en código, el patrón de 04 Productos); filtros por tipo de documento, formato e idioma sin datos; preguntas frecuentes dibujadas a mano y sin respuestas; «Cruce — Accesorios» sin página de destino; imagen de cada familia; velo del encabezado al 55 % sin semántico propio (se usa `opacity/scrim`), ancho de 960 del buscador, radio de 6 del aviso, gap de 6 de las ideas y paddings del encabezado sin token.
- 03 Buscador y resultados: el filtro «Macrofamilia» con «Todos» (en código «Familia», sin «Todos»); dropdown «Todos los contenidos» con opciones de relleno (en código «Ordenar por»); banda «Videos sobre …» en caja `bg/brand-subtle` (en código la banda de 04 Productos) y fuente de los videos según lo buscado; frame Mobile sin filtros ni pestañas; sin frame para la página sin búsqueda; «Relacionados» con accesorios inferidos (provisorio); imagen de cada familia en «Buscá por familia». search/results-heading: gap en el primitivo `space/12`.
- cta/contact: el set está en la página 03 (propuesta), falta pasarlo a 00 Componentes; padding 40 · 32 y radio de 6 sin token.
- 01 Home: hero/slide, hero/flecha y hero/punto fuera de 00 Componentes (en código carousel/arrow y carousel/dot); sin frames Mobile ni Tablet; cards de Destacados dibujadas a mano con «Descargas» y «Producto» (en código card/product solo con «Ver producto»); botón «Conocé más» stand-in y fuente CHINTinno Sans en el banner; velo del banner (negro 72 → 35 → 0 %) y del newsletter (azul al 88 %), filete de 7 en #50c8ff, campo email de 380 × 46 con radio 6 y alturas del hero (547, frame Home — Desktop 2562) y del banner (400) sin token; mensajes del newsletter sin diseño; cards de Descargas con imagen placeholder (en código Media=Icon). Datos: imagen de cada categoría, URL del catálogo general, respuestas de las preguntas frecuentes y destino del newsletter. Prueba 2026-12-22: sección Soluciones (Hogar, Industria, Automatización) sin nodo en Figma; faltan las macrofamilias de cada panel, las fotos y las bajadas. Prueba 2026-12-22: Sobre CHINT deja el banner y pasa a imagen al costado con tres datos; falta el nodo en Figma y la foto definitiva.
- card/category: alto de imagen de 200 sin token; sin Hover.
- 09 Contacto (rediseño 2026-12-30): íconos glass `briefcase` y `users` provisorios; duración del giro de button `loading` sin token; prueba en teléfono real y con lector de pantalla.
- 09 Contacto: los campos de texto y desplegables van en gris plano (sin borde ni sombra, hover y foco con `border/brand-soft`) y Figma los dibuja con `border/control` y `elevation/card`: reflejar el cambio; field/dropdown dentro del formulario con etiqueta `role/body-sm` (como field/text Size=sm) pisada en la instancia: el set Size=sm usa `border/default` sin sombra y etiqueta `role/body`; foto del encabezado (en la demo, el skyline extendido con su color de cielo, `demo/assets/contacto/hero.jpg`) a reemplazar por una propia, alta y de al menos 2400 px de ancho; Garantía y Trabajá con nosotros no entran en 1440 × 900 (zona del archivo); textos nuevos de la propuesta `1628:6050` a revisar (bajada, descripciones —la de Consultas Comerciales no está en Figma—, placeholders, ayudas y mensajes); punteado de field/file sin token; aviso de envío sin componente; field/text y field/file dentro de `<chint-contact-page>` hasta que otro componente los use; reCAPTCHA de la captura sin definir (en código, honeypot); qué campos son obligatorios (hoy todos); destino del envío (webhook de n8n, con archivos).
- 08 Blog (`1234:32179`): fuente de datos del blog (en la demo, cards escritas en `demo/blog.html` y `demo/articulo.html`); frames y sets de «Componentes — Blog» pasados a variables, estilos `role/*`, section/heading y button el 2026-12-04 (el diagrama del artículo queda como ilustración de contenido); sin token: columna de filtros de 272 (se usa `size/menu-column`), bajada de 560, paddings de 56 y 120, círculo de article/step de 36, foto de product/mini-card de 72, radio 20 y padding 32 · 24 de cta/advisor, padding de 6 de article/toc-item, play de 90, título de 1000 y contenido de 880; en Mobile, el link «Ver todo el blog» de section/heading queda entre el título y la bajada; reproductor del video (en código, link al video); sidebar fija al desplazar; el buscador de la columna con sombra (search/bar) donde Figma no la tiene; URL del detalle (provisoria `/blog/<publicación>`).
- 05 Descargas y filtros (2026-12-29), sin reflejar en Figma: field/dropdown `filter`, `type="chip"`, `searchable`, `sheet` y filas de resultados. Token de texto para el filtro sin elegir (#6e6e6e; hoy `color/icon/muted`): proponer `color/text/placeholder` → `neutral/600`. Desde 2026-12-30 Descargas usa los filtros de Productos y Blog: `filter`, `type="chip"` y `sheet` de field/dropdown quedan sin uso en las páginas.
- 08 Blog y 05 Descargas (2026-12-30): bajadas de la portada según los filtros, provisorias (equipo).
- 2026-12-30: `<chint-download-progress>` usa valores escritos a mano para el alto de la barra y el movimiento (sin token). `text/muted` queda sin uso en el tag de tipo del blog.

---

## Anexo A. Inventario de componentes

Sets de la página **00 Componentes** (`414:899`). Link: `https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=` + nodo (con guion en lugar de dos puntos). Las propiedades se completan al construir cada uno; mientras tanto, mandan las del set en Figma.

| Componente | Nodo | Sección | Propiedades |
| --- | --- | --- | --- |
| Íconos (Navigation, Actions, Contact and social, Other) | `953:537` · `953:538` · `953:539` · `953:540` | 1 · Fundamentos | |
| accent | `421:2476` | 1 · Fundamentos | |
| navbar | `395:147` | 2 · Navegación | Size (Desktop · Desktop XL · Wide · Tablet · Mobile) · **construido** (`<chint-navbar>`, con el mega menú y el drawer de 02 Mega menu) |
| logo | `836:217` | 2 · Navegación | Size (lg · md), Tone (Default · On dark) · **construido** (`<chint-logo>`) |
| menu/primary | `804:1284` | 2 · Navegación | Label, Submenu, Device (Desktop · Mobile), State (Default · Hover · Focus · Pressed · Open · Current page) · **construido** (`<chint-menu-primary>`) |
| menu/family | `682:628` | 2 · Navegación | Label, Device (Desktop · Mobile), State (Default · Selected · Pressed) · **construido** (`<chint-menu-family>`) |
| footer | `414:1837` | 2 · Navegación | Size (Desktop · Tablet · Mobile) · **construido** (`<chint-footer>`) |
| tab · tab/list | `520:124` · `1178:15242` | 2 · Navegación | tab: Size (md · sm · lg), State (Default · Active), Label, Count, Show count · tab/list: slot Tabs · **construidos** (`<chint-tab>`, `<chint-tab-list>`) |
| tab/choice · card/choice | `1639:5132` · `1634:5138` | 6 · Cards y bloques | tab/choice: Label, Icon (swap), State (Default · Hover · Selected), Layout (Horizontal · Vertical) · **construido** (`<chint-tab-choice>`; lo usaba la dirección D de 09 Contacto, hoy sin uso en páginas) · card/choice: Title, Description, Show description, Icon (swap), State (Default · Hover · Selected) · no construido (dirección B de 09 Contacto, no elegida) |
| breadcrumbs | `859:756` | 2 · Navegación | Levels (2 · 3 · 4 · 5), Level 1–4, Current · **construido** (`<chint-breadcrumbs>`) |
| pagination/item · pagination | `1119:3502` · `1119:3503` | 2 · Navegación | Type (Prev · Next · Page · Ellipsis), State (Default · Hover · Focus · Disabled · Current), Number, Show label · **construidos** (`<chint-pagination-item>`, `<chint-pagination>`) |
| button | `414:908` | 3 · Acciones | Type (Primary · Secondary · Tertiary), Tone (Default · On dark), Size (sm · md · lg), State (Default · Hover · Pressed · Focus · Disabled), Label, Show text, Show left icon, Left icon, Show right icon, Right icon, Show counter, Counter · **construido** (`<chint-button>`) |
| button/icon | `841:333` | 3 · Acciones | Size (sm · md · lg), Type (Primary · Secondary · Tertiary), State (Default · Hover · Focus · Pressed · Disabled), Icon (swap) · **construido** (`<chint-button-icon>`) |
| search/bar · search/suggestion · search · search/results · search/results-heading | `812:3133` · `885:479` · `904:26954` · `1108:3345` · `1178:15256` | 3 · Acciones | search/bar: Layout (Horizontal · Compact), Size (md · sm), State (Empty · Focus · Filled · Typing), Placeholder, Value, Show scope, Scope · search/suggestion: Name, Meta, Show thumbnail, Size (md · sm), State (Default · Hover · Focus · Loading) · search: Label, State (Default · Hover) · search/results: showFooter · search/bar, search/suggestion, search y search/results **construidos** (`<chint-search-bar>`, `<chint-search-suggestion>`, `<chint-search>`, `<chint-search-results>`; el panel del navbar arma el flujo Buscador general `406:1261`) · search/results-heading **construido** (`<chint-search-results-heading>`, en 03 Buscador y resultados) |
| cta/contact | `1243:8919` | 03 Buscador y resultados (propuesta, fuera de 00 Componentes) | Title, Text, Layout (Horizontal · Vertical), button (instancia expuesta) · **construido** (`<chint-cta-contact>`, en 03 Buscador y resultados y 05 Descargas) |
| field/dropdown · dropdown/option · dropdown/menu | `1154:3601` · `1083:3365` · `1083:3366` | 4 · Controles y formularios | field/dropdown: Label, Show Label, Label inside, State (Closed · Open), Size (md · sm) · dropdown/option: Label, State (Default · Hover · Pressed · Focus · Selected · Disabled · Unavailable) · dropdown/menu: slot Options · **construidos** (`<chint-field-dropdown>`, `<chint-dropdown-option>`, `<chint-dropdown-menu>`) |
| field/text · field/file | `1624:5192` · `1625:5143` | 4 · Controles y formularios (Campos de texto) | field/text: Size (md · sm), Type (Input · Textarea), State (Empty · Filled · Focus · Error · Disabled), Label, Show label, Value, Message · field/file: State (Empty · Filled · Error), Label, Action, Hint, File name, File size, Message · **construidos** dentro de `<chint-contact-page>` (icon/upload `1624:5103`) |
| chip/filter | `453:117` | 4 · Controles y formularios | Size (md · sm), State (Default · Hover · Pressed · Focus · Selected · Selected hover · Disabled), Label, Count, Show count, Show close · **construido** (`<chint-chip-filter>`) |
| results/toolbar | `1558:9689` | 4 · Controles y formularios | Breakpoint (Desktop · Mobile), Show search, Count, Show count, Show sort, Show filters, Applied (slot), Show applied, Show view · **construido** (`<chint-results-toolbar>`) |
| control/view-switcher | `446:2644` | 4 · Controles y formularios | Active view (List · Grid) · **construido** (`<chint-control-view-switcher>`) |
| control/checkbox · control/radio | `1174:3360` · `1174:3365` | 4 · Controles y formularios | Checked (False · True), State (Default · Disabled) · **construidos** (`<chint-control-checkbox>`, `<chint-control-radio>`) |
| filter/option · filter/group-header · filter/group · filter/panel-header · filter/panel · filter/drawer · filter/menu-row | `1174:3436` · `1174:3445` · `1541:16520` · `1174:3471` · `1294:12682` · `1295:4108` · `1578:5059` | 4 · Controles y formularios | filter/option: Control (Checkbox · Radio · None), State (Default · Hover · Selected · Disabled), Label, Count, Show count, Show icon, Icon · filter/group-header: Title, State (Expanded · Collapsed) · filter/group: Type (Divider · Box), slot Options, Show options, Show divider · filter/panel-header: Title, Clear label, Show clear · filter/panel: Show header, slot Groups · filter/drawer: Title, Show footer · filter/menu-row: Label, Value, Show value, State (Default · Pressed) · **construidos** (`<chint-filter-option>`, `<chint-filter-group-header>`, `<chint-filter-group>`, `<chint-filter-panel-header>`, `<chint-filter-panel>`, `<chint-filter-drawer>`, `<chint-filter-menu-row>`) |
| variant/option · variant/selector · variant/table-row | `1192:3404` · `1192:3409` · `1192:4151` | 4 · Controles y formularios | variant/option: Label, State (Default · Hover · Selected · Unavailable) · variant/selector: slot Control, Attribute, Value, Show value, Show control, Hint, Show hint · variant/table-row: Type (Header · Row), State (Default · Hover · Selected), Code, Attr 1 a 4, Show attr 3, Show attr 4 · **construidos** (`<chint-variant-option>`, `<chint-variant-selector>`, `<chint-variant-table-row>`) |
| product/spec-row · product/table-header · product/spec-group | `520:139` · `757:149` · `1211:11521` | 5 · Contenido y datos | product/spec-row: Label, Value, Layout (Desktop · Mobile) · product/table-header: Title · product/spec-group: Title, slot Rows · **construidos** (`<chint-product-spec-row>`, `<chint-product-table-header>`, `<chint-product-spec-group>`) |
| product/related-row · product/see-more · product/group-header | `757:114` · `761:173` · `1328:4658` | 5 · Contenido y datos | product/related-row: Title, Detail, Show arrow, Show button, Show pills, Pill 1–2, Image (Photo · No photo) · product/see-more: Text · product/group-header: Title, Count, Show count, State (Open · Closed) · **construidos** (`<chint-product-related-row>`, `<chint-product-see-more>`, `<chint-product-group-header>`) |
| product/compatibility-link · list/check-item | `761:118` · `761:177` | 5 · Contenido y datos | product/compatibility-link: Title, Detail, Action · list/check-item: Text · **construidos** (`<chint-product-compatibility-link>`, `<chint-list-check-item>`) |
| document/row | `1315:23949` | 5 · Contenido y datos | Title, Meta, Format (Pdf · Other), Layout (Inline · Stacked) · **construido** (`<chint-document-row>`) |
| tag/feature | `414:913` | 5 · Contenido y datos | Label, State (Default) · **construido** (`<chint-tag-feature>`) |
| section/heading · section/header | `642:16384` · `573:1114` | 5 · Contenido y datos | section/heading: Title, Link, Show link, Breakpoint (Desktop · Mobile) · **construido** (`<chint-section-heading>`) · section/header: deprecado, no se construye |
| faq/item | `1454:10229` | 5 · Contenido y datos | Question, Answer, State (Closed · Open) · **construido** (`<chint-faq-item>`) |
| text/eyebrow | `860:296` | 5 · Contenido y datos | Label · **construido** (`<chint-text-eyebrow>`) |
| stat/item | `860:309` | 5 · Contenido y datos | Type (Card · Divider), Value, Label, Description, Show description · **construido** (`<chint-stat-item>`) |
| badge/certification | `860:313` | 5 · Contenido y datos | Label, Logo · **construido** (`<chint-badge-certification>`) |
| card/product | `1291:14651` | 6 · Cards y bloques | Layout (Desktop · Mobile · 1 column · Mobile · 2 columns), Pill 1–4, Show pills, Show description, Show copy code, Show downloads button · **construido** (`<chint-card-product>`) |
| card/family · card/family-tile | `625:3121` · `1302:4156` | 6 · Cards y bloques | card/family: Title, Detail, Size (sm · md), State (Default · Hover), Layout (Trailing · Leading), Show image, Show arrow · **construido** (`<chint-card-family>`) · card/family-tile: Size (Small · Large), State (Default · Hover) |
| card/post | `573:1129` | 6 · Cards y bloques | |
| card/download | `951:736` | 6 · Cards y bloques | Media (Image · Icon), Icon (swap), Title, Description, button (instancia expuesta) · **construido** (`<chint-card-download>`, en Accesos rápidos de 07 Nosotros y Descargas de 01 Home) |
| card/blog-post · card/blog-article | `861:338` · `1246:3622` | 6 · Cards y bloques | card/blog-article: Type (Video · Article), Size (Default · Featured), Category, Type label, Title, Meta · **construido** (`<chint-card-blog-article>`) |
| carousel/arrow · carousel/dot | `761:170` · `1315:18480` | 7 · Media | Direction (Previous · Next) · State (Active · Inactive) · **construidos** (`<chint-carousel-arrow>`, `<chint-carousel-dot>`) |
| tooltip | `520:119` | 8 · Overlays | Position (Top · Bottom), Title, Text · **construido** (`<chint-tooltip>`, con el disparador icon/info) |
| modal/product-downloads · download/row (unificado en document/row) | `1279:5586` · `1543:16297` | 8 · Overlays | modal/product-downloads: Product name, Description, Show image, Downloads (slot), Size (Desktop · Mobile) · download/row: Title, Format, Icon, Breakpoint (Desktop · Mobile) · **construidos** (`<chint-modal-product-downloads>`, `<chint-download-row>`) |
| product/media · product/media-viewer | `1510:4979` · `1510:5008` | 9 · Ficha de producto | product/media: Breakpoint (Desktop · Mobile), State (Default · Zoom), Show share · product/media-viewer: Breakpoint (Desktop · Mobile) · **construido** (`<chint-product-media>`, con el visor) |
| product/summary · section/related-products · product/related-group | `1315:4993` · `1311:14102` · `1265:3484` | 9 · Ficha de producto | product/summary y section/related-products: Size (Desktop · Desktop XL · Tablet · Mobile) · product/related-group: slot Items, Show see more · **construidos** (`<chint-product-summary>`, `<chint-section-related-products>`, `<chint-product-related-group>`); la ficha completa es `<chint-product-page>` (06 Ficha, `513:2429`) |
| article/step · callout/info · product/mini-card · cta/advisor · article/toc-item | `1246:3629` · `1246:3638` · `1246:3645` · `1246:3654` · `1246:3663` | Componentes — Blog | article/toc-item: State (Active · Default) · **construidos** (`<chint-article-step>`, `<chint-callout-info>`, `<chint-product-mini-card>`, `<chint-cta-advisor>`, `<chint-article-toc-item>`; páginas `<chint-blog-page>` y `<chint-article-page>`, 08 Blog `1234:32179`) |
