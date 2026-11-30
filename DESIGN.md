# DESIGN.md — Design system de Chint Argentina

Referencia de diseño para todas las personas del equipo y todas las IAs (Claude, Codex, Cursor u otras). Se lee junto con [AGENTS.md](./AGENTS.md).

- **Todo lo que se construye sale de Figma.** Este archivo resume y ordena lo que está en Figma; no lo reemplaza.
- Si algo de este archivo contradice una suposición de la IA, manda este archivo.
- Si falta un token, un estado o un componente, **no se inventa**: se deja un `TODO` en el código y se avisa al equipo.
- Los `TODO` de este archivo son decisiones o datos pendientes. Se completan a medida que el diseño en Figma pasa de wireframe a final.

> Este archivo vive en el repo. Hay una copia en texto plano en el frame **DESIGN.md** de la página Plan del proyecto del Figma. Si cambia, se actualizan los dos.

---

## 1. Fuente de verdad

| Qué | Dónde |
| --- | --- |
| Diseño, variables y componentes | Figma: [Wireframes - CHINT](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT) (file key `nXF3np2alZS19qd64wv1LX`) |
| Tokens documentados (muestras) | Página **Tokens** (`TODO` node id) |
| Este documento, AGENTS.md y CLAUDE.md (copia) | Página **Plan del proyecto** (`TODO` node id) |
| Componentes | Página **Componentes** (`TODO` node id) |
| Pantallas | Página de pantallas finales (`TODO` node id) |
| Tokens en código | `tokens/tokens.json` → se genera `src/styles/tokens.css` (no editar a mano) |

- Figma manda sobre **cómo se ve** algo; el repo manda sobre **cómo se comporta**. Si el código y Figma no coinciden, es un bug.
- Cada variable semántica lleva su descripción de uso y su nombre CSS (code syntax `var(--chint-…)`), visibles en Dev Mode y por el MCP de Figma.
- Los **wireframes** sirven para entender estructura y contenido, no para construir: se construye desde la página de componentes y las pantallas finales.

---

## 2. Arquitectura de tokens: dos niveles

```
1 · Primitive   →   2 · Semantic   →   componente
valores crudos      roles con modos     usa SOLO Semantic
                    (Desktop/Mobile)
```

| Nivel | Qué contiene | ¿Se usa en componentes? |
| --- | --- | --- |
| 1 · Primitive | Valores crudos (colores de marca y neutros, escala de espacios, tamaños de texto, radios, bordes) | Nunca directo |
| 2 · Semantic | Roles de uso general (`color/text/primary`, `space/gap/md`) con sus modos | Sí: es lo único que usan los componentes |

Sin nivel de componente (Mapped), igual que en Macroled Arq: cada componente se enlaza directo a los semánticos. Si un componente necesita un valor que no existe, se agrega un semántico nuevo que sirva para todos.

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
- **Unidades:** en Figma todo se mide en px; en `tokens.css`, texto y espaciado salen en **rem** (base 16 px) para respetar el tamaño de fuente que elige el usuario. Bordes, radios y media queries siguen en px.

| Figma | CSS |
| --- | --- |
| `color/text/primary` | `--chint-color-text-primary` |
| `space/gap/md` | `--chint-space-gap-md` |
| `type/body/size` | `--chint-type-body-size` |

### Convivencia con Webflow

- **Regla:** todo lo que sale al DOM global lleva el prefijo `chint-`. Nada nuestro pisa clases, variables o scripts de Webflow (ni al revés).
- **Elementos:** `<chint-button>`, `<chint-product-card>`. Los estilos internos quedan encerrados en el Shadow DOM. Dentro del Shadow DOM las clases no llevan prefijo.
- **Clases fuera del Shadow DOM:** `chint-<componente>` y modificadores `chint-<componente>--<variante>`. Nunca clases genéricas sueltas (`active`, `hidden`, `container`).
- **Variables CSS:** solo `--chint-*`. **Atributos:** `data-chint-*`. **Eventos:** `chint:<nombre>`. **localStorage:** `chint:<clave>`. **@keyframes:** `chint-<nombre>`. **JS:** un único global, `window.Chint`.
- **Slots:** el contenido por slot vive en el DOM de Webflow y hereda sus estilos. Lo que tiene que verse igual siempre va dentro del componente.
- **Tipografía:** Futura BT se carga a nivel página en Webflow (el `@font-face` no funciona dentro del Shadow DOM). Cada componente la pone en su `:host` con el token de familia (`ChintElement`). `TODO`: nombre exacto del token de familia según la variable de Figma.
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
| top layer | Diálogos nativos (`showModal`): modal de descargas, panel de filtros, visor de fotos |

