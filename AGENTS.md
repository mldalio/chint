# AGENTS.md — Chint Argentina

Reglas para todas las IAs que trabajan en este repo (Claude, Codex, Cursor u otras). Los cambios en este archivo y en DESIGN.md se hacen en una rama `docs/` y después se actualiza su copia en la página Plan del proyecto de Figma.

- **Diseño:** leer [DESIGN.md](./DESIGN.md) antes de escribir cualquier componente. Si DESIGN.md y este archivo no cubren algo, **no se inventa**: se deja un `TODO` y se pregunta.
- **Los tokens salen de Figma; los componentes se definen en el código.** Los tokens (color, tipografía, espaciado, radio…) se cambian solo en Figma y se exportan (ver Tokens). Los componentes se construyen y se ajustan directamente en `src/components/` y se documentan en Storybook, que es su referencia viva; Figma ya no es requisito para construirlos (decisión 2026-12-21, `docs/decisiones.md`). Las páginas también se definen en el código; las pantallas de Figma son historial y quedarán desactualizadas.
- Si una regla impide hacer la tarea, preguntar en vez de romperla.
- Lo marcado `TODO` en este archivo es una decisión pendiente del equipo: no se completa por cuenta propia.

---

## Contexto

- Rediseño del sitio de Chint Argentina (`chint.com.ar`), marca representada por Coresa Group. Se desarrolla en este repo y se carga dentro de páginas de Webflow como custom code servido por jsDelivr.
- El sitio es un **proyecto de Webflow propio** (no comparte sitio con otra marca). Las reglas de prefijo valen igual.
- Repo: [github.com/mldalio/chint](https://github.com/mldalio/chint) (**público**: no se suben archivos con licencia, como las fuentes, ni claves).
- **Datos:** Typesense con un documento por SKU (**todavía no configurado**, ver Datos). Webflow CMS tiene una colección Productos cargada **solo con nombre y slug**: el ítem existe para que exista la URL. Todo el resto, textos incluidos, lo trae el componente desde Typesense. `TODO` (equipo): fuente maestra que alimenta Typesense (Sheets, Airtable u otra) y si hay más colecciones del CMS (categorías, líneas). URLs en `docs/urls.md`; decisiones en `docs/decisiones.md`.
- **Accesorios:** son otros productos del catálogo vinculados a un producto (antes se llamaban «despieces»; el nombre nuevo es «accesorios» en todo el sitio, en la base y en el código). No hay vista explotada ni lista de piezas. No existe una página de despieces: los accesorios se ven en la ficha y sus archivos en Descargas.
- **Descargas:** una grilla de cards de producto; cada card abre un modal con todas las descargas de ese producto. Nunca una lista plana de documentos.
- **Formulario de contacto:** destino previsto: webhook de n8n, **todavía no configurado**. `TODO` (equipo): URL del webhook.

## Fuente de verdad

Archivo de Figma: [Wireframes - CHINT](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT) (file key `nXF3np2alZS19qd64wv1LX`).

Orden de prioridad cuando algo se contradice:

1. **Tokens:** las variables y los estilos de Figma, con la descripción de cada variable
2. **Componentes:** el código (`src/components/<nombre>/`), su README y su story en Storybook. La descripción de Figma y `docs/components.md` son el punto de partida: si no coinciden con el código, manda el código y se anota el cambio
3. DESIGN.md (copia en texto plano en la página 00 Plan del proyecto)
4. Este archivo

**Figma solo manda sobre los tokens.** Los componentes y las páginas (qué bloques lleva cada una y en qué orden) se definen en el código y en Storybook, así que las pantallas y los sets de Figma van a quedar desactualizados: son historial, no referencia vigente. Si lo que hay en Figma y en el código no coincide, manda el código.

Qué leer por el MCP de Figma: los tokens. Las pantallas, la página de componentes, la documentación y el plan del proyecto son historial y pueden estar desactualizados respecto del código; se consultan solo como contexto si la tarea lo pide. El MCP puede listar solo algunas páginas: se accede a las demás por su node id.

| Página | Node id |
| --- | --- |
| 00 Componentes | `414:899` |
| 00 Tokens | `320:258` |
| 00 Recursos brand | `358:34` (referencia) |
| 01 Home | `20:2` |
| 02 Mega menu | `8:3` |
| 03 Buscador y resultados | `154:258` |
| 04 Productos | `8:2` |
| 05 Descargas | `78:673` |
| 06 Ficha | `78:2836` |
| 07 Nosotros | `145:2` |
| 08 Blog | `149:70` |
| 09 Contacto | `331:7150` |
| Mapa de productos y accesorios | `86:2` (referencia de datos, no se construye) |
| Demo | `985:22983` |
| 00 Plan del proyecto | `1344:3493` (copia de DESIGN.md, AGENTS.md y CLAUDE.md) |
| 00 Documentación | `1344:3494` (fichas `doc/<nombre>`) |

- Componentes y pantallas viven en este mismo archivo, aunque se llame «Wireframes - CHINT».
- Las páginas de pantallas de Figma ya no se mantienen: no hace falta marcar cuáles están finales.

## Stack

Web Components nativos, vanilla JS, sin framework · Vite (solo para desarrollar y generar `dist/`) · Storybook (solo desarrollo, local por ahora) · Vitest + Playwright (pruebas de las stories, solo desarrollo) · Style Dictionary · Typesense · Lucide (íconos) · jsDelivr

No se usa React ni componentes nativos de Webflow. **Storybook** (`@storybook/web-components-vite`, `npm run storybook`) es solo herramienta de desarrollo: documenta y prueba cada componente real en aislamiento, con los mismos archivos de `src/components/`; no tiene copias ni entra en `dist/`. Es la referencia viva de los componentes (variantes y estados) y de los tokens. Las stories también son las pruebas automáticas: `@storybook/addon-vitest` las corre en Chromium sin ventana (Playwright) con `npm run test:run` (`npm test` en modo observador); detalle en `docs/storybook.md`. `demo/index.html` **ya no se actualiza**: queda como página de integración hasta que todos los componentes tengan su story, y después se retira.

## Estructura del repo

```
tokens/figma/                 ← export de variables de Figma por MCP (una colección y modo por archivo) + estilos de texto y de efecto
tokens/modes.json             ← modos de Figma → media queries y clamp()
tokens/overrides.json         ← valores que el código pisa respecto de Figma, con motivo (cada uno es un pendiente)
tokens/tokens.json            ← generado con npm run tokens:import (no editar)
src/styles/tokens.css         ← generado con npm run tokens (no editar)
src/styles/roles.css          ← generado con npm run tokens: clases .role-* (no editar)
scripts/                      ← tokens-import.mjs, tokens-build.mjs y scripts de datos
src/index.js                  ← entrada de dist/chint.js y dist/chint.css
src/base/                     ← ChintElement (clase base), icons.js, disclosure.js, input-modality.js
src/components/<nombre>/      ← <nombre>.js, <nombre>.css, README.md
src/pages/                    ← un archivo por página con el HTML exacto de su Code Embed de Webflow (se edita acá y se pega en Webflow)
src/components/<nombre>/<nombre>.stories.js ← story del componente (Storybook); docs/storybook.md explica la plantilla
.storybook/                   ← configuración de Storybook (solo desarrollo)
vitest.config.js              ← pruebas de las stories con Vitest y Playwright (solo desarrollo)
demo/index.html               ← página de integración obsoleta (ya no se actualiza; se retira al terminar la migración a Storybook)
demo/fixtures/                ← datos de ejemplo (JSON) para la demo
src/data/                     ← único acceso a Typesense
src/config.js                 ← endpoints (host de Typesense, destino del formulario)
docs/components.md            ← índice de componentes con la descripción de Figma de cada uno
docs/typesense-schema.md      ← campos disponibles en Typesense
docs/decisiones.md            ← decisiones con fecha
docs/urls.md                  ← estructura de URLs de Webflow
dist/chint.js · dist/chint.css ← única salida que carga Webflow
```

## Tokens

- Prohibido usar valores sueltos (hex, px, rem). Solo variables de `tokens.css`.
- Los componentes usan tokens **semánticos**, nunca primitivos.
- Los tokens se cambian **solo en Figma**. Después: leer las variables por el MCP de Figma (`use_figma` en solo lectura con `figma.variables.getLocalVariableCollectionsAsync()`; `get_variable_defs` solo trae las variables usadas en un nodo) y guardarlas en `tokens/figma/` (una colección y modo por archivo), `npm run tokens:import` (genera `tokens/tokens.json`) y `npm run tokens` (genera `tokens.css` y `roles.css`). Se commitean juntos. Nunca editar `tokens.json`, `tokens.css` ni `roles.css` a mano.
- Nombre CSS: `--chint-` + nombre de la variable con guiones (no el code syntax de Figma). Ver DESIGN.md §2.
- **Fluido siempre que se pueda:** toda dimensión que cambia entre Mobile y Desktop sale como `clamp()` (390 → 1440 px). Large y Wide son escalones por media query. Configuración en `tokens/modes.json`.
- Si el código tiene que pisar un valor de Figma (hoy: la familia tipográfica y los pesos), va en `tokens/overrides.json` con su motivo, nunca a mano en el CSS.
- Los estilos de texto `role/*` no son variables: se exportan aparte (`tokens/figma/text-styles.json`) y salen como clases `.role-*` en `src/styles/roles.css`, que `ChintElement` adopta en cada Shadow DOM. Los estilos de efecto `elevation/*` salen como `--chint-elevation-*`.
- Si falta un token, **no inventarlo**: dejar un `TODO` y avisar al equipo.

## Componentes

- Web Components con prefijo `chint-` (`<chint-button>`) y **Shadow DOM**. Dentro del Shadow DOM las clases no llevan prefijo.
- En Figma, nombres de componentes, propiedades, valores y capas están **en inglés** (sin spanglish); las descripciones, en español. En código se mantienen los mismos nombres en inglés: props y variantes **idénticos a Figma** (Type, Open, Size, Show …), escritos en kebab-case como atributos y valores: `type="outline"`, `show-icon`. Los booleanos son atributos de presencia.
- **No son props:** `Breakpoint` (se resuelve con media query) ni los estados de interacción `Hover`, `Pressed` y `Focus` (`:hover`, `:active` y `:focus-visible`). Sí son props los estados que dependen de datos o de la app: `selected`, `current`, `checked`, `value`, `filled`, `error`, `disabled`, `loading`, `open`.
- Todo componente extiende `ChintElement` (`src/base/`). Los íconos salen de `src/base/icons.js` y los desplegables usan `src/base/disclosure.js`.
- Una carpeta por componente en `src/components/<nombre>/` con `.js`, `.css`, `README.md` y `<nombre>.stories.js`. Si el componente tiene set en Figma, el README empieza con su link.
- Antes de construir o cambiar un componente, leer su README y su story (si existen), el pedido de la tarea y, si el componente tiene set en Figma, ese set por MCP (variantes, props y variables enlazadas; el link está en el Anexo A de DESIGN.md) como punto de partida. Si el código y Figma no coinciden, manda el código; se anota la diferencia en el README del componente.
- Un componente nuevo no necesita nodo en Figma, pero sí un pedido claro de la persona que lo encarga (qué es, variantes, estados y datos). Si falta algo de eso, preguntar en vez de inventar. Las propiedades, variantes y estados se nombran en inglés y en kebab-case, como siempre; todo usa solo tokens.
- **Slots:** en Figma se componentiza con slots siempre que se puede; en código, cada slot de Figma es un `<slot>` con el mismo nombre (en kebab-case). El texto principal llega como slot desde el HTML (indexable), no se genera por JS.
- Los encabezados (h1–h6) se escriben en el HTML de la página con slot; el componente los estiliza con `::slotted()` y nunca crea su propia etiqueta de encabezado.
- **Foco:** siempre `:focus-visible` con un anillo separado (`outline` con el token de borde de foco y `outline-offset: 2px`). El foco nunca cambia el tamaño del componente. El anillo se dibuja solo con navegación por teclado (regla global en `src/base/input-modality.js`, como en Arq).
- Las props booleanas de Figma que vienen activadas por defecto en código van desactivadas por defecto, porque son atributos de presencia. Se aclara en el README del componente.
- **Responsive:** Desktop es la base. Los tamaños fluidos ya vienen en los tokens (`clamp()`): no se repiten con media queries. Los cambios de layout del componente van con `@media (max-width: 767px)` (Mobile); Tablet (768–1023), Large (≥1920) y Wide (≥2560) solo si Figma los muestra. Ver DESIGN.md §2.
- **Sin modo oscuro de página.** No hay cards oscuras. El footer y las bandas oscuras usan `color/bg/inverse` con `color/text/inverse` y `color/icon/inverse` (DESIGN.md §2). Nunca `prefers-color-scheme`.
- Cantidades variables (filas, opciones, archivos) son libres en código aunque en Figma haya un número fijo. Excepción: los grupos de accesorios y relacionados muestran **como máximo 3 filas** (DESIGN.md §8).
- Cada componente tiene su story (`<nombre>.stories.js`, plantilla en `docs/storybook.md`) con todas sus variantes + cargando, vacío, error, texto largo y sin imagen. Se revisa también en 390 px. Ya no se agregan componentes a `demo/index.html`.
- Actualizar `docs/components.md` al crear o modificar un componente.
- Si un valor de Figma no tiene token o un texto no tiene estilo `role/*`: usar el más cercano y dejar un `TODO`.
- Los nombres de imágenes de Figma son placeholders: las imágenes reales vienen de los datos.

## Íconos (Lucide)

- Paquete `lucide` como dependencia de desarrollo; `src/base/icons.js` importa **solo los íconos que usa el sitio** (uno por uno, para que Vite deje afuera el resto) y los expone por nombre. Ningún componente importa Lucide directo.
- No se usa `lucide.createIcons()` ni `data-lucide`: reemplazan íconos en el DOM de la página y no entran al Shadow DOM. (El post-it «Instalar Lucide» de la página 00 Componentes describe ese método para Webflow: no aplica a los componentes de este repo.)
- Los íconos se dibujan con `stroke="currentColor"` y toman el color del texto. Tamaño según los tokens `icon/*` y trazo según su descripción: 16 → 1.5, 20 → 1.75, 24 → 2 (DESIGN.md §5). `TODO` (diseño): trazo de `icon/xl` y `icon/2xl`.
- El nombre de Lucide de cada ícono está en la descripción de su componente en Figma. Algunos cambian de nombre (por ejemplo close → `x`, external-link → `arrow-up-right`, filters → `funnel`).
- Nombre en código = nombre de Lucide (`chevron-down`, `download`). Si Figma usa un ícono que no es de Lucide, avisar.

## Integración con Webflow

- Prohibido estilar `html`, `body` o selectores globales.
- Todo lo global lleva prefijo: variables `--chint-*`, atributos `data-chint-*`, eventos `chint:<nombre>`, localStorage `chint:<clave>`, `@keyframes chint-<nombre>`, un único global `window.Chint`.
- La tipografía (**Futura BT**) se carga a nivel página en Webflow (Project settings → Fonts, fuente propia subida al proyecto), no dentro del Shadow DOM. `ChintElement` la aplica en cada `:host` con `--chint-font-family-sans` para que nada tome la fuente del `body` de Webflow. La licencia de Futura BT permite uso web (confirmado por el equipo).
- Archivos de fuente: Light, Book y Bold (`.TTF`) en `fonts/`, que está en `.gitignore`. Sirven solo para la demo y Storybook locales (`@font-face` en `demo/fonts.css`); nunca se suben al repo ni se sirven desde jsDelivr.
- Las interacciones de Webflow y Finsweet no entran al Shadow DOM. No depender de scripts de terceros cargados en Webflow.
- Salida final: solo `dist/chint.js` y `dist/chint.css`, publicados en jsDelivr con tag de versión (`@v1.0.0`), nunca `@main` ni `@latest` en producción.

```html
<!-- Head de Webflow (Project settings → Custom code) -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/mldalio/chint@v1.0.0/dist/chint.css">
<script type="module" src="https://cdn.jsdelivr.net/gh/mldalio/chint@v1.0.0/dist/chint.js"></script>
```

## Datos (Typesense)

- **Mientras Typesense no esté configurado:** los datos salen del CSV de productos (`demo/fixtures/source/chint-productos.csv`, 1227 SKU) convertido a JSON en `demo/fixtures/`. `src/data/` lee ese JSON con la misma interfaz que después usará con Typesense, así cambiar de fuente no toca los componentes. Campos, faltantes y problemas de calidad del CSV: `docs/typesense-schema.md`. Los filtros por subfamilia salen de `demo/fixtures/source/chint-filtros.csv`.
- Todo acceso pasa por `src/data/`. Los componentes reciben datos, no consultan.
- En el front, solo la **search-only key** de la colección de Chint. Nunca escribir, commitear ni pedir la admin key. La admin key solo la usa la sincronización con la fuente maestra, fuera del repo y fuera del front.
- Campos disponibles: `docs/typesense-schema.md`. **No inventar campos.** `TODO` (equipo): armar el esquema (incluidos el campo de accesorios y los de descargas).
- El template del CMS imprime el slug y el nombre; el componente busca el resto:

```html
<chint-product-page data-product="TODO-slug">
  <h1 slot="title">TODO nombre</h1>   <!-- CMS: nombre -->
</chint-product-page>
```

- **SKU:** identificador opaco, tal como viene de la base. No usarlo directo como `id` HTML ni como slug.
- **Slug:** se genera desde el SKU con `skuToSlug` (`src/data/slug.js`). Es la única regla de slug del sitio; el CMS de Webflow usa la misma.
- **Textos:** solo de los datos. Si falta un dato, esa parte no se muestra (sin texto de respaldo en el HTML), para ver qué falta en la base.
- **Listados:** salen de Typesense; `src/data/` agrupa, filtra y cuenta. No se usa Collection List de Webflow.
- **Accesorios:** se resuelven en `src/data/` a partir del campo de la base que los vincula (`TODO`: nombre del campo; hoy no existe). Mientras no exista, la demo usa `demo/fixtures/accesorios-inferidos.json`, generado por `scripts/accesorios-inferidos.mjs` (**provisorio**, ver `docs/decisiones.md`). Ese JSON nunca se usa en producción. Un accesorio es un producto más: se muestra con la misma card y lleva a su propia ficha.
- **Descargas:** los archivos de cada producto vienen de los datos (`TODO`: campos y tipos de archivo). La página Descargas lista productos; el modal muestra los archivos del producto elegido, incluidos los de sus accesorios si así se define (`TODO` diseño).

## Formulario

- `<chint-contact-form>` envía por `fetch` al destino definido en `src/config.js` (`TODO`).
- Validar en el componente; incluir campo honeypot.
- Estados: enviando (button `loading`), enviado, error.

## Flujo de trabajo

1. El pedido de la tarea dice qué componente es, con sus variantes, estados y datos. Si hay nodo de Figma (Anexo A de DESIGN.md), se usa como punto de partida; no es obligatorio.
2. Rama `feat/chint-<nombre>`; la IA construye o cambia el componente siguiendo DESIGN.md y este archivo.
3. Escribir o actualizar su story en Storybook (`npm run storybook`) con fixtures: variantes, estados de datos, Desktop y Mobile.
4. Revisarlo en Storybook (el panel A11y incluido).
5. Merge a `main` y actualizar `docs/components.md`.
6. Los tokens nuevos o cambiados se piden primero en Figma (ver Tokens).

- Una rama por tarea: `feat/`, `fix/`, `tokens/`, `docs/`. Ramas cortas.
- Hacer pull antes de empezar y antes de mergear a `main`.
- No mergear si el build falla, si fallan las pruebas (`npm run test:run`) o si Storybook tiene errores en consola.
- Antes de un release: `npm run build`, commit de `dist/` y tag de versión.
- No modificar archivos fuera del alcance de la tarea.
- Las decisiones se escriben: si no está en DESIGN.md, AGENTS.md o `docs/decisiones.md`, las IAs no lo saben.
- Los pendientes se listan en DESIGN.md §12 y se avisan al equipo en el mensaje final de la tarea.

## Storybook: cómo funciona y cómo se trabaja

> **Para una IA que abre el repo en una computadora nueva o recién clonada** (por ejemplo, la persona del equipo que quiere ver los componentes): ofrecer instalar y levantar Storybook. Pasos: `git pull`; `npm install`; confirmar que existe `fonts/` con los `.TTF` de Futura BT (Light, Book y Bold; tienen licencia y no están en el repo: si faltan, pedírselos a la persona, nunca buscarlos ni subirlos); `npm run storybook` en segundo plano; avisar que se ve en <http://localhost:6006>. Solo si la persona va a correr las pruebas: `npx playwright install chromium` (una vez por computadora; baja unos 150 MB y tarda unos minutos, correrlo en primer plano para que se vea el avance). Guía para personas: `docs/storybook-equipo.md`. No cerrar procesos que no levantaste.

Detalle y plantilla en `docs/storybook.md`. Lo que toda IA tiene que saber:

- **Las stories no copian componentes.** Cada `<nombre>.stories.js` importa el componente real de `src/components/` y lo dibuja. «Pasar un componente a Storybook» es escribir su story; el componente no se toca.
- **Lo que se actualiza solo:** un cambio en el `.js` o `.css` de un componente (color, tamaño, espaciado, comportamiento, bug) se ve en Storybook al guardar, sin tocar la story. Los tokens, después de `npm run tokens`, se ven solos en las páginas de Fundamentos.
- **Lo que no se actualiza solo:** la story es un catálogo escrito a mano de lo que existe. Si un componente gana una prop, variante o estado (o cambia el nombre o los valores de una), hay que sumarlo en la **misma tarea** a su story (`args`, `argTypes` y la grilla de variantes) y a su README, y actualizar su fila en DESIGN.md §8 y `docs/components.md`. Si el componente todavía no tiene story, avisarlo en el mensaje final.
- **Reiniciar Storybook** (cerrar el proceso y `npm run storybook`) cuando cambia `.storybook/main.js` o `preview.js`, o si algo que existe en el repo no aparece en el menú. Un servidor viejo es la causa más común. La IA no cierra procesos que no levantó.
- **Pruebas visuales («probemos cómo se vería…»):** si la persona no confirmó que se queda con el cambio, trabajar en una rama `explore/<tema>` y **no commitear** (o commitear solo en esa rama). Nunca mergear a `main` ni subir una exploración. Si el pedido es ambiguo, preguntar «¿es una prueba o un cambio definitivo?» antes de empezar. Cuando la persona decide quedarse con una variante, se pasa a una rama `feat/` con su story, README y docs.
- **Aviso al terminar cada tarea** (mensaje final), siempre que corresponda:
  - qué quedó **sin commitear** o solo en una rama `explore/`;
  - qué quedó **commiteado local sin subir** (`git push` pendiente, y que se sube al terminar el set en curso);
  - qué **docs hay que actualizar** (story, README, DESIGN.md §8, `docs/components.md`) y si ya se hizo;
  - si el cambio toca AGENTS.md, DESIGN.md o CLAUDE.md: falta actualizar su copia en la página 00 Plan del proyecto de Figma;
  - si hay que reiniciar Storybook.
- Dos personas trabajan en el repo: hacer `git pull` antes de empezar, una rama por tarea y nunca dos personas en el mismo componente a la vez.

## Definición de terminado

- Cumple lo pedido en todas sus variantes y estados, en Desktop y Mobile.
- Usa solo tokens semánticos, sin valores sueltos.
- Tiene su story en Storybook con todas sus variantes y estados.
- Se puede usar con teclado, tiene foco visible y pasa el panel A11y de Storybook (o Lighthouse/axe sobre la story).
- Tiene README con sus props (y el link a Figma si tiene set).
- `npm run build` corre sin errores, `npm run test:run` pasa y Storybook no tiene errores en consola.
