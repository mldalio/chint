# AGENTS.md — Chint Argentina

Reglas para todas las IAs que trabajan en este repo (Claude, Codex, Cursor u otras). Los cambios en este archivo y en DESIGN.md se hacen en una rama `docs/` y después se actualiza su copia en la página Plan del proyecto de Figma.

- **Diseño:** leer [DESIGN.md](./DESIGN.md) antes de escribir cualquier componente. Si DESIGN.md y este archivo no cubren algo, **no se inventa**: se deja un `TODO` y se pregunta.
- **Todo sale de Figma.** Cada componente, página, token y texto de interfaz que se construye tiene un nodo en Figma que lo define. Si no existe en Figma, no se construye: se pregunta.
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

1. Variables y componentes de Figma, incluidas la **descripción de cada componente** y la de cada variable
2. DESIGN.md (copia en texto plano en el frame DESIGN.md de la página Plan del proyecto)
3. Fichas `doc/<nombre>` de la página Documentación (si se arma, como en Arq)
4. Este archivo

Excepción: cuando DESIGN.md o la descripción de un componente describen un comportamiento que una variante estática de Figma no puede mostrar, manda el texto.

Qué leer por el MCP de Figma: la página de componentes y la de pantallas finales; tokens, documentación y plan del proyecto como referencia. El MCP puede listar solo algunas páginas: se accede a las demás por su node id.

| Página | Node id |
| --- | --- |
| Componentes | `TODO` |
| Pantallas (finales) | `TODO` |
| Wireframes | `TODO` (solo referencia de estructura; no se construye desde wireframes) |
| Tokens | `TODO` |
| Documentación | `TODO` |
| Plan del proyecto | `TODO` |

`TODO` (equipo): el archivo se llama «Wireframes - CHINT». Confirmar si las páginas de componentes y pantallas finales viven en este mismo archivo o en otro.

## Stack

Web Components nativos, vanilla JS, sin framework · Vite (solo para desarrollar y generar `dist/`) · Style Dictionary · Typesense · Lucide (íconos) · jsDelivr

No se usa React, Storybook ni componentes nativos de Webflow. Los componentes se prueban en `demo/index.html`.

## Estructura del repo