- Un componente que ordena sus propias piezas con z-index se aísla con `isolation: isolate` y queda en la capa 0.
- Lo que se abre encima de todo va en un `<dialog>` con `showModal()`, no con un z-index alto.

### Modos en código

```css
/* Desktop es el valor base; Mobile por media query */
:root { --chint-layout-gutter: var(--chint-space-40); }
@media (max-width: 767px) {
  :root { --chint-layout-gutter: var(--chint-space-20); }
}
```

Los valores del ejemplo son ilustrativos: los reales salen de Figma.

### Breakpoints y grilla

- **Mobile** hasta 767 px y **Desktop** desde 768 px. `TODO` (diseño): confirmar si hay modos Tablet o Large y qué cambian.
- `TODO` (diseño): ancho máximo del contenido (Arq es full width sin tope; Chint todavía no está definido).
- `TODO` (diseño): grilla de cards (ancho mínimo de card y columnas por breakpoint).

### Color de página y Dark local

- El sitio es **claro**. No hay modo oscuro de página, ni switch, ni `prefers-color-scheme`.
- **No hay cards oscuras.** Todas las cards van sobre fondo claro.
- **Lo único oscuro es el footer** (Dark local). En código: `data-chint-theme="dark"` en un contenedor interno del Shadow DOM de `<chint-footer>`; el contenido por slot lo hereda. Quien arma la página no pone el atributo. `ChintElement` adopta en cada Shadow DOM la hoja con el bloque Dark de los tokens para que funcione adentro del componente.
- Si en el futuro aparece otro bloque oscuro (por ejemplo un hero sobre foto), se documenta acá antes de construirlo.

---

## 3. Nivel 1 · Primitive

Estos valores **no se usan en componentes**. Están acá para entender de dónde salen los semánticos.

- **Color:** `TODO` (exportar de Figma): paleta de marca Chint, neutros y colores de estado (error, éxito, aviso).
- **Espaciado:** `TODO` (exportar de Figma).
- **Tipografía:** familia única **Futura BT**. Pesos y tamaños en §6.
- **Radio y borde:** `TODO` (exportar de Figma).

---

## 4. Semantic · Color

`TODO`: completar las tablas al exportar las variables de Figma (token · Light · Footer Dark · Uso).

Cómo elegir un token:

1. **¿Qué propiedad es?** Fondo → `color/surface/*`. Texto → `color/text/*`. Ícono → `color/icon/*`. Borde → `color/border/*`. Acción principal → `color/action/*`. Marca → `color/accent/*`. Modal o barra translúcida → `color/overlay/*`.
2. **¿Qué jerarquía tiene?** primary para títulos, secondary para lectura, tertiary para lo secundario. Fondos: default, subtle, strong, inverse.
3. **¿En qué estado está?** hover, pressed, selected, disabled, focus, error, success, warning.

Los grupos de arriba son la convención esperada; si las variables de Figma usan otros nombres, mandan las de Figma y se corrige esta lista.

### Superficies

| Token | Light | Dark (footer) | Uso |
| --- | --- | --- | --- |
| `TODO` | | | |

### Texto e íconos

| Token | Light | Dark (footer) | Uso |
| --- | --- | --- | --- |
| `TODO` | | | |

### Bordes

| Token | Light | Dark (footer) | Uso |
| --- | --- | --- | --- |
| `TODO` | | | |

### Acción, acento y overlay

| Token | Light | Dark (footer) | Uso |
| --- | --- | --- | --- |
| `TODO` | | | |

---

## 5. Semantic · Dimension (Desktop / Mobile)

`TODO`: completar al exportar las variables de Figma.

| Token | Desktop | Mobile | Uso |
| --- | --- | --- | --- |
| layout/gutter | `TODO` | `TODO` | Margen lateral de la página. Lo aplica la sección, no cada componente |
| space/section/* | `TODO` | `TODO` | Solo entre bloques de página |
| space/gap/* | `TODO` | `TODO` | Entre elementos |
| space/padding/* | `TODO` | `TODO` | Padding interno |
| icon/* | `TODO` | `TODO` | Tamaño de íconos (Lucide) |

- **gap** es la distancia *entre* elementos; **padding**, el aire *dentro* de un bloque; **section**, la distancia *entre* bloques de página.
- `TODO` (diseño): sombras y radios (en Arq no hay sombras y las esquinas son rectas; confirmar para Chint).

### Proporciones de imagen

Los ratios no son variables: en código se aplican con `aspect-ratio`. `TODO` (diseño): ratios de card de producto, card de accesorio y galería de la ficha.

---

## 6. Tipografía: Semantic · Type y estilos role/*

Familia única: **Futura BT** (Bitstream). Sin otra familia en el sitio.

- Pesos disponibles: **Light, Book y Bold** (archivos en `fonts/`, fuera del repo). No se usa otro peso sin sumar antes su archivo.
- Licencia web confirmada por el equipo.
- `TODO` (diseño): qué peso usa cada rol (columna Peso de la tabla).
- `TODO` (diseño): fuente de respaldo mientras carga (fallback stack).

La tabla de abajo es la **escala provisoria heredada de Macroled Arq** (tamaño/interlineado en px), pensada para Inter. Futura tiene otras proporciones: **mandan los estilos `role/*` de Figma**. Al exportarlos se reemplaza la tabla y se sacan los roles que Chint no use.

| Estilo | Peso | Desktop | Mobile |
| --- | --- | --- | --- |
| role/display-lg | `TODO` | 80/100 | 48/56 |
| role/display | `TODO` | 64/72 | 40/44 |
| role/display-sm | `TODO` | 48/56 | 32/40 |
| role/heading-1 | `TODO` | 40/48 | 32/40 |
| role/heading-2 | `TODO` | 32/40 | 24/32 |
| role/heading-3 | `TODO` | 24/32 | 20/28 |
| role/body-xl | `TODO` | 20/28 | 16/24 |
| role/body-lg | `TODO` | 16/24 | 16/24 |
| role/body | `TODO` | 16/24 | 16/24 |
| role/body-compact | `TODO` | 14/24 | 14/24 |
| role/body-sm | `TODO` | 12/16 | 12/16 |
| role/label-lg | `TODO` | 14/16 | 14/16 |
| role/label | `TODO` | 12/16 | 12/16 |
| role/label-sm | `TODO` | 10/14 | 10/14 |
| role/caption | `TODO` | 12/14 | 12/14 |

- No crear estilos por estado. **No cambiar el peso en hover**: hace saltar el layout.
- Si un diseño tiene un tamaño fuera de la escala, se normaliza al rol más cercano.
- Mayúsculas de interfaz: el dato va en caja normal y la mayúscula la pone el estilo (`text-transform`). Los textos que vienen de la base se muestran como llegan.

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

**Foco:** anillo separado del componente (`outline` + `outline-offset: 2px`), nunca cambia el tamaño. Solo se dibuja con navegación por teclado (regla global en `src/base/input-modality.js`).

---

## 8. Componentes

Web Components con prefijo `chint-` y Shadow DOM. Todos enlazados a Semantic y construidos desde su set de Figma (Anexo A).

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

`TODO`: completar a medida que los componentes estén "Ready for dev" en Figma (Componente · Variantes / propiedades · Tokens y notas).

| Componente | Variantes / propiedades | Tokens y notas |
| --- | --- | --- |
| `TODO` | | |

### Accesorios

- Un **accesorio** es otro producto del catálogo vinculado a un producto. Reemplaza al término «despiece» en todo el sitio (textos, nombres de componentes, campos y código).
- No hay vista explotada ni lista de piezas.
- En la ficha, los accesorios y los productos relacionados se muestran en grupos de cards con **un máximo de 3 filas**. `TODO` (diseño): qué pasa si hay más (link «Ver todos», carrusel u otra solución).
- Cada accesorio usa la misma card de producto y lleva a su ficha.

### Descargas

- La página Descargas muestra **solo cards de producto** (con buscador y filtros si el diseño los define, `TODO`). Al elegir una, se abre un **modal con todas las descargas** de ese producto. Así se evita una lista infinita de documentos.
- No hay página de despieces: quedó unificada con Descargas.
- El modal es un `<dialog>` con `showModal()`, con scrim, cierre con Esc y foco atrapado; la página de atrás no se desplaza.
- `TODO` (diseño/datos): tipos de archivo (catálogo, ficha técnica, manual, certificados…), cómo se agrupan en el modal y si incluye los archivos de los accesorios.

### Reutilización

- **Botones:** un solo button con Type. El ícono usa el color del texto (`currentColor`).
- **Íconos:** Lucide, desde `src/base/icons.js`, trazo en `currentColor` (AGENTS.md · Íconos).
- **Cards:** todas claras. Toman el ancho de su columna (FILL); no se pisa el tamaño en la instancia.
- **Desplegables:** un solo disclosure base en código.
- **Cantidades variables:** en Figma se ocultan las que sobran; en código la cantidad es libre (salvo el tope de 3 filas de accesorios y relacionados).

### Overlays

- Fondo de scrim (`TODO` token) detrás de lo que se abre encima.
- Modal de descargas: `TODO` (diseño) posición y tamaño en Desktop y Mobile.

---

## 9. Accesibilidad

- Contraste mínimo AA: 4.5 para texto normal y 3 para texto grande. Revisar en especial el texto sobre el color de marca y en el footer oscuro.
- Foco visible en todo elemento interactivo. Área táctil mínima 24 × 24 px.
- Inputs con `<label>` siempre (con `aria-label` si no se muestra); error con `aria-invalid` y mensaje.
- Desplegables con `aria-expanded`; tabs con `role="tablist"`, `role="tab"` y `aria-selected`.
- Avisos para lectores de pantalla (`aria-live`): la región está siempre en la página y vacía, y solo cambia su texto.
- Los íconos decorativos llevan `aria-hidden="true"`; un botón solo con ícono lleva `aria-label`.

---

## 10. Hacer / Evitar

- **Hacer:** construir siempre desde un nodo de Figma; usar solo Semantic; reutilizar un componente antes de crear uno; revisar en Desktop y Mobile; leer el diseño desde Figma por MCP; usar slots.
- **Evitar:** construir algo que no está en Figma; hex, px o rem a mano; Primitives en componentes; cards oscuras; modo oscuro de página; otra familia tipográfica que no sea Futura BT; cambiar el peso en hover; que el foco cambie el tamaño; inventar tokens, estados o campos de datos; spanglish en nombres de Figma o de código; la palabra «despiece».

---

## 11. Cómo agregar algo nuevo

1. **Token semántico:** se propone al equipo → se crea en Semantic de Figma con descripción y nombre CSS → export → `npm run tokens:import` → `npm run tokens` → se documenta acá.
2. **Componente:** primero se revisa si uno existente lo cubre con una variante o propiedad. Si no: se diseña en Componentes de Figma con todos sus estados, enlazado a Semantic → se suma al Anexo A con su node id → la IA lo construye desde ese nodo y lo suma a `demo/index.html`.
3. **Si algo no está definido:** no se inventa. `TODO`, se suma a §12 y se avisa al equipo.

---

## 12. Pendientes conocidos

- Node ids de cada página del Figma y confirmar si componentes y pantallas finales están en el archivo «Wireframes - CHINT» o en otro.
- Tokens: crear/exportar Primitive y Semantic (color, dimension, type) y completar §3–§5.
- Futura BT: peso por rol, fallback y escala `role/*` definitiva (§6).
- Tokens de movimiento.
- Breakpoints extra, ancho máximo y grilla de cards (§2).
- Radios y sombras.
- Configurar Typesense: fuente maestra y esquema (incluidos accesorios y descargas). Mientras tanto, CSV → `demo/fixtures/`.
- Configurar el webhook de n8n del formulario de contacto.
- Qué pasa cuando los accesorios o relacionados superan 3 filas.
- Contenido y agrupación del modal de descargas.
- Grosor de trazo de los íconos Lucide.

---

## Anexo A. Inventario de componentes

Link a cada set en Figma (`node-id`). Base: `https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=`

| Componente | Nodo | Propiedades |
| --- | --- | --- |
| `TODO` | | |