```
tokens/figma/                 ← export de variables de Figma por MCP (una colección y modo por archivo)
tokens/tokens.json            ← generado con npm run tokens:import (no editar)
src/styles/tokens.css         ← generado con npm run tokens (no editar)
src/base/                     ← ChintElement (clase base), icons.js, disclosure.js
src/components/<nombre>/      ← <nombre>.js, <nombre>.css, README.md
src/pages/                    ← un archivo por página con el HTML exacto de su Code Embed de Webflow (se edita acá y se pega en Webflow)
demo/index.html               ← página de prueba: todos los componentes y sus estados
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
- Los tokens se cambian **solo en Figma**. Después: exportar las variables por el MCP de Figma a `tokens/figma/` (una colección por llamada), `npm run tokens:import` (genera `tokens/tokens.json`) y `npm run tokens` (genera `tokens.css`). Se commitean juntos. Nunca editar `tokens.json` ni `tokens.css` a mano.
- Los estilos de texto `role/*` no son variables: se exportan aparte y se aplican como clases o reglas dentro de cada componente.
- Si falta un token, **no inventarlo**: dejar un `TODO` y avisar al equipo.

## Componentes

- Web Components con prefijo `chint-` (`<chint-button>`) y **Shadow DOM**. Dentro del Shadow DOM las clases no llevan prefijo.
- En Figma, nombres de componentes, propiedades, valores y capas están **en inglés** (sin spanglish); las descripciones, en español. En código se mantienen los mismos nombres en inglés: props y variantes **idénticos a Figma** (Type, Open, Size, Show …), escritos en kebab-case como atributos y valores: `type="outline"`, `show-icon`. Los booleanos son atributos de presencia.
- **No son props:** `Breakpoint` (se resuelve con media query) ni los estados de interacción `Hover`, `Pressed` y `Focus` (`:hover`, `:active` y `:focus-visible`). Sí son props los estados que dependen de datos o de la app: `selected`, `current`, `checked`, `value`, `filled`, `error`, `disabled`, `loading`, `open`.
- Todo componente extiende `ChintElement` (`src/base/`). Los íconos salen de `src/base/icons.js` y los desplegables usan `src/base/disclosure.js`.
- Una carpeta por componente en `src/components/<nombre>/` con `.js`, `.css` y `README.md`. El README empieza con el link al nodo de Figma del set.
- Antes de construir un componente, leer: el set en Figma por MCP (variantes, props y variables enlazadas), su **descripción** en Figma (copiada en `docs/components.md`; si no coincide con Figma, manda Figma) y su ficha `doc/<nombre>` si existe. El link al set está en el Anexo A de DESIGN.md. Si las fuentes no coinciden, avisar en vez de elegir.
- Un componente que no está en Figma no se construye, aunque parezca obvio. Tampoco se agregan variantes, estados o props que Figma no tenga (salvo los estados de datos de la demo: cargando, vacío, error).
- **Slots:** en Figma se componentiza con slots siempre que se puede; en código, cada slot de Figma es un `<slot>` con el mismo nombre (en kebab-case). El texto principal llega como slot desde el HTML (indexable), no se genera por JS.
- Los encabezados (h1–h6) se escriben en el HTML de la página con slot; el componente los estiliza con `::slotted()` y nunca crea su propia etiqueta de encabezado.
- **Foco:** siempre `:focus-visible` con un anillo separado (`outline` con el token de borde de foco y `outline-offset: 2px`). El foco nunca cambia el tamaño del componente. El anillo se dibuja solo con navegación por teclado (regla global en `src/base/input-modality.js`, como en Arq).
- Las props booleanas de Figma que vienen activadas por defecto en código van desactivadas por defecto, porque son atributos de presencia. Se aclara en el README del componente.
- **Responsive:** Desktop es la base; Mobile con `@media (max-width: 767px)`. `TODO` (diseño): confirmar breakpoints y si hay modo Tablet.
- **Sin modo oscuro de página.** No hay cards oscuras. Lo único oscuro es el footer (Dark local, ver DESIGN.md §2). Nunca `prefers-color-scheme`.
- Cantidades variables (filas, opciones, archivos) son libres en código aunque en Figma haya un número fijo. Excepción: los grupos de accesorios y relacionados muestran **como máximo 3 filas** (DESIGN.md §8).
- Cada componente se agrega a `demo/index.html` con todas sus variantes de Figma + cargando, vacío, error, texto largo y sin imagen. Se revisa también en 390 px.
- Actualizar `docs/components.md` al crear o modificar un componente.
- Si un valor de Figma no tiene token o un texto no tiene estilo `role/*`: usar el más cercano y dejar un `TODO`.
- Los nombres de imágenes de Figma son placeholders: las imágenes reales vienen de los datos.

## Íconos (Lucide)

- Paquete `lucide` como dependencia de desarrollo; `src/base/icons.js` importa **solo los íconos que usa el sitio** (uno por uno, para que Vite deje afuera el resto) y los expone por nombre. Ningún componente importa Lucide directo.
- No se usa `lucide.createIcons()` ni `data-lucide`: reemplazan íconos en el DOM de la página y no entran al Shadow DOM.
- Los íconos se dibujan con `stroke="currentColor"` y toman el color del texto. Tamaño y grosor de trazo según los tokens de ícono (DESIGN.md §5). `TODO` (diseño): grosor de trazo (Lucide trae 2 por defecto).
- Nombre en código = nombre de Lucide (`chevron-down`, `download`). Si Figma usa un ícono que no es de Lucide, avisar.

## Integración con Webflow

- Prohibido estilar `html`, `body` o selectores globales.
- Todo lo global lleva prefijo: variables `--chint-*`, atributos `data-chint-*`, eventos `chint:<nombre>`, localStorage `chint:<clave>`, `@keyframes chint-<nombre>`, un único global `window.Chint`.
- La tipografía (**Futura BT**) se carga a nivel página en Webflow (Project settings → Fonts, fuente propia subida al proyecto), no dentro del Shadow DOM. `ChintElement` la aplica en cada `:host` para que nada tome la fuente del `body` de Webflow. La licencia de Futura BT permite uso web (confirmado por el equipo).
- Archivos de fuente: Light, Book y Bold (`.TTF`) en `fonts/`, que está en `.gitignore`. Sirven solo para la demo local (`@font-face` en `demo/index.html`); nunca se suben al repo ni se sirven desde jsDelivr.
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

1. El componente está en Figma con todos sus estados y marcado "Ready for dev" en Dev Mode.
2. El pedido de la tarea incluye el link al nodo de Figma (el set del componente o el frame de la pantalla). Sin link, la IA lo busca en el Anexo A de DESIGN.md; si no está, pregunta.
3. Rama `feat/chint-<nombre>`; la IA lo construye leyendo el nodo por el MCP de Figma y siguiendo DESIGN.md y este archivo.
4. Sumarlo a `demo/index.html` con fixtures.
5. Comparar contra Figma en la demo (`npm run dev`).
6. Merge a `main`, actualizar `docs/components.md` y el Anexo A de DESIGN.md.

- Una rama por tarea: `feat/`, `fix/`, `tokens/`, `docs/`. Ramas cortas.
- Hacer pull antes de empezar y antes de mergear a `main`.
- No mergear si el build falla o la demo tiene errores en consola.
- Antes de un release: `npm run build`, commit de `dist/` y tag de versión.
- No modificar archivos fuera del alcance de la tarea.
- Las decisiones se escriben: si no está en DESIGN.md, AGENTS.md o `docs/decisiones.md`, las IAs no lo saben.
- Los pendientes se listan en DESIGN.md §12 y se avisan al equipo en el mensaje final de la tarea.

## Definición de terminado

- Coincide con su nodo de Figma en todas sus variantes, en Desktop y Mobile.
- Usa solo tokens semánticos, sin valores sueltos.
- Está en `demo/index.html` con todos sus estados.
- Se puede usar con teclado, tiene foco visible y pasa un chequeo de accesibilidad (Lighthouse o axe DevTools sobre la demo).
- Tiene README con el link a Figma y sus props.
- `npm run build` corre sin errores y la demo no tiene errores en consola.
