# Decisiones

Registro con fecha. Si una decisión no está acá, en AGENTS.md o en DESIGN.md, las IAs no la conocen.

## 2026-11-30 · Slug de producto generado desde el SKU

- La base no tiene columna de slug. El slug se genera con una regla fija a partir del SKU: `src/data/slug.js` (`skuToSlug`).
- Regla: minúsculas → sin tildes → todo lo que no sea `a-z` o `0-9` pasa a `-` → guiones repetidos se juntan → sin guiones en los extremos. Ejemplo: `NXB-63 1P C10 6kA` → `nxb-63-1p-c10-6ka`.
- Los ítems del CMS de Webflow se cargan con el slug de esta regla.
- Control sobre el CSV del 30/11/2026: 1227 SKU, **0 colisiones**. El script `scripts/accesorios-inferidos.mjs` vuelve a controlarlo cada vez que corre; si aparece una colisión, se avisa al equipo (no se resuelve en código).
- El SKU sigue siendo el identificador. El slug solo arma la URL.

## 2026-11-30 · Accesorios inferidos (provisorio)

- La base no tiene campo de accesorios. Para poder probar el sitio, `scripts/accesorios-inferidos.mjs` los infiere a partir de la descripción, la familia y el SKU de cada producto (por ejemplo «p/NXM-125», «P/NXC SERIES», «para DIR / DOB / BO / HHRIM» con rango de corriente, bobinas por rango y tensión).
- Salidas:
  - `demo/fixtures/accesorios-inferidos.json`: lo que usa `src/data/` en la demo.
  - `docs/accesorios-revision.csv`: un vínculo por fila para que el equipo lo revise.
- Resultado al 30/11/2026: 233 accesorios vinculados a 400 productos (mediana 6 accesorios por producto, máximo 19).
- Accesorios que quedaron sin vínculo porque la descripción no dice a qué producto van: peines CBB, indicadores ND9, borneras NTJ2, casetinas NQ3/NXQ, la unidad de prueba SPTU y las bobinas NXC de 110 V y 380 V para tamaños 265–630, que no tienen contactor de esa tensión en el catálogo.
- **Es provisorio.** Cuando la base tenga el campo real, se borran el script y el JSON, y `src/data/` pasa a leer el campo. La revisión del CSV sirve como punto de partida para cargarlo.

## 2026-11-30 · Tokens: export de Figma y generación de CSS

- Fuente: página **00 Tokens** (`320:258`) del archivo «Wireframes - CHINT». Las variables se leen por MCP (`use_figma`, solo lectura) y se guardan en `tokens/figma/`, un archivo por colección y modo. Estilos de texto y de efecto, aparte (`text-styles.json`, `effect-styles.json`; sin los `QA/*`).
- Pipeline: `npm run tokens:import` → `tokens/tokens.json` (DTCG) → `npm run tokens` (Style Dictionary) → `src/styles/tokens.css` y `src/styles/roles.css`.
- **Tipografía:** Figma tiene `font/family/sans = Inter` y los `role/*` en Inter. En código se usa **Futura BT** (Regular de Figma → Book 400, Bold → 700). Se pisa en `tokens/overrides.json`. Pendiente: corregir la variable en Figma y definir el fallback (hoy `sans-serif` genérico).
- **Modos → media queries** (`tokens/modes.json`): Desktop es la base (`:root`). Mobile `max-width: 767px`, Tablet `768–1023px`, Large `min-width: 1920px`, Wide `min-width: 2560px`. Semantic · Type solo tiene Desktop, Mobile y Wide: Tablet y Large usan los valores de Desktop. Semantic · Color tiene un solo modo (Light).
- **clamp() siempre que se pueda** (pedido del equipo): toda dimensión en rem que cambia entre Mobile y Desktop sale como `clamp(Mobile, interpolación, Desktop)` entre 390 y 1440 px de ancho (los `layout/viewport` de cada modo). Tablet cae dentro de la interpolación y no tiene bloque propio. Large y Wide quedan como escalones porque están por encima del tope de Desktop. Resultado: 40 variables fluidas; escalones solo en Large (4) y Wide (15).
- La descripción de `space/section/padding-top/bottom` en Figma propone `clamp(5rem, 9vw, 9rem)`, que no coincide con los valores por modo de Figma (Mobile 24 px). Se usa el `clamp()` calculado desde los valores; queda pendiente corregir Figma.
- **Nombres CSS:** `--chint-` + nombre de la variable con guiones (no el code syntax de Figma, que no tiene prefijo y en tres casos difiere: `radius/md` → `--radius-control`, `radius/full` → `--radius-pill`, `type/body-sm` → `--type-body-compact`). Pendiente: alinear el code syntax en Figma.
- **Unidades:** color en hex; texto, espaciado, íconos y layout en rem (base 16); radios, bordes, breakpoints y `layout/viewport` en px.
- `radius/full` existe como Primitive y como Semantic: se genera una sola variable (`--chint-radius-full: 999px`).
- Las sombras `elevation/card` y `elevation/overlay` (effect styles) salen como `--chint-elevation-*`.
- `tokens.css` incluye primitivos y semánticos (los semánticos referencian a los primitivos con `var()`); los componentes usan solo los semánticos.

## 2026-11-30 · Gradientes y base de componentes

- Los estilos de pintura `gradient/*` de Figma se exportan a `tokens/figma/paint-styles.json` y salen como `--chint-gradient-*`, igual que las elevaciones. El ángulo se calcula del `gradientTransform` de Figma. Los estilos de pintura `color/*` no se exportan porque repiten las variables.
- `src/base/chint-element.js`: Shadow DOM con tres hojas adoptadas (base con la fuente en `:host`, `roles.css` y la del componente). Las variables `--chint-*` llegan por herencia desde `:root`.
- `src/base/input-modality.js`: publica `--chint-focus-ring` (1 teclado, 0 puntero) en `:root`; los componentes multiplican el grosor del anillo por esa variable. Es lo único que se escribe en `<html>`.
- `src/base/icons.js`: íconos de Lucide importados uno por uno. Como Lucide dibuja en una grilla de 24, el trazo de Figma se escala: `stroke-width = trazo × 24 / tamaño` (16 → 2.25, 20 → 2.1).
- Accesibilidad: `axe-core` como dependencia de desarrollo para auditar la demo.

## 2026-11-30 · chint-button

- Construido desde el set `button` (`414:908`, 80 variantes). Detalle y pendientes en `src/components/button/README.md`.
- `href` define el elemento: con `href` es un `<a>`, sin `href` un `<button>`. Un link deshabilitado pierde el `href` y lleva `aria-disabled`.
- «Show text» de Figma no es atributo: el texto se muestra si el slot tiene contenido.
- El borde va en `::before` con máscara para poder usar `gradient/brand-vertical` y engrosarlo en Pressed sin mover el contenido.
- Size=sm usa los valores de State=Default (padding 12/16, `role/label-lg-strong`), porque en Figma cambian según el estado.
- El anillo de foco usa el token `border/focus` (1 px), no los 2 px que dibuja la variante Focus de Figma. Pendiente de confirmar con diseño.
- Opacidades sin token (40, 80, 12 y 20 %) escritas en el CSS con `TODO`.

## 2026-11-30 · Páginas Plan y Documentación en Figma · forma de trabajo

- **00 Plan del proyecto** (`1344:3493`): copia en texto plano de DESIGN.md, AGENTS.md y CLAUDE.md (un texto por archivo, con la fecha y el commit de la copia). Se reemplaza entera cuando cambia alguno de los tres; si no coincide con el repo, manda el repo.
- **00 Documentación** (`1344:3494`): una ficha `doc/<nombre>` por componente construido (muestra con instancias reales del set, cuándo usarlo, uso en Webflow, props Figma → código, tokens, estados, accesibilidad y pendientes). Las tablas usan el componente interno `_doc/table-row` (`1346:3501`), que no es parte del sitio. Primera ficha: `doc/button` (`1347:3493`).
- Pedido del equipo: commit local por componente y merge local a `main`; `git push` recién cuando está terminado el set en curso (por ejemplo, todos los átomos). Los cambios que un componente nuevo exija en otros ya construidos o en la base se implementan en la misma tarea.

## 2026-11-30 · chint-button-icon

- Construido desde `button/icon` (`841:333`, 45 variantes). Ficha `doc/button-icon` (`1352:3588`).
- El estado Open de la descripción de Figma no existe como variante: en código es el atributo `open`, que pone `aria-expanded="true"` y usa el aspecto de Pressed. Pendiente de confirmar con diseño.
- `aria-controls` se pasa al botón interno por referencia de elemento (`ariaControlsElements`): un id de la página no se puede referenciar desde el Shadow DOM (axe lo marcaba como inválido).
- Cambios en otros archivos: `src/base/action-element.js` (lógica de `<a>`/`<button>`, `href`, `target`, `disabled` y `aria-label`, compartida con button), `enumAttr()` en `ChintElement` y el catálogo completo de íconos de Figma en `src/base/icons.js`.

## 2026-11-30 · Átomos: tag/feature, text/eyebrow, badge/certification, control/checkbox, control/radio, chip/filter

- Nombre de los elementos: el nombre del set de Figma con `/` → `-` y el prefijo (`control/checkbox` → `<chint-control-checkbox>`), igual que `button/icon` → `<chint-button-icon>`.
- **checkbox y radio**: el propio elemento es el control (`src/base/form-control.js`): form-associated (envía su valor en el `<form>`, `reset`, `<fieldset disabled>`, `<label>`), rol y `aria-checked` por ElementInternals, Tab y Espacio. Emiten `input` y `change` como los controles nativos (no `chint:*`, porque son eventos estándar de formulario). Radio: grupo por `name` con flechas y foco itinerante.
- **chip/filter**: es un botón toggle (`aria-pressed`); alterna `selected` con cada clic y emite `change`. Muchos valores de Figma están en hex sin enlazar: se usan los semánticos más cercanos con `TODO`.
- **text/eyebrow**: el host tiene rol `paragraph` por ElementInternals (la descripción pide un `<p>`). El texto va en caja normal y la mayúscula la pone el estilo.
- **badge/certification**: el logo va por slot `logo` (`<img>` con `alt`). Borde real porque en Figma el trazo suma al tamaño (42 de alto).

## 2026-11-30 · Átomos: carousel/dot, carousel/arrow, pagination/item, tab, tab/list, tooltip

- **tab/list** se construyó junto con **tab** aunque no estaba en la lista de átomos: una pestaña necesita su `tablist` para el rol ARIA y la navegación con flechas. Ambos usan ElementInternals (rol `tab` / `tablist` en el host). La línea de 2 px de la pestaña está siempre (transparente en Default) para que no cambie el alto al activarse.
- **tooltip** incluye su disparador `icon/info`. El estado Active de `icon/info` es un dibujo propio (no existe en Lucide): se exportó el SVG de Figma y se sumó a `src/base/icons.js` como `info-filled`; `icon()` ahora soporta íconos de relleno. La burbuja va en el top layer (`popover="manual"`) y se ubica por JS para que la flecha apunte al ícono. `position="auto"` usa Top con mouse y Bottom con táctil, como pide la descripción.
- **pagination/item**: Prev/Next sin texto (en código `show-label` arranca apagado) llevan `aria-label` «Anterior» / «Siguiente», los textos de Figma. Ellipsis se oculta a lectores de pantalla.
- **carousel/dot**: es un botón (lleva a su página) con área táctil agrandada a 24 de alto por `::before`.
- **Arreglo de base**: los contenedores con desplazamiento interno (tab/list) llevan `min-inline-size: 0` en el host para no desbordar grillas y flex en Mobile.

## 2026-11-30 · Limpieza de Figma después de los átomos

- Code syntax Web de las 276 variables Primitive y Semantic = nombre CSS (`var(--chint-…)`). Se resolvieron los tres nombres distintos (`--radius-control`, `--radius-pill`, `--type-body-compact`).
- Descripción de `space/section/padding-top` y `-bottom` corregida: describe los valores por modo y el `clamp()` de código (manda el valor, no la fórmula vieja).
- `elevation/overlay` tiene descripción. `role/label-lg-strong` toma el peso de `type/label-lg/weight-strong`.
- En chip/filter, tooltip, pagination/item y tab se enlazaron a semánticos los valores sueltos o en primitivos que tenían un semántico de igual valor en todos los modos (gap, padding, radio, borde de 1 px, colores). Sin cambios visuales.
- Quedan sin tocar, porque requieren crear tokens o decidir un valor: padding de 14 y gap de 6, opacidades, borde de 1,5 px y anillo de 5 px, anillos de foco de 2 px, ancho máximo de 280 del tooltip, brand/100 y los grises del chip Disabled, gap de 32 de tab/list (el semántico más cercano cambia en Mobile) y la familia tipográfica (Futura BT no está disponible en el entorno de Figma del MCP).

## 2026-11-30 · filter/option

- La fila entera es el control de formulario (`ChintFormControl`): rol checkbox con Control=Checkbox y rol radio con Radio y None (None es selección única según la descripción de Figma). El checkbox o radio visible es un `<chint-control-*>` inerte dentro del Shadow DOM: se reutiliza su dibujo sin duplicar foco ni valor.
- State=Selected se escribe `selected` (como en Figma); en JS también responde a `.checked`, como un control nativo.
- `ChintFormControl` refleja `aria-disabled` en el host además de ElementInternals: axe no lee ElementInternals y marcaba el contraste del texto deshabilitado, que WCAG exime. Aplica también a checkbox y radio.
- En Figma se enlazaron a semánticos los primitivos de filter/option (gap `space/8` → `space/gap/sm`; padding 0, 8 y 12 → `space/padding/none`, `sm`, `sm-md`). `space/5` queda: no tiene semántico.

## 2026-11-30 · filter/group-header y filter/group

- Se crea `src/base/disclosure.js` (lo pedía AGENTS.md): conecta un disparador con su panel (`aria-expanded`, `ariaControlsElements`, `hidden`). Sin animación hasta que haya tokens de movimiento.
- En Figma, cerrar un grupo son dos props (header en Collapsed y Show options apagado). En código es un solo atributo, `open`, para que no puedan quedar desincronizados. El State del header también se escribe `open` (Expanded), como los demás desplegables (DESIGN.md §7).
- El slot Options de Figma es `slot="options"` y el título del header es `slot="title"` en el grupo.
- El grupo emite `toggle` (`detail.open`) al abrirse o cerrarse desde el encabezado, como `<details>`.
- En Figma se enlazaron los gaps del grupo y del header a `space/gap/sm-md` y `space/gap/sm` (antes primitivos `space/12` y `space/8`). El gap entre opciones (`space/6`) queda: no tiene semántico.

## 2026-11-30 · filter/panel-header, filter/panel y filter/drawer

- «Limpiar filtros» es un `<button>` con aspecto de link que emite `chint:clear`. El panel lo intercepta, destilda sus opciones y emite un solo `chint:clear` (no un `change` por opción). Hover con `color/text/link-hover`, el hover de link del sistema: Figma no dibuja Hover.
- Los textos (título, «Limpiar filtros», «Limpiar», «Ver N resultados») llegan por slot desde el HTML. «Ver N resultados» lo actualiza la página con la cantidad que devuelve `src/data/`.
- **filter/drawer** es un `<dialog>` con `showModal()` (DESIGN.md §2 · Capas): foco atrapado, Esc y clic en el fondo cierran, el foco vuelve al disparador. Limpiar no cierra; «Ver N resultados» emite `chint:apply` y cierra. El botón Cerrar lleva `aria-label` «Cerrar» (no hay texto en Figma).
- Layout: base (≥ 768) panel lateral derecho a todo el alto; Mobile pantalla completa. En Desktop la página usa `<chint-filter-panel>` en la columna, no el drawer.
- No se bloquea el scroll de la página de atrás: requiere estilar `html`/`body` (prohibido). Queda `overscroll-behavior: contain` en el body del drawer.
- Ancho de 400 en Tablet con `layout/measure` (400) y scrim con el `::backdrop` nativo, ambos con `TODO`: no hay token.
- En Figma se enlazaron a semánticos de igual valor en todos los modos: gap del header `space/8` → `space/gap/sm`; gaps de 16 del panel → `space/gap/md`; paddings, gap y bordes del drawer → `space/padding/sm`, `sm-md`, `md`, `space/gap/sm-md` y `border/default`. Sin cambios visuales. El color negro del título del drawer queda: requiere decidir el valor.

## 2026-11-30 · dropdown/option, dropdown/menu y field/dropdown

- Figma no tiene una lista de «moléculas»: se siguió con los sets sin construir de la sección 4 · Controles y formularios.
- **field/dropdown** es un select de un valor armado como botón (`aria-haspopup="listbox"`, `aria-expanded`) + listbox con foco real en las opciones (foco itinerante), no un combobox con `aria-activedescendant`: las referencias por id no cruzan el Shadow DOM y Figma dibuja Focus en la opción. Es form-associated (envía el `value` de la opción elegida, `reset()`); si ninguna opción tiene `selected`, vale la primera que se puede elegir, como `<select>`.
- El menú es `position: absolute` en la capa 2 (DESIGN.md §2 · Capas), 8 px debajo del control y con su ancho. Se cierra con Esc, clic afuera, Tab fuera del campo o al elegir.
- **Borde del control**: la descripción de Figma y DESIGN.md §4 piden `color/border/control`; el set está enlazado a `color/border/default`. Se usa `border/control` (≥3:1) y queda como pendiente de diseño.
- **Unavailable** (opción que existe pero no se puede elegir) es un atributo propio, `unavailable`; el texto «No disponible» de Figma va por defecto en el slot `meta`. Disabled y Unavailable se recorren con flechas pero no se eligen.
- Radios: Figma enlaza los primitivos `radius/8` y `radius/16`; en código `radius/sm` y `radius/lg` (mismo valor).
- El alto máximo del menú (308 = 6 opciones + 5 gaps) se calcula con los tokens de la opción. La lista tiene un margen interno del tamaño del anillo de foco para que el desplazamiento no lo recorte.
- Fichas: `doc/dropdown-option` (`1402:4375`), `doc/dropdown-menu` (`1402:4472`) y `doc/field-dropdown` (`1402:4565`).

## 2026-11-30 · Enlaces a semánticos en field/dropdown, dropdown/menu y dropdown/option

- En Figma, el borde del control de field/dropdown pasa de `color/border/default` a `color/border/control`, como pide su descripción (≥3:1, WCAG 1.4.11). Es el único cambio visual: el borde queda más oscuro.
- Radios: `radius/8` → `radius/sm` (dropdown/option) y `radius/16` → `radius/lg` (dropdown/menu y control). Mismo valor.
- El check de dropdown/option Selected queda enlazado a `color/icon/brand`.
- Siguen pendientes: el gap de 6 entre la etiqueta interna y el valor (no hay semántico) y los estados del control que Figma no dibuja.

## 2026-11-30 · variant/option, variant/selector y variant/table-row

- Se crea `src/base/radio-control.js`: radio con atributo `selected` (State=Selected de Figma), form-associated, grupo por elemento + `name` + formulario, flechas y foco itinerante. Lo usan variant/option y variant/table-row. control/radio y filter/option no cambian.
- **variant/option Unavailable se puede elegir** (lo dice la descripción): no lleva `aria-disabled`; los lectores de pantalla reciben «No disponible» (texto de dropdown/option), porque el tachado no se lee. Qué opciones quedan Unavailable y qué atributos cambian al elegirlas es lógica de la página con `src/data/`.
- **Contraste de Unavailable**: `color/text/disabled` sobre `color/bg/subtle` da 1,86:1 y axe lo marca. Como la opción se puede elegir, WCAG no la exime. Se mantiene el color de Figma hasta que diseño decida.
- **Selected de variant/option**: la descripción pide borde de 2 px y la variante dibuja 1 px. En código, 2 px (`border/strong`, «Elemento seleccionado»), sin cambiar el tamaño (1 de borde + 1 de sombra interior).
- **variant/selector**: el valor del encabezado sigue a la opción elegida (escucha `change`); el slot `value` se usa solo sin control. Con field/dropdown en el control, el campo toma el atributo como nombre accesible: se suma la propiedad `fallbackLabel` a `<chint-field-dropdown>`.
- **variant/table-row**: Row es un radio (toda la fila); Header es solo visual (`aria-hidden`). No hay componente de tabla en Figma: la página envuelve las filas en un contenedor con `role="radiogroup"`. La columna del código (220 fija, sin token) mantiene la proporción de Figma con flex para que las columnas se alineen. En columnas angostas el texto corta con guion (`hyphens: auto`).
- En Figma se enlazaron a semánticos de igual valor en todos los modos los primitivos de los tres sets (56 enlaces): `space/16` → `space/padding/md` y `space/gap/md`, `space/12` → `space/padding/sm-md`, `space/20` → `space/padding/md-lg`, `space/8` → `space/gap/sm`, `space/4` → `space/gap/xs`, `radius/16` → `radius/lg`. Sin cambios visuales.
- Fichas: `doc/variant-option` (`1410:4512`), `doc/variant-selector` (`1410:4591`) y `doc/variant-table-row` (`1410:4686`).

## 2026-11-30 · control/view-switcher

- Reutiliza `<chint-button-icon>` sm, como el set de Figma: la vista activa en Type=Primary y la otra en Tertiary. Cada botón lleva `aria-pressed` en su `<button>` interno (se pone desde el selector, sin cambiar button/icon).
- Nombres accesibles «Lista», «Grilla» y grupo «Vista»: Figma no tiene textos; salen de los valores de Active view y de la descripción de los íconos.
- En Figma, el fondo blanco suelto de las dos variantes se enlazó a `color/bg/page` (mismo valor).
- Ficha `doc/control-view-switcher` (`1414:4626`). Con esto queda construida toda la sección 4 · Controles y formularios.

## 2026-11-30 · Cambios de diseño en variant/option y control/view-switcher (pedido del equipo)

- variant/option Unavailable: el texto y el tachado pasan de `color/text/disabled` a `color/text/tertiary` en Figma y en código. La opción se puede elegir, así que necesita contraste AA (ahora ≈ 6:1 sobre `color/bg/subtle`; antes 1,86:1).
- variant/option Selected: el borde de la variante pasa a 2 px enlazado a `border/strong`, como decía la descripción. El código ya lo dibujaba así.
- control/view-switcher: la descripción del set suma los nombres accesibles («Lista», «Grilla», grupo «Vista»), que ahora están en Figma.

## 2026-11-30 · product/spec-row, product/table-header y product/spec-group

- **Cambio de diseño en Figma:** el valor de product/spec-row pasa de `role/body-strong` a `role/body`. Las 200 filas de la pantalla 06 Ficha (y las de product/spec-group) ya lo mostraban en regular; el set estaba desactualizado.
- En Figma se enlazaron los valores sueltos: padding lateral de 24 → `space/padding/lg` y gap de 24 → `space/gap/lg` (24 en Desktop; la fila Mobile tiene sus propios valores), Mobile 16/12/4 → `space/padding/md`, `space/padding/sm-md`, `space/gap/xs`, gap de 8 → `space/gap/sm`, radio de 8 del grupo → `radius/sm`. Quedan sin token el padding vertical de 14 y el gap de 10.
- Layout (Desktop · Mobile) no es prop: la fila se apila con `@media (max-width: 767px)`.
- El ícono info de la fila es un `<chint-tooltip>` (ya construido) que la página pone en el slot `info` solo si hay explicación de la característica (`TODO` datos: campo con la explicación).
- Semántica: las filas son `row` (característica `rowheader`, valor `cell`) dentro de un contenedor `role="table"` nombrado con el título del grupo. El rol de la fila va también como atributo en el host porque axe no lee ElementInternals.
- La cantidad («5 datos») llega por slot: la arma la página con los datos.
- product/table-header se usa en la pantalla 06 Ficha junto con product/spec-group, que tiene su propio encabezado. Se construyó igual y queda como pendiente confirmar si hace falta.
- Fichas: `doc/product-spec-row` (`1421:4647`), `doc/product-table-header` (`1421:4725`) y `doc/product-spec-group` (`1421:4780`).

## 2026-11-30 · product/related-row, product/see-more y product/group-header

- **related-row**: un solo link por fila. El nombre es un `<a href>` cuya área se estira sobre la fila con `::after`; el botón «Ver» (`<chint-button>` Secondary lg con flecha, como la instancia de Figma) es solo visual (`inert`, `aria-hidden`). Así toda la fila es clickeable sin anidar elementos interactivos ni repetir el link.
- **placeholder/image** no es de Lucide: se exportó el SVG de Figma y se sumó a `src/base/icons.js` como `placeholder-image` (marco con trazo, sol y montaña rellenos), en `currentColor`. Su opacidad de 45 % y el lado de 28 no tienen token.
- La miniatura de 52 no tiene token: se calcula como el alto de los dos textos de la fila (`role/body-lg` + `role/body-sm`), que es lo que mide en Figma.
- **see-more** y **group-header** son `<button aria-expanded>` con atributo `open` y evento `toggle`. Quién muestra u oculta las filas es product/related-group (próximo) o la página.
- `all: unset` en un `<button>` pisa la clase `role-*` si están en el mismo elemento (las dos son de una clase y la hoja del componente va después): el texto va en un `span` con la clase.
- En Figma se enlazaron `radius/8` → `radius/sm` y `radius/4` → `radius/xs` (mismo valor) en related-row y see-more.
- Fichas: `doc/product-related-row` (`1425:4751`), `doc/product-see-more` (`1425:4851`) y `doc/product-group-header` (`1425:4914`).

## 2026-11-30 · Cambios de diseño en product/related-row y product/see-more (pedido del equipo)

- related-row en Mobile (menos de 768): con Show button, la fila termina en la flecha en lugar del botón «Ver», que no entraba junto al texto. Está en la descripción del set y en código con `@media (max-width: 767px)`.
- related-row: la miniatura tiene padding `space/padding/2xs` y la imagen la llena (46 en vez de 45 fijo); placeholder/image pasa de 28 a 24, enlazado a `icon/lg`. Queda sin token la opacidad de 45 % del placeholder.
- see-more: con el grupo abierto el texto pasa a «Ver menos ↑» (descripción del set; en código slot `open-label`).
- Al escribir descripciones de componentes por la API de Figma hay que pasar texto plano: la lectura devuelve las comillas y los signos escapados (`&quot;`) y si se reescriben así quedan escapados dos veces.

## 2026-11-30 · Tokens de opacidad (pedido del equipo)

- Nueva colección `1 · Primitive · Opacity` (modo Value): `opacity/12`, `20`, `40`, `45`, `80`, sin scopes (no se usan directo).
- Semánticos en `2 · Semantic · Dimension`, con alias al primitivo en los 5 modos y scope Opacity: `opacity/disabled` (40), `opacity/pressed` (80), `opacity/overlay-hover` (12), `opacity/overlay-pressed` (20), `opacity/placeholder` (45). Code syntax `var(--chint-opacity-…)`.
- Figma guarda la opacidad de 0 a 100: `scripts/tokens-import.mjs` trata `opacity/*` como número y lo divide por 100.
- En Figma quedaron enlazados: button On dark Disabled (`opacity/disabled`), Tertiary On dark Pressed (`opacity/pressed`) y placeholder/image (`opacity/placeholder`). Los rellenos al 12 y 20 % de Secondary On dark no se pueden enlazar (Figma no enlaza la opacidad de una pintura): en código usan `opacity/overlay-*` con `color-mix()`.
- Código: button y product/related-row usan los tokens; se quitan sus `TODO` de opacidad.

## 2026-11-30 · product/compatibility-link y list/check-item

- **compatibility-link**: todo el bloque es un solo `<a>` (lo pide la descripción) con miniatura, Title, Detail y Action adentro; el nombre accesible es todo el texto. El destino (`href`) lo pone la página (pestaña Compatibilidad).
- El set no tiene variante sin foto: si no llega imagen por el slot `image`, la miniatura no se muestra (regla de datos faltantes), en lugar de dibujar placeholder/image.
- Miniatura de 48 sin token: se calcula como dos líneas de `role/body`. Imagen de 41 → padding `space/padding/2xs` (42). Gap de 2 entre textos → `space/gap/none`. Radios `radius/8` y `radius/4` (primitivos en Figma) → `radius/sm` y `radius/xs`.
- **check-item**: el ✓ de Figma es un carácter de texto en `color/text/success`, no un ícono: se respeta, con `aria-hidden`. El host es `role="listitem"` y la página lo pone dentro de un `<ul role="list">` (con `role` explícito, axe acepta ítems que no son `<li>`).

## 2026-11-30 · stat/item

- La prop «Style» de Figma no puede ser atributo: `style` es global en HTML. En código es `type` (`card` · `divider`), el nombre que pide la convención de DESIGN.md §8; queda pendiente renombrarla en Figma.
- Value, Label y Description llegan por slots con el mismo nombre (texto indexable desde el HTML).
- Divider: el padding usa los primitivos `space/16` y `space/24` en Figma. En código, `space/padding/md` y `space/padding/lg` (en Mobile 20 en vez de 24, fluido).

- Fichas: `doc/product-compatibility-link` (`1441:4841`), `doc/list-check-item` (`1441:4911`) y `doc/stat-item` (`1441:4961`).

## 2026-11-30 · section/heading (pedido del equipo)

- En Figma la prop «Variant» (Default · Variant2) pasa a **Breakpoint (Desktop · Mobile)**, como pide la convención. En código no es prop: `@media (max-width: 767px)` apila el enlace debajo del título y pasa el título de `role/heading-2` a `role/heading-3`.
- El título es un encabezado de la página en el slot `title` (el componente no crea encabezados) y se estiliza con `::slotted()` con los tokens del rol, porque las clases `role-*` del Shadow DOM no alcanzan al contenido del slot.
- El enlace se ve con `show-link` y `href` (Show link viene activado en Figma: en código es atributo de presencia). Con `target="_blank"` suma `rel="noopener"`.
- El acento (`accent`, Menu=Menu2) se dibuja dentro del componente como barra decorativa (`aria-hidden`) con `gradient/brand-vertical`; sus medidas (8 × 32) y el gap de 10 no tienen token.
- section/header (`573:1114`) está deprecado en Figma: no se construye.
- En Figma, los gaps de 16 y 8 del set se enlazaron a `space/gap/md` y `space/gap/sm`.

## 2026-11-30 · faq/item (pedido del equipo)

- El set no tenía estado abierto ni capa de respuesta. Pedido del equipo: se construye con slot `answer` y el ícono `minus` al abrir. La respuesta va en `role/body`, `color/text/secondary`, a `space/gap/sm` de la pregunta; quedó escrito en la descripción del componente en Figma, con el pendiente de dibujar la variante abierta.
- La pregunta es un `<button aria-expanded>` y la respuesta una región nombrada por la pregunta, conectadas con `src/base/disclosure.js`. Atributo `open` y evento `toggle`; cada ítem abre y cierra por su cuenta.
- En Figma, el texto de la pregunta (Inter 16 Bold suelto) pasa a `role/body-strong` y el padding vertical de 20 se enlaza a `space/padding/md-lg`.

## 2026-11-30 · document/row (pedido del equipo)

- Correcciones en Figma: el botón Descargar pasa de `arrow-right` a `download`; se quitan las props Format y Type, que no estaban conectadas a ninguna capa; las variantes decían «Acciones: Ver y Descargar» pero solo dibujaban Descargar: queda una sola acción; el título de Layout=Stacked medía 1 px de alto y ahora ajusta su alto; los gaps y paddings de 12 y 16 se enlazan a `space/gap/sm-md`, `space/gap/md`, `space/padding/sm-md` y `space/padding/md`, y los radios a `radius/xs`. Además, las variantes estaban fuera de los límites del set (no se veían al exportar): se reubicaron dentro sin moverlas en el lienzo.
- Layout no es prop: Inline en Desktop y Tablet, Stacked con `@media (max-width: 767px)`.
- El botón es `<chint-button>` Primary md con ícono `download` y `href` al archivo; sin `href` no se muestra. Su nombre accesible suma el título del documento, porque todas las filas dicen «Descargar».
- El ícono de archivo es un vector propio de Figma (dice «PDF»): se exportó a `src/base/icons.js` como `file-pdf`, en su grilla de 36 (nuevo mapa `VIEWBOX` para íconos que no usan la de 24).

## 2026-11-30 · Ajustes en Figma de stat/item y product/compatibility-link (pedido del equipo)

- stat/item: la prop «Style» pasa a **Type** (Card · Divider) en Figma, así coincide con el atributo `type` del código. El padding de Divider se enlaza a `space/padding/md` y `space/padding/lg` (en Mobile, 20 en vez de 24).
- product/compatibility-link: los radios pasan de los primitivos `radius/8` y `radius/4` a `radius/sm` y `radius/xs` (mismo valor).
- Fichas: `doc/section-heading` (`1448:4897`), `doc/faq-item` (`1448:4994`) y `doc/document-row` (`1448:5072`); `doc/stat-item` y `doc/product-compatibility-link` actualizadas. Con esto queda construida toda la sección 5 · Contenido y datos.

## 2026-11-30 · Tokens size/* y espacios normalizados (pedido del equipo)

- Nuevos semánticos en `2 · Semantic · Dimension` (scope Width/Height, mismo valor en los 5 modos): `size/thumbnail` (52), `size/accent-width` (alias `space/8`) y `size/accent-height` (alias `space/32`). `size/thumbnail` no tiene primitivo de 52: va con valor directo, como `layout/*`.
- Se unifican las miniaturas en 52: product/compatibility-link pasa de 48 a 52 (imagen que llena la miniatura con `space/padding/2xs`, como related-row). En document/row el ícono de 36 sale de `size/thumbnail` − 2 × `space/padding/sm`.
- Espacios fuera de escala normalizados en Figma al valor que ya usaba el código: 2 → `space/gap/none` (compatibility-link) y 10 → `space/gap/sm` (section/heading).
- Los tokens nuevos se sumaron a los cinco `tokens/figma/semantic-dimension.*.json` con los mismos datos que tienen en Figma (nombre, valor o alias, descripción y code syntax).

## 2026-11-30 · Pendientes de la sección 5 resueltos (pedido del equipo)

- **faq/item** pasa a set (`1454:10229`) con State (Closed · Open) y la prop de texto Answer. La pregunta y el ícono van en una fila (Header); la respuesta (`role/body`, `color/text/secondary`) se ve solo en Open, a `space/gap/sm`, y el ícono pasa a minus. La variante Closed conserva el id `573:1133`: las 5 instancias de la Home siguen enlazadas con sus preguntas.
- **document/row** suma la prop Format (Pdf · Other): Other usa icon/document (`file-text`, `icon/lg`) en `color/icon/brand`. En código, atributo `format` (`pdf` por defecto, como en Figma); lo pone la página según el formato del archivo.
- Pasan a `size/thumbnail`: product/related-row, product/compatibility-link (de 48 a 52) y document/row. section/heading usa `size/accent-width` y `size/accent-height`.

## 2026-11-30 · Logo On dark y piezas del mega menú (pedido del equipo)

- **logo** (`836:217`): las variantes Size3 y Size4 (logo blanco) pasan a la prop Tone (Default · On dark), como en button. Size4 se rehízo en tamaño md (101 × 24). En código, atributo `tone` (`default` · `on-dark`).
- Nuevos semánticos en `2 · Semantic · Dimension` (scope Width/Height, alias en los 5 modos): `size/thumbnail-lg` (alias `space/80`, imagen de card/family sm), `size/accent-sm-width` y `size/accent-sm-height` (alias `space/6` y `space/24`, accent Menu=Default).
- Normalizado en Figma: imagen de card/family md de 56 a `size/thumbnail` (52); padding de 10 de menu/family Desktop a `space/padding/sm`; borde izquierdo de 3 de menu/primary Mobile Current page a `border/strong` (2); radio de menu/primary Mobile Focus a `radius/lg` (como el resto de Mobile); gaps sueltos enlazados (`space/gap/xs` Desktop, `space/gap/sm-md` Mobile y menu/family).
- card/family Hover: título, detalle, fondo e imagen pasan de hex a `color/text/brand`, `color/text/secondary`, `color/bg/page` y `color/bg/muted`.
- **menu/family**: la variante State=Hover pasa a State=Selected (la familia cuyas subfamilias se muestran), como ya decía su descripción. En código es el atributo `selected`.
- menu/primary Desktop Hover sigue sin estilo `role/*` (variables de `role/body` enlazadas): si se aplica el estilo, el subrayado del Hover se propaga a todas las variantes del set.

## 2026-11-30 · Navbar y mega menú (pedido del equipo)

- **Familias del mega menú:** Nivel 1 = `Macro_Familia`, Nivel 2 = `Familia` del CSV, con la cantidad de productos. `scripts/familias.mjs` arma `demo/fixtures/familias.json`; `src/data/familias.js` (`getMenuFamilies`) lo lee. Con Typesense será una consulta facetada con la misma interfaz.
- **Nombres visibles:** la base trae códigos en mayúsculas. Provisorio: `src/data/nombres-familias.json` (código → nombre y orden), con los nombres de Figma. Lo que no está en la tabla se muestra con el código de la base, al final.
- **Imagen de cada subfamilia:** la base no tiene campo; provisorio: la `URL_Imagen` del primer producto de la familia que tiene imagen. Si no carga, la card queda sin imagen.
- **URLs:** `/productos/<familia>/<subfamilia>`, con la regla de slug del SKU (`docs/urls.md`).
- **Apertura del mega menú:** con clic o Enter en Productos (no con hover); Esc, clic afuera o salir con Tab lo cierran. Pasar el puntero o el foco por una familia la selecciona.
- Los links del navbar llegan desde el HTML (`<a slot="links">`) para que sean indexables; el componente arma con ellos la barra y el drawer.

## 2026-11-30 · Footer (pedido del equipo)

- El footer de Figma estaba enlazado a primitivos (`space/80`, `space/56`, `space/96`…). Pasa a semánticos fluidos: padding `space/padding/4xl` (arriba), `space/padding/xl-2xl` (abajo) y `layout/gutter` (lados); gap `space/gap/3xl` (antes 56, normalizado a 64 en Desktop); columnas `space/gap/5xl`; padding de columna `space/padding/lg`. Cada variante tiene su modo explícito de `2 · Semantic · Dimension` (Desktop, Tablet, Mobile): antes resolvían todas en Mobile.
- Íconos de redes: en el footer de Figma Instagram tenía trazo gris y YouTube relleno blanco con trazo gris. Pasan los cuatro a trazo `color/icon/inverse` sin relleno. En código son `social-*` en `src/base/icons.js` (SVG de Figma, grilla de 20, trazo 1.75).
- Contenido por slots desde el HTML (indexable); el componente lo dibuja con sus estilos para que no tome los de Webflow.

## 2026-11-30 · Pendientes de navegación resueltos (pedido del equipo)

- `layout/navbar-height` pasa de 56 a 80 (el alto real de la barra en todas las variantes del navbar).
- Nuevo `size/menu-column` (280, mismo valor en todos los modos): ancho de la columna de familias del mega menú.
- Normalizado en Figma: menú → Buscar del navbar a `space/gap/xl-2xl` (antes 42, 36 y 32 según la variante); gap del menú de Wide a `space/gap/lg` (estaba en `space/gap/sm-md`); acciones de Tablet y Mobile a `space/gap/sm`; gap de 7 entre familias a `space/gap/sm`; padding vertical de 14 de la barra de nivel del drawer a `space/padding/sm-md`; descripción del footer de 360 a `layout/measure` (400).
- Modos explícitos de `2 · Semantic · Dimension` en las variantes del navbar (Desktop, Large, Wide, Tablet, Mobile) y en los frames de 02 Mega menu: antes resolvían en Mobile (por ejemplo, el navbar Desktop dibujaba 20 de margen lateral en lugar de 40).

## 2026-12-01 · Ficha de producto: datos provisorios

- **Fuente:** `scripts/productos.mjs` arma `demo/fixtures/productos.json` desde el CSV (1227 SKU). `src/data/productos.js` lo lee por `fetch` desde `config.productsUrl` (`src/config.js`), así el JSON no entra en `dist/chint.js`. Con Typesense cambia solo `src/data/productos.js`; la interfaz (`getProductPage(slug)`) se mantiene.
- **Grupos de especificaciones (pedido del equipo: «mostrar el grupo provisional hasta que exista el campo»):** se usan los 4 títulos de Figma (Generales · Eléctricas · Mecánicas e instalación · Normas y certificaciones) y cada columna `U_` se asignó a uno analizando el CSV (`src/data/grupos-especificaciones.js`). Se suman las filas SKU, Dimensiones (an × al × pr, de `Ancho_cm` × `Alto_cm` × `Largo_cm`) y Peso (`Peso_kg`), con las etiquetas de Figma. Cuando la base tenga el campo de grupo, se borra la asignación.
- **Variantes (pedido del equipo):** un grupo de variantes es una `Familia` + `Sub_Familia` marcada «Variante» en `chint-filtros.csv` con más de un SKU. Los ejes son las columnas de filtro de esa subfamilia (las dos columnas de filtros del CSV, mapeadas a su `U_`) cuyo valor cambia dentro del grupo. Resultado: 120 grupos, 710 SKU. Las opciones se ordenan con orden numérico. Una combinación que no existe queda Unavailable y lleva al primer SKU con ese valor.
- Como `U_Tipo_proteccion` tiene valores que no corresponden (docs/typesense-schema.md · Calidad de datos), a veces aparece como eje (por ejemplo NXC-25: «AMARILLO» y «FIJO»). Se muestra como llega: se corrige en la base.
- **Productos relacionados:** la base no tiene el campo. Provisorio: otros productos de la misma `Familia`, sin las variantes del propio producto, hasta 10.
- **Accesorios y compatibilidad:** `demo/fixtures/accesorios-inferidos.json` (decisión 2026-11-30), agrupados por `Sub_Familia` del producto vinculado.
- **Ficha de un accesorio:** si el producto es accesorio de otros (y no tiene accesorios propios), la pestaña activa es Compatibilidad, como en Figma.
- **URL de la ficha:** sigue sin definir (`docs/urls.md`). El componente usa `href-template` (por defecto `/productos/{slug}`).

## 2026-12-01 · Ajustes de la ficha (pedido del equipo)

- **product/group-header:** la cantidad pasa a una pastilla sólida `color/bg/brand` con el número en `color/text/on-brand` (antes `bg/brand-subtle` + `text/brand`, poco contraste sobre `bg/subtle`). Cambiado en Figma y en código.
- **product/spec-group:** sin cantidad de datos en el encabezado. En Figma se quitó la propiedad Count; en código, el slot `count`.
- **variant/option Unavailable:** fondo `color/bg/page`, borde punteado en `color/border/control` (visible) y texto en `color/text/tertiary`, sin tachado. Al elegirla lleva a la ficha del producto que tiene ese valor (ya era así). Cambiado en Figma (variante y descripción) y en código.
- **Chips de card/product (PROVISORIO):** la base no dice qué atributos mostrar. Se usan los valores de las columnas de filtro de la subfamilia del producto (`chint-filtros.csv`, columnas «Filtros detectados» y «Filtros disponibles», en ese orden), hasta 4. Los genera `scripts/productos.mjs` (campo `pills`); 1133 productos tienen chips. **Cambio 2026-12-23:** tope de 3 chips por card (antes 4).
- **Claves Familia|Sub_Familia normalizadas (NFC):** los dos CSV codifican distinto algunas tildes (por ejemplo «Contactor de Vacío»); sin normalizar, esas subfamilias no encontraban sus filtros.
- **Imágenes rotas:** 298 productos sin foto (35 sin URL, 263 con URL que no responde). Lista para el equipo en `docs/imagenes-revision.csv`.
- **variant/option Unavailable (cambio):** borde punteado claro en `color/border/default` (guiones de 8 con separación de 4), texto en `color/text/disabled` y tachado. Pedido del equipo; cambiado en código y en Figma (en Figma el tachado es una línea, porque el texto está enlazado a la propiedad Label). `text/disabled` no llega a 4.5:1.
- **Selector de variantes con muchas opciones:** en el catálogo, 233 de 483 atributos con más de 6 opciones no tenían ninguna alternativa válida y la mediana de opciones válidas era del 14 %. Regla: hasta 6 opciones, todas como variant/option (las inexistentes en Unavailable, tachadas); más de 6, se cuentan solo las válidas: 6 o menos, variant/option solo con las válidas; más, field/dropdown solo con las válidas. Con una sola válida queda un chip Selected.
- **Especificaciones en bold:** título del grupo en `role/body-lg-strong` y valores en `role/body-strong`. Cambiado en código y en Figma (componentes e instancias de 00 Componentes y 06 Ficha).
- **product/spec-group acordeón:** chevron en el encabezado (como product/group-header); abierto por defecto en la ficha. El título sigue siendo el `h2` de la página y el disparador es el chevron (`<button aria-expanded>`); un clic en todo el encabezado también abre y cierra. En Figma el componente muestra el estado abierto y la descripción explica el cerrado.
- **Tooltips de especificaciones (BORRADOR PROVISORIO):** la base no tiene la explicación de cada característica. Claude redactó un texto corto por característica en `src/data/ayudas-especificaciones.js` para que el equipo lo revise; se borra cuando exista el campo. Sin texto, la fila no muestra el ícono.
- **Tokens `color/bg/table-header` y `color/bg/container`:** fondos más claros que `bg/subtle` para el encabezado de product/spec-group y product/table-header (`neutral/25` #f9f9f9) y para la caja de product/related-group (`neutral/10` #fdfdfd). Primitivos y semánticos nuevos creados en Figma, exportados y enlazados en los componentes. Las bandas de sección siguen en `bg/subtle`.

## 2026-12-01 · Grupos y etiquetas de accesorios y compatibilidad (aprobado por el equipo)

- **Problema:** los grupos salían de `Sub_Familia`, que en accesorios es casi una por SKU y a veces no corresponde (por ejemplo «Termomagnéticas 63A» mezcla contactos, relés y bloqueos). Un NXM-125 tenía 14 grupos de una fila.
- **Planilla maestra (→ Typesense), hoja Productos, una fila por SKU. Columnas nuevas:**
  - `Serie` (todos los productos): familia técnica a la que se vinculan los accesorios, por ejemplo `NXM-125`, `NXC-09-38`.
  - `Grupo_accesorio` (solo accesorios): lista cerrada de 16 valores (`scripts/accesorios-grupos.mjs` · `GROUPS`).
  - `Etiquetas_accesorio` (solo accesorios): de 1 a 3 valores cortos separados por `;`, en orden de prioridad: función, montaje, tensión, polos, lado.
  - `Compatible_con` (solo accesorios): series separadas por `;` (no SKU: una serie cubre todas sus corrientes y tensiones).
- **Typesense:** `serie: string`, `accesorio_grupo: string (facet)`, `accesorio_etiquetas: string[]`, `compatible_con: string[]`. Accesorios de un producto: `filter_by: compatible_con:=[<serie>]` + `group_by: accesorio_grupo`. Compatibilidad de un accesorio: `filter_by: serie:=[<compatible_con>]` + `group_by: familia`.
- **Ficha:** accesorios agrupados por `Grupo_accesorio`; compatibilidad por `Familia`, con la subfamilia como etiqueta. Cada fila muestra solo las etiquetas que la diferencian dentro de su grupo (las que comparten todas las filas se ocultan), **máximo 2**, como tag/feature junto al nombre (Show pills · Pill 1–2 de product/related-row en Figma; slot `pills` en código).
- **Compatibilidad por serie:** una fila por grupo de variantes (la serie), no una por SKU: Title = subfamilia (nombre de la serie), Detail = código común de los SKU · «N variantes». Lleva a la ficha de la primera variante; ahí el selector elige el resto. La cantidad de la pestaña cuenta series. En todo el catálogo, de 2704 filas a 868 (AX-3X/11: de 40 a 10). En la planilla, `Serie` = grupo de variantes.
- **Nombres:** las filas usan `Descripcion` del CSV (no hay nombre comercial en la base), las de serie la `Sub_Familia`; los títulos de Compatibilidad, el nombre visible de la familia (`nombres-familias.json`) o, si falta, el código de la base (por ejemplo «CONTACTORES»).
- **Provisorio en la demo:** `scripts/accesorios-grupos.mjs` infiere grupo y etiquetas de la descripción; la salida va a `accesorios-inferidos.json` (`grupos`) y a `docs/accesorios-grupos.csv` (lista para pegar en la planilla y corregir). `Serie` y `Compatible_con` por serie todavía no se infieren (hoy `Compatible_con` lista SKU).
- **Resultado:** grupos de accesorios por producto, promedio de 3,9 a 2,9 (máximo de 14 a 6); de compatibilidad, de 3,0 a 1,3 (máximo de 10 a 2).

## 2026-12-01 · Documentos y encabezados de la ficha (pedido del equipo)

- **document/row:** pasa a la misma card que product/related-row (`color/bg/page`, borde `color/border/subtle`, `radius/sm`, `elevation/card`, padding `space/padding/sm-md`) en lugar de la fila con divisor inferior. Mantiene su acción «Descargar». En la ficha, las filas se separan con `space/gap/sm`, como en los grupos de accesorios. Cambiado en Figma (las 4 variantes y la descripción) y en código.
- **product/spec-group:** el encabezado pasa de `color/bg/table-header` a `color/bg/container`, el mismo tono que product/related-group (antes se veía más oscuro). `color/bg/table-header` queda solo para product/table-header. Cambiado en Figma y en código.

## 2026-12-01 · product/related-row: clic solo en la acción (pedido del equipo)

- El área de clic deja de ser toda la fila: el link es el botón «Ver» (`<chint-button href>`, con el Hover, Pressed y foco de button Secondary) o, con `show-arrow` y en Mobile, la flecha (`<a>` con área táctil de 24 y hover en `color/text/link-hover`). El nombre es texto.
- Nombre accesible de la acción: «Ver: <nombre>», porque «Ver» se repite en cada fila.
- Cambiado en Figma (descripción del set, ficha `doc/product-related-row`, copia de DESIGN.md) y en código.

## 2026-12-01 · Foto de la ficha: cuadrada, fija y sticky (pedido del equipo)

- Antes, en Desktop la foto de product/summary tomaba el alto de la columna de datos (Media en `self-stretch` en Figma). En productos con pocos datos (por ejemplo AX-3C/11, sin variantes) la foto quedaba chica.
- Ahora la foto es un cuadro **1:1** en todos los tamaños, como las fotos de la base (750 × 750), con `object-fit: contain`. No depende del alto de los datos.
- En Desktop la foto queda fija arriba (`position: sticky`) mientras se desplazan datos largos, como en la ficha de Macroled.
- Figma: Media pasó a 1:1 y alineada arriba en las cuatro variantes de product/summary (`1315:4993`).

## 2026-12-01 · Foto de la ficha en un panel, zoom, Ampliar y Compartir; navbar fijo (pedido del equipo)

- Cada producto tiene **una sola foto** (`URL_Imagen`): no hay galería ni miniaturas.
- `<chint-product-media>` (Figma product/media `1510:4979` y product/media-viewer `1510:5008`): la foto va en un panel 1:1 `color/bg/subtle` (`radius/xl`) a todo el ancho de su columna, que delimita la foto y la separa de los datos (propuesta A, elegida entre tres). La foto entra entera (`contain`, nunca recortada) aunque sea vertical o apaisada, y `mix-blend-mode: multiply` funde el fondo blanco de las fotos opacas con el panel: en la base hay fotos transparentes y fotos con fondo blanco, y así se ven iguales.
- Zoom al pasar el mouse (Desktop), Ampliar (visor a pantalla completa) y Compartir (copia el enlace; en pantallas táctiles, hoja nativa), como en la ficha de Macroled. Se construyó primero en código y después se pasó a Figma, con los íconos que Figma ya tenía sugeridos (icon/zoom-in e icon/share).
- Tamaño: el panel no supera el alto de la pantalla menos el navbar y 2 × `space/section/lg`, para que foto, migas y Compartir entren en pantalla. Para achicarla o agrandarla se cambia ese descuento.
- El navbar queda fijo arriba (`position: fixed`; el host reserva `layout/navbar-height`). La foto del resumen es sticky debajo del navbar.

## 2026-12-01 · Escala tipográfica: sin crecimiento en Wide, tracking y roles alineados (pedido del equipo)

- **Problema:** en Wide (≥ 2560 px) los textos chicos pasaban a 18 px (`body`, `body-sm`, `label-lg`, `label` y `label-sm` iguales) y los títulos no crecían: un tag de 12 px subía un 50 % y la jerarquía se aplanaba. Entre 1440 y 2559 todo quedaba fijo y en 2560 saltaba.
- **Wide = Desktop** en `2 · Semantic · Type` (Figma). El texto crece de 390 a 1440 px (`clamp()`) y después queda fijo; en pantallas grandes crece el aire (`layout/gutter`, `layout/max-width`), no la letra. El modo Wide se mantiene en Figma por si hace falta un ajuste puntual.
- **`role/body-xl` Mobile 16/24 → 18/28**, para que no sea igual a `body` y `body-lg` en Mobile (cifras de stat/item, tab lg, menú mobile, títulos de panel).
- **`role/label-sm` borrado** (era idéntico a `role/label`; ningún componente lo usaba). Sus 733 usos en Figma (páginas de tokens y wireframes) pasaron a `role/label`; se borraron `type/label-sm/*`.
- **Tracking** en el `letterSpacing` de los estilos: −2 % en display, display-sm y heading-1; −1 % en heading-2 y heading-3. Figma no permite enlazar el tracking a una variable en %, así que vive en el estilo y el export lo lleva a `--chint-type-<rol>-tracking` (em) y a las clases `.role-*`. text/eyebrow: +6 % en su capa Label.
- **Roles alineados:** faq/item (pregunta) y product/compatibility-link (título) pasan a `role/body-lg-strong`, como los demás encabezados de acordeón y títulos de fila; el título «Filtros» de filter/drawer pasa a `role/body-xl-strong`, como filter/panel-header. Cambiado en Figma y en código.
- **Descartado por ahora:** `role/body-sm` 14/20. Se probó en Figma y achicaba 4 px los controles que lo usan y ajustan al contenido (button md 48 → 44, sm 40 → 36, tab sm), así que se volvió a 14/24. Queda pendiente en DESIGN.md §12.

## 2026-12-01 · Ritmo vertical de las secciones: un solo token y sin crecer después de Desktop (pedido del equipo)

- **Problema:** el espacio entre bloques de la ficha no seguía una regla. El resumen usaba `space/padding/2xl` (32 → 48) y el panel de pestaña y la banda de relacionados `space/section/padding-*` (24 → 64), que además subía a 80 desde 1920 y a 128 desde 2560. En 2560 quedaban 128 px arriba y abajo de cada bloque contra 48 del resumen.
- **`space/section/padding-top` y `-bottom`:** Mobile 24 · Tablet 32 · Desktop 48 · Large 48 · Wide 48. Desde 1440 no crece, igual que el texto (decisión anterior del mismo día). Desktop baja de 64 a 48, cerca del 48 y el 60 que dibujaban las pantallas.
- **product/summary usa el mismo token** en lugar de `space/padding/2xl`: resumen, panel y relacionados tienen el mismo aire arriba y abajo en cada ancho (24 · 48 · 48).
- **Figma:** las variantes de product/summary y section/related-products quedan en 48 · 32 · 24 (Desktop y Desktop XL · Tablet · Mobile). No se enlazó la variable porque las variantes no tienen modo propio y Mobile mostraría el valor de Desktop.
- **`space/gap/2xl` Mobile 40 → 32**, igual que `space/padding/2xl`: con el mismo nombre, gap y padding valen lo mismo en todos los modos.
- **Sin cambios:** el footer (padding `4xl` 80, columnas `gap/5xl` 96) mantiene el espaciado de su componente en Figma.
- **06 Ficha (Figma):** el panel de cada pestaña de las 20 pantallas finales (sección `513:2429`) pasó de 60/60, 48/72 o 40/64 a 48 (1440, 1920 y 2560), 32 (Tablet) y 24 (Mobile). Los cuatro frames sueltos fuera de la sección son una versión anterior sin componentes y no se tocaron.

## 2026-12-01 · Buscador del navbar y tokens de sus componentes (pedido del equipo)

- El buscador es el del flujo **Buscador general** (03 Buscador y resultados, `406:1261`): la lupa del navbar abre un panel debajo de la barra en todas las medidas. Las pantallas Desktop de 04 Productos que mostraban la search/bar dentro de la barra pasaron a la instancia de `navbar` (lupa).
- search/bar: manda lo construido (variantes). La descripción de Figma se actualizó: sin botón Buscar, texto escrito en peso strong y limpiar con button/icon Tertiary sm.
- Panel: `elevation/overlay` (como los demás paneles que se abren encima). Paddings y gaps enlazados en Figma: `space/padding/xl` arriba, `space/padding/xl-2xl` abajo, `layout/gutter` a los lados (también en Mobile), gaps `space/gap/sm-md`, `md` y `xs`.
- Sin resultados (estado 4 nuevo en el flujo): «No encontramos productos para “…”. Probá con otro código o modelo.», sin enlace a resultados.
- Sin «búsquedas frecuentes» en el estado 1 hasta que haya datos que las alimenten.
- Tokens nuevos `size/thumbnail-sm` (40) y `size/thumbnail-xs` (32) para la miniatura de search/suggestion; el placeholder pasa a `icon/lg` · `icon/md` y las barras del esqueleto a alturas de `space/padding/*`.
- pagination/item lleva el estilo `role/body-strong`; el gap de pagination, `space/gap/sm`.
- Ranking provisorio de sugerencias (`src/data/buscar.js`): código que empieza igual, código que lo contiene, familia que empieza igual, descripción que empieza igual. Lo reemplaza Typesense.

## 2026-12-01 · Listado de productos (04 Productos)

- **Niveles:** Productos (todas) → categoría (`Macro_Familia`) → familia (`Familia`), con las URLs de `docs/urls.md`. En Productos y en una categoría, la columna lateral muestra el nivel siguiente (navegación, sin opción marcada). **Los filtros técnicos aparecen recién en una familia** (nota de Figma «Datos Macroled → CHINT»; aprobado por el equipo). La pantalla 2 de Figma (Riel DIN) muestra filtros técnicos en la categoría: no se siguió. (Cambiado el 2026-12-01: ver «Filtros en la categoría».)
- **Filtros de una familia (PROVISORIO, `scripts/productos.mjs` → `families` en `productos.json`):** las columnas de filtro de sus subfamilias en `chint-filtros.csv` («detectadas» primero, después «disponibles»), solo las que tienen más de un valor en la familia. Si las subfamilias son tipos de producto («Categoría») y hay más de una, va primero el filtro «Tipo de producto» (Figma, Accesorios Riel DIN). Las subfamilias «Variante» no se muestran: se desarman en los filtros técnicos.
- **Conteos:** entre opciones de un filtro es «o», entre filtros «y». El conteo de una opción no cuenta la selección de su propio filtro. Opción en 0: deshabilitada, no oculta (regla de filtros de Figma).
- **Paginación híbrida:** 24 por página, «Cargar más productos» y números debajo; en Mobile solo «Cargar más». Filtros y página quedan en la URL (`?polos=2P&pagina=2`) para volver de una ficha al mismo lugar.
- **Vista lista (PROVISORIA, pedido del equipo):** Figma muestra el selector Lista/Grilla pero no tiene la vista Lista. Hasta que exista, la lista usa filas de product/related-row (miniatura, código, descripción, hasta 2 chips y «Ver»). En Mobile el selector está oculto en Figma: siempre grilla.
- **Videos y notas:** la banda llega por slot desde el CMS del blog de Webflow (`articles-title` y `articles`); la base de productos no tiene artículos. Sin artículos, no se muestra.
- **button:** Figma sumó Show counter + Counter (Size=sm) para el botón Filtros con filtros aplicados. En código: `show-counter` y slot `counter`.
- **Tablet:** 2 cards por fila, como Figma (por `clamp()`, `layout/card-min` a 768 dejaría 3 cards con los botones cortados).
- **Demo:** con `npm run dev`, las URLs `/productos/…` sirven `demo/productos.html` (`vite.config.js`, solo en desarrollo).

## 2026-12-01 · Buscador y «Ordenar por» en el listado (aprobado por el equipo)

- **Buscador del nivel:** search/bar debajo del título en las 20 pantallas de 04 Productos (Compact en Mobile). Busca dentro del nivel actual por código y descripción, sin mayúsculas ni tildes, todas las palabras. Filtra la grilla en el lugar (sin cambiar de página) y recalcula los conteos de los filtros. Queda en la URL como `?q=`. El buscador del navbar sigue buscando en todo el catálogo.
- **Ordenar por:** Recomendados (orden de la base, por defecto) · Código A–Z · Código Z–A. Con texto buscado se suma «Más relevantes» y pasa a ser el de por defecto (código que empieza igual, código que lo contiene, descripción). En la URL como `?orden=` solo si no es el de por defecto.
- **results/toolbar** pasa a 00 Componentes (antes local de 03) y es la barra de 03 Resultados y 04 Productos: Filtros (Tablet y Mobile), chips + «Borrar filtros», cantidad, orden y vista. En Mobile y Tablet, dos filas y el orden solo con el valor. Cambia de lugar la cantidad en 04 Desktop: ahora va a la izquierda, después de los chips (como en 03).

## 2026-12-01 · Barra de resultados unificada (aprobado por el equipo)

- El buscador del nivel pasa del encabezado a results/toolbar, en la fila de la cantidad, el orden y la vista, alineado con el borde de la grilla: filtra la grilla, así que va pegado a ella. El encabezado queda solo con el título.
- Los controles de la barra miden 48 y comparten lenguaje: search/bar y field/dropdown suman **Size=sm** (radius/md, borde color/border/default, sin sombra); control/view-switcher pasa a 48 con border/default. Antes medían 64, 58 y 50 y el dropdown tenía border/control (#919191) con sombra, lo más llamativo de la página.
- **border/control** se mantiene en field/dropdown md (formularios). En la barra se usa border/default: el texto «Ordenar por: …» y la flecha identifican el control (WCAG 1.4.11 pide contraste del borde solo cuando el borde es lo que identifica el control).
- Chips de lo aplicado y «Borrar filtros» en una fila debajo, solo con filtros aplicados.
- Grilla de 04: como máximo 4 columnas (Figma 1920 y 2560); con 5 se cortaba el texto de los botones.

## 2026-12-01 · results/toolbar: cantidad arriba

- Pedido del equipo: en 04 Productos (y 03 Resultados) la cantidad («24 de 43 productos») va en su propia fila, arriba de la barra. En Desktop, el buscador ocupa todo el ancho que queda junto a «Ordenar por» y la vista.
- En la variante Mobile (Tablet y Mobile): cantidad · buscador · Filtros + chips · «Ordenar por» a todo el ancho (+ vista en Tablet). (Cambiado el 2026-12-01: ver «Navegación dentro de Filtros».)
- Se cambió primero el set results/toolbar (`1558:9689`) en Figma, con su descripción; las pantallas de 04 Productos lo heredan por instancia.

## 2026-12-01 · Filtros en la categoría (provisorio)

- Pedido del equipo: el nivel categoría (`Macro_Familia`) también muestra filtros técnicos, debajo de la navegación de subfamilias (Figma: 04 Productos, «2 · Riel DIN», Desktop · 1440).
- Con los datos de hoy, sumar todo lo que comparten las familias da filtros ilegibles (Corriente con 99 valores en Comando Motor, «20 kA» dentro de Corriente, colores y descripciones dentro de «Tipo de protección»). Por eso se usa una **lista fija por categoría**, solo con características de pocos valores bien cargados: `src/data/filtros-categorias.json`.
- Lista inicial (a confirmar por el equipo): Polos en Riel DIN, Interruptor caja moldeada y Seccionador y conmutador; Tensión en Factor de potencia; Tipo de montaje en Medición. Un filtro con un solo valor en la categoría no se muestra.
- Mismo comportamiento que en una familia: conteos, opciones en 0 deshabilitadas, chips, URL (`?polos=2P`) y bottom sheet de filtros en Tablet y Mobile.
- Cuando la base tenga las columnas normalizadas, la lista puede pasar a armarse sola desde los datos.

## 2026-12-01 · Navegación dentro de Filtros (Tablet y Mobile) (reemplazada: ver «Panel de filtros como Macroled»)

- Pedido del equipo: «Ver familias / Ver subfamilias» deja de ser un botón aparte junto al título. La navegación va dentro del panel de Filtros.
- Diseño elegido: **una sola columna, sin pestañas.** El bottom sheet repite la columna de Desktop: el grupo Familia o Subfamilia (links al nivel siguiente) primero, los filtros técnicos debajo, en cajas, en un solo desplazamiento. Motivos: lo mismo se ve y se comporta igual en todas las medidas; con pestañas, los filtros quedan escondidos detrás de una que no se ve; y el pie «Ver N resultados» aplica a los filtros, no a los links.
- El pie («Borrar filtros» · «Ver N resultados») solo aparece si el nivel tiene filtros (en Productos, el panel tiene solo Familia).
- results/toolbar, variante Mobile: Filtros · «Ordenar por» (ocupa lo que queda) · vista (Tablet) en una fila; los chips debajo. Filtros se muestra en todo nivel con navegación o filtros.
- Figma: results/toolbar (`1558:9689`, variante Mobile y descripción); en 04 Productos se ocultaron los botones «Ver familias / Ver subfamilias» de Mobile y Tablet, se encendió Show filters en sus barras y los bottom sheets abiertos pasan a «Filtros» con el encabezado del grupo (y Polos en Riel DIN).

## 2026-12-01 · Panel de filtros como Macroled (Tablet y Mobile)

- Pedido del equipo: el panel de Filtros tiene el mismo menú para elegir familia que el listado de Macroled en mobile (macroled.com.ar/productos). Reemplaza la columna repetida de la decisión anterior.
- **Dos pantallas** en el mismo `<chint-filter-drawer>`:
  - **Lista:** una `filter/menu-row` por nivel del catálogo (Familia = `Macro_Familia`, Subfamilia = `Familia`) con el valor actual, y una por filtro técnico con lo elegido.
  - **Detalle:** al tocar una fila, la barra suma Volver (button/icon Secondary sm, `chevron-left`) y el título pasa a ser el de la fila. Familia y Subfamilia: filter/option Radio que son links (elegir lleva a ese nivel, como en Macroled). Filtros técnicos: filter/option Checkbox; filtran en vivo y «Ver N resultados» cierra.
- En una familia, la fila Subfamilia permite pasar a otra familia de la misma categoría sin volver por las migas.
- Componente nuevo `filter/menu-row` (`1578:5059`), basado en menu/family Mobile. `filter/option` acepta `href` con Control=Radio (el radio es decoración; `aria-current` en el actual).
- **Tamaños:** la fila Filtros · Ordenar por · vista mide 48 en todos sus controles: button suma Show counter en Size=md (Figma y código) y Filtros pasa a md.
- Desktop no cambia: la columna lateral sigue con la navegación y los filtros.
- Figma: 04 Productos · Mobile, «2 · Riel DIN — Mobile · Filtros (lista)» y «… (detalle Subfamilia)»; descripción de filter/drawer.

## 2026-12-02 · 07 Nosotros

- Se construye desde el rediseño «About» (Desktop · 1440 `855:88`, 1920, 2560, Tablet y Mobile); el frame «Nosotros — Desktop 1440» (`145:3`) es el wireframe viejo.
- **Accesos rápidos:** se construye card/download (`951:736`), que el rediseño usa y no estaba hecha.
- **Blog:** la sección «Videos y artículos técnicos» va entre Coresa Group y Accesos rápidos, como en 1920, 2560, Tablet y Mobile (en Desktop · 1440 quedó suelta al costado del frame). Usa card/blog-article en vez de las cards dibujadas a mano. Sin publicaciones, la sección no se muestra.
- **Sobre CHINT:** las card/family no llevan detalle (el «N publicaciones» de Figma no se muestra) ni imagen (la categoría no tiene imagen en la base). Las categorías salen de `src/data/familias.js`, igual que el mega menú.
- El hero no tiene título visible: el `<h1>` de la página va oculto a la vista hasta que diseño lo defina.

## 2026-12-02 · 05 Descargas

- Se construye desde «Descargas — Propuesta unificada con el buscador (03)» (`493:348`). Los frames de «Group 1» (Descargas y Accesorios por separado) son la versión anterior y no se usan (pedido del equipo).
- **Explorá por familia:** propuesta A (card/family Size=md, Layout=Leading), la que ya estaba en las pantallas; B y C de «Propuestas — Explorá por familia» (`1067:28119`) quedan descartadas. Sin imagen (la familia no tiene imagen en la base) y con «N productos» con descargas como detalle (la base tiene un archivo por producto, no se pueden contar documentos).
- **Con resultados:** como 04 Productos (pedido del equipo): filtro Familia (radios) en la columna o en filter/drawer, results/toolbar con cantidad, Ordenar por y vista, grilla de card/product cuyo botón Descargas abre modal/product-downloads. Los frames de Figma dibujan a mano los filtros y la «Fila de producto — descargas» (no son componentes y cambian entre frames) y filtran por tipo de documento, formato e idioma, datos que la base no tiene.
- **Sin resultados:** aviso de Figma con «¿Quisiste decir …?» (el código recortado desde el final hasta que hay resultados) y «O explorá por familia». «Buscar «…» en todo el sitio» solo si la página indica la URL de resultados (`results-href`).
- «Cruce — Accesorios» no se construye: no hay página de accesorios.
- Las preguntas frecuentes usan faq/item (en Figma están dibujadas a mano) y van solo en el estado inicial; el CTA de contacto (cta/contact, ver 03 Buscador y resultados), en los tres estados.
- Estado en la URL: `q`, `familia`, `ver=todos`, `orden`, `pagina` (`docs/urls.md`).

## 2026-12-02 · 03 Buscador y resultados

- Se construye la página de resultados del buscador (`<chint-search-page>`, `/buscar?q=…`) desde «Resultados productos», «Resultados relacionados» y «Sin resultados». Resuelve el destino de Enter y «Ver todos los resultados» del navbar y de «Buscar en todo el sitio» de Descargas.
- **cta/contact:** se construye desde la sección «Componentes — propuesta (Lau)» de la página 03, aunque todavía no está en 00 Componentes (pedido del equipo). Reemplaza al CTA que 05 Descargas dibujaba dentro de la página (slot `cta`).
- **Pestañas Productos · Relacionados:** las dos (pedido del equipo). Relacionados son los accesorios de los productos encontrados que no están entre ellos, agrupados por tipo como en la ficha (hasta 3 filas y «Ver los N…»). PROVISORIO: salen de `accesorios-inferidos.json` hasta que la base tenga el campo de accesorios. Sin relacionados, no hay pestañas.
- **Productos:** como 04 Productos y Descargas. El filtro se llama «Familia» (Figma: «Macrofamilia») con checkbox, sin la opción «Todos»; solo las familias con resultados. El dropdown «Todos los contenidos» (placeholder Opción 1 · 2 · 3) se reemplaza por «Ordenar por»; el buscador de results/toolbar no se muestra (repite la barra de arriba).
- **Total de «N resultados en total»:** productos + relacionados.
- **Videos:** la banda de 04 Productos («Videos y notas», `bg/subtle` a sangre, card/blog-article en vez de card/blog-post).
- **Sin resultados:** «¿Quisiste decir …?» con el código recortado desde el final (como Descargas) y «Buscá por familia» (card/family md Trailing, sin imagen, con la cantidad de productos).
- Estado en la URL: `q`, `familia` (una vez por familia), `orden`, `pagina`, `pestana=relacionados` (`docs/urls.md`).

## 2026-12-02 · 01 Home

- Se construye desde «Home — Desktop 2561» (`577:1679`), el frame más completo de la página (pedido del equipo). No hay frames Mobile ni Tablet.
- **card/category:** se actualiza el set de Figma (`573:1124`) como las cards de Categorías de la Home (antes era un placeholder) y se construye `<chint-card-category>`. Las fotos de cada categoría salen de Figma y quedan PROVISORIAS en `demo/fixtures/imagenes-categorias.json` (las lee `src/data/familias.js`) hasta que la base las tenga; Automatismo y Señalización no tienen foto (placeholder).
- **Hero:** se compone dentro de la página como carrusel de imágenes (slot `slides`) con carousel/arrow y carousel/dot. hero/slide, hero/flecha y hero/punto de la página Home no están en 00 Componentes: quedan como pendiente de diseño.
- **Destacados:** section/related-products sobre fondo blanco con card/product; las cards dibujadas a mano de Figma tienen «Descargas» y «Producto», pero a 5 por página no entran dos botones: solo «Ver producto», como en la ficha. La lista de productos la escribe la página (atributo `featured`) hasta definir la fuente.
- **Descargas:** card/download Media=Icon (Figma muestra imágenes placeholder); «Ir a accesorios» lleva a Descargas (no hay página de accesorios).
- **Newsletter:** se construye con destino `TODO` (pedido del equipo): email, validación y honeypot; envía a `config.newsletterEndpoint` (`src/config.js`, vacío) y, sin destino, muestra el aviso de error.

## 2026-12-04 · Filtros por tipo y subfamilia (04 Productos, familia)

- **Problema:** con `agrupar_como` cargado (13 familias), el tipo de producto agrupa subfamilias y se pierde lo que la base trae solo en la subfamilia y que no es columna de SAP: el tamaño del fusible (Tamaño NH 00 · 1 · 2 · 3 · 4, 10 x 38, 14 x 51) o el calibre de los accesorios de termomagnéticas (63A · 63A VCC · 125A). Además, los filtros de atributos se calculaban para toda la familia: en «Relé de disparo remoto» aparecía «Polos» con 3P y 4P en 0.
- **Filtro «Subfamilia»** (`sub_familia`): se muestra cuando distingue al menos 2 grupos y **ningún atributo (ni dos juntos) lo explica** (`subfamilyIsFilter`, `src/data/catalogo.js`). «Tripolar» y «Tetrapolar» no se muestran porque ya los da «Polos»; «2P» + «Curva C» ya dan «Bipolar Curva C». Vale en familias «Categoría» (dentro del tipo elegido) y «Filtros». Nombre visible provisorio: «Subfamilia». `TODO` (equipo): «Subfamilia» u otro (por ejemplo «Tamaño» o «Calibre», que cambian según el tipo y no están en la base).
- **Filtros según el tipo elegido** (pendiente de la lista de Typesense, 2026-12-03): en una familia «Categoría» con varios tipos, al principio solo se muestra «Tipo de producto»; al elegirlo aparecen los filtros de ese tipo (≥ 2 valores y cargados en ≥ 50 % **de los productos del tipo**) y sus opciones son las del tipo. Al cambiar o quitar el tipo, lo elegido que ya no aplica se descarta (`cleanSelection`). `<chint-products-page>` rearma los grupos al cambiar sin sacar el foco a los que no cambian.
- **Datos desde SAP (previsto, sin hacer):** `agrupar_como`, `grupo_accesorio` y `compatible_con` se eliminan de la base y de Typesense. La distinción que hoy se hace en la subfamilia pasa a ser **3 atributos por producto** que envía SAP, y la compatibilidad de accesorios llega como pares `Nombre_Acc_N` / `Acc_N` (nombre del grupo y SKU compatibles, **por SKU y no por serie**). `tipo_subfamilia` se conserva por ahora. `serie` queda **a definir**: ya no hace falta para accesorios y solo serviría para saber qué productos son variantes entre sí en la ficha. Recorrido completo, piezas y plan de cambios: `docs/sincronizacion.md`.
- Sin cambios: Productos y categoría siguen con la regla de siempre (decisión del equipo pendiente: filtros en esos niveles).

## 2026-12-03 · Conexión a Typesense

- `src/data/` lee la colección `chint_productos` de Typesense (1227 SKU, un documento por SKU, `id` = SKU) con la search key de solo búsqueda, escrita en `src/data/typesense.config.js` a propósito (pública por diseño, limitada a la colección). Ese archivo es el único con la conexión y permite volver al JSON de la demo (`source: 'fixture'`). Los componentes no cambian.
- El catálogo liviano (sin `especificaciones`) se baja una vez por página; la ficha pide su documento completo. La búsqueda de texto va a Typesense con `query_by=descripcion,sku,sub_familia,familia,serie`; la búsqueda dentro de un nivel de 04 Productos sigue siendo local (`applyFilters` es sincrónica).
- **Filtros:** los facets de la configuración. Un filtro de atributos se muestra si tiene ≥ 2 valores distintos y está cargado en ≥ 50 % de los productos del nivel, sin aplicar lo elegido. Reemplaza la lista fija `filtros-categorias.json` (borrada) y el análisis de `chint-filtros.csv`. `tipo_subfamilia` decide la navegación de cada familia: «Categoría» → «Tipo de producto» (`agrupar_como` o `sub_familia`) y filtros; «Filtros» o vacío → solo filtros.
- **Ficha:** `especificaciones` (`{ campo, nombre, valor }`), con su nombre como etiqueta; `certificado` se suma a «Normas y certificaciones» y un campo sin grupo va al final de «Generales». Imagen `url_imagen`, descarga `url_datasheet`; `url_web` queda reservado para la URL del CMS; `sincronizado` se ignora.
- **Variantes (provisorio):** misma familia y mismo tipo de producto; ejes = filtros de la familia que cambian dentro del grupo. Cuando `serie` tenga datos, el grupo es la serie.
- **Accesorios (provisorio):** `grupo_accesorio` y `compatible_con` siguen vacíos: se mantiene `accesorios-inferidos.json`; los puntos de reemplazo están marcados `REEMPLAZO` en `src/data/`.
- `scripts/familias.mjs` y `demo/fixtures/familias.json` ya no se usan (el menú sale del catálogo); `scripts/productos.mjs` solo regenera el fixture.

## 2026-12-03 · 09 Contacto

- La página 09 Contacto (`331:7150`) solo tiene una captura del sitio actual (`984:16605`). Pedido del equipo: construirla con el design system sin modificar ningún campo. La captura define el contenido; el aspecto sale de tab/list + tab, field/dropdown y button.
- **Componente:** `<chint-contact-page>` (título, pestañas y formulario). Cumple lo que AGENTS.md pide a `<chint-contact-form>` (fetch a `src/config.js`, validación, honeypot, estados enviando · enviado · error); el formulario queda dentro de la página porque Figma no lo tiene como componente aparte.
- **Tipos de consulta:** pestañas (tab md), no la barra en pastilla del sitio actual. Cada tipo es un `<h2>` de la página (indexable) que también es el título del panel; el tipo elegido va en la URL (`?tipo=`) y en el envío (`tipo`). Los cuatro tipos usan los mismos campos.
- **Campos:** los seis del sitio actual con sus textos, todos obligatorios (a confirmar). Campo de texto con el control de field/dropdown (no hay componente de campo de texto en Figma). Provincia con field/dropdown y las 24 jurisdicciones.
- **Verificación:** honeypot en vez del reCAPTCHA de la captura (AGENTS.md · Formulario). Se quita el placeholder «Example Text» del comentario (es un texto de relleno de la plantilla).
- **Textos:** se corrigen los signos de apertura (¿…? ¡…!); los demás textos quedan como en la captura. El acento azul de «Escribinos!» no se replica: el h1 va en un solo color.

## 2026-12-03 · 09 Contacto: rediseño

- Pedido del equipo: diseñar la página en Figma (sección «09 Contacto — Rediseño (propuesta)», `1628:6050`) con los campos del sitio actual por tipo de consulta. Se probaron «Búsquedas activas» y una columna «Otras formas de contacto»; el equipo las sacó. card/job se borró de 00 Componentes.
- **Componentes nuevos en Figma:** field/text (`1624:5192`), field/file (`1625:5143`) e icon/upload (`1624:5103`). En código viven dentro de `<chint-contact-page>` hasta que otro componente los use.
- **Campos por tipo** (los del sitio actual): Técnicas y Comerciales, los seis de siempre; Proceso de Garantía suma «Nombre del comercio donde adquiriste el producto» y el ticket o factura; ¡Trabajá con nosotros! usa Domicilio real, Localidad, Provincia, Área (11 áreas) y el CV, sin Comentario. Archivos de hasta 10 MB.
- **Envío:** sin archivo, JSON con las mismas claves de antes; con archivo, multipart/form-data. El webhook de n8n tiene que aceptar ambos.
- **Jerarquía:** el h1 del encabezado va en `role/heading-1` y el h2 de cada tipo en `role/heading-2` (antes los dos medían lo mismo). En Mobile el encabezado va alineado a la izquierda: un título de tres líneas centrado se lee peor.
- **Encabezado:** foto, velo y onda de 05 Descargas, para que las páginas internas compartan el mismo arranque. Foto provisoria (la de Descargas).

## 2026-12-03 · 09 Contacto: dirección D

- El primer rediseño se veía igual que antes. Se probaron en Figma tres direcciones (sección `1635:4074`): A, formulario en una tarjeta sobre el encabezado; B, cards de motivo (card/choice) con un resumen al costado; C, formulario por pasos. El equipo eligió una mezcla de A y B: **dirección D** (Desktop `1639:5903`, Mobile `1640:4621`).
- **D:** la tarjeta flota sobre el encabezado y los tipos de consulta son pestañas con aspecto de botón, con ícono y nombre, sin radio ni descripción: tab/choice (`1639:5132`), nuevo en 00 Componentes. En código es `<chint-tab-choice>` dentro de `<chint-tab-list>` (sigue siendo un tablist). El ícono de cada tipo va en `data-chint-icon` del h2.
- **Ancho:** con Futura BT los cuatro nombres al lado del ícono no entran en 960; la tarjeta pasa a 2 × `layout/measure-wide` (1040) y por debajo de 1200 las pestañas usan Layout Vertical (ícono arriba); en Mobile, 2 × 2.
- card/choice (`1634:5138`) queda en Figma sin construir.

## 2026-12-03 · 09 Contacto: dirección E

- La dirección D se veía enorme y desproporcionada. El equipo pidió las proporciones del contacto de Macroled (`macroled.com.ar/contacto`) y eligió, entre tres propuestas (menú lateral, desplegable, dos pasos), el **tipo de consulta como desplegable**: dirección E (Desktop `1652:4747`, Mobile `1653:4871`, en la sección `1635:4074`). D queda como referencia.
- **E:** la foto con velo llena el alto de la pantalla (menos el navbar) y no queda blanco; desde 1200, título a la izquierda y tarjeta a la derecha, en dos columnas iguales. El primer campo es field/dropdown «Tipo de consulta» con una opción por h2; la descripción del tipo va debajo como ayuda (`role/body-sm`, `text/tertiary`). El h2 sigue en el HTML (indexable y encabezado del formulario) pero oculto a la vista. Sin pestañas: `<chint-tab-choice>` queda sin uso en páginas.
- **Campos de 48:** field/text suma Size=sm (`1624:5192`), como field/dropdown Size=sm; etiquetas `role/body-sm`; área de texto de 3 líneas; button Primary md. En 1440 × 900, Consultas Técnicas entra en la pantalla.
- **Foto:** sin la onda de marca. La demo usa el skyline sin la franja blanca, extendido hacia arriba con su color de cielo (`demo/assets/contacto/hero.jpg`, 1920 × 1600) para que no se pixele. `TODO` (equipo): foto propia.

## 2026-12-04 · 09 Contacto: vuelta a la dirección D

- La dirección E no convenció al equipo en pantallas grandes (título a mitad de pantalla, tarjeta al costado). Pedido del equipo: volver a la **dirección D** tal como está en Figma (Desktop `1639:5903`, Mobile `1640:4621`): tarjeta centrada sobre la foto con velo; tipos de consulta como tab/choice; campos de 58, button Primary lg. `<chint-tab-choice>` vuelve a usarse.
- La foto con velo ocupa **todo el fondo** de la sección, con `space/padding/4xl` arriba y abajo de la tarjeta (pedido del equipo; en Figma es una banda y la tarjeta se monta 128 · 96). No llena la pantalla y no lleva onda (Figma no la tiene).
- **Sin título ni bajada visibles** (pedido del equipo): el h1 queda en el HTML, oculto a la vista (como 07 Nosotros); la bajada se quita. `TODO` (diseño): Figma todavía los muestra.
- Se mantienen los campos por tipo de la propuesta `1628:6050`. La demo usa el skyline (`demo/assets/contacto/hero.jpg`), como el frame. `TODO` (equipo): foto propia.

## 2026-12-04 · menu/primary y mega menú: estados sin saltos, sombra y velo

Pedido del equipo, a partir de una auditoría del set menu/primary (`804:1284`) y de 02 Mega menu (`648:374`). Aplicado en código y en Figma el mismo día: el set, el gap del menú en navbar (`395:147`) y los cuatro frames Desktop del mega menú (con su velo).

- **Doble subrayado:** Current page dibujaba una línea inferior y Hover subrayaba el texto; en la página actual con el puntero encima se veían dos líneas. Ahora Hover es un fondo `color/bg/subtle` (como el resto de los menús y Mobile), sin subrayado.
- **Sin saltos de layout:** Current page cambiaba el padding y Open pasaba el texto a negrita, y el menú se corría al cambiar de página o abrir Productos (DESIGN.md §6). Ahora todos los estados miden lo mismo y usan `role/body`.
- **Desktop:** pastilla de 40 (`space/padding/sm` · `sm-md`, `radius/md`). Open: `color/bg/brand-subtle` + `color/text/brand` y el chevron gira hacia arriba. Current page: `color/text/brand` y un indicador de `border/strong` en `gradient/brand` al pie, del ancho del contenido. El navbar baja el gap del menú a `space/gap/md` para mantener 40 entre textos, como en Figma.
- **Mobile:** Current page usa el acento de menú (`size/accent-sm-*` en `gradient/brand-vertical`), como menu/family Selected, y la fila conserva `radius/lg` (antes barra izquierda sin radio). Pressed comprime la fila al 98 %.
- **Mega menú y panel de búsqueda:** sombra `elevation/overlay` y velo `color/bg/inverse` a `opacity/scrim` sobre la página, debajo de la barra (DESIGN.md §8 · Overlays); clic en el velo cierra. Entrada de 180 ms (fundido y 8 px hacia abajo; solo fundido con movimiento reducido). El mega menú tiene tope de alto (pantalla menos la barra) y scrollea adentro: antes quedaba cortado si había muchas subfamilias. `TODO` (diseño): tokens de movimiento.
- **Mega menú de alto fijo** (pedido del equipo): no cambia con la cantidad de familias o subfamilias. Mide la pantalla menos `layout/navbar-height` y una franja de `space/section/lg` donde se ve el velo (692 en 1440 × 900); cada columna scrollea por su cuenta. Padding vertical de las columnas: `space/padding/2xl` (antes `xl-2xl`). En Figma, los frames de 02 Mega menu miden una pantalla de referencia (900, 1080 y 1440 de alto) con el velo al pie.

## 2026-12-04 · Alto mínimo de página y esqueleto de carga

- Cada `<chint-*-page>` ocupa al menos `100dvh` menos `layout/navbar-height`: el footer no sube mientras cargan los datos ni cuando hay poco contenido. Está en `pageCss` de `src/base/page.js`.
- Mientras carga Typesense, las páginas muestran un esqueleto con la forma de lo que va a cargar (pedido del equipo): en Productos, migas, título, columna de filtros, barra de resultados (buscador, orden y vista) y grilla; en la Ficha, product/summary (migas, foto, nombre, variantes, acción), pestañas y un grupo de especificaciones; en Buscador y Descargas, pestañas (Buscador), filtro Familia, barra de resultados y grilla; en Home y Nosotros, las cards de la banda que carga. Cada página arma las piezas de `src/base/page.js` dentro de sus propias clases de layout. Bloques `color/bg/muted` sin animación, como el estado Loading de search/suggestion; los altos salen de los interlineados de los roles y de los controles de 48. El aviso «Cargando…» queda solo para lectores de pantalla.
- En Buscador y Descargas el esqueleto aparece solo si no hay resultados a la vista: al cambiar filtros u orden quedan los anteriores hasta que llegan los nuevos.
- **Provisorio:** Figma no tiene estado de carga de página. `TODO` (diseño): dibujarlo en 00 Componentes.

## 2026-12-04 · 08 Blog alineado al sistema

- Frames de 08 Blog y sets de «Componentes — Blog» pasados a variables semánticas y estilos `role/*` en Figma. h1 del listado en `role/heading-2` (como Productos, Descargas y Buscador); «Explorar por familia» y «Artículos relacionados» con section/heading («Ver todo el blog» es su link); «Ver más» con button Secondary md. El diagrama del artículo queda como ilustración de contenido, sin variables.

## 2026-12-09 · «Tipo de producto» de elección única, con uno elegido

- En las familias `tipo_subfamilia` = «Categoría» con varios tipos, «Tipo de producto» deja de ser un grupo de checkboxes: se elige **uno solo** (como el filtro del blog, `filter/option` con `control="none"`) y siempre hay uno elegido; sin «Todos». Entra con el primero de la lista (orden alfabético; hoy en Riel DIN - Accesorio, «Accesorios para termomagnéticas»). Pedido del equipo.
- **Por qué:** con varios tipos tildados los filtros de abajo (polos, corriente…) se armaban con la mezcla de tipos distintos.
- El tipo elegido va en la URL (`?tipo=`); sin `tipo` o con uno inválido se toma el primero; con varios se queda el primero. «Borrar filtros» vuelve al primer tipo. No es un filtro aplicado: sin chip ni cuenta en el botón «Filtros». Las opciones de tipo no se deshabilitan por lo elegido en otros filtros.
- **Figma (hecho 2026-12-09):** en 04 Productos Desktop 1440 · 1920 · Wide 2560 (Accesorios Riel DIN) el tipo ya es filter/option Control=None con el primero Selected y el grupo abierto. Mobile y Tablet no dibujan las opciones (panel de filtros). **A revisar:** con texto buscado dentro del nivel, el tipo preelegido puede no tener resultados aunque otro tipo sí.
- **Filtros abiertos:** en 04 Productos todos los grupos de filtros cargan abiertos (antes, los 3 primeros, regla de Figma). `TODO` (diseño): definir cómo se agrupan o se muestran cuando son muchos.

## 2026-12-09 · Textos de la base en minúsculas con mayúscula inicial, sin repetir la categoría

- Las **descripciones** de producto y los nombres de **categoría, familia, subfamilia y tipo de producto** (filtros, menú, listados, migas, ficha) se muestran en minúsculas con la mayúscula inicial de la oración, aunque en la base vengan en MAYÚSCULAS. Pedido del equipo. Lo hace `src/data/texto.js` (`sentenceCase`) al leer la base; los componentes no cambian.
- Se conservan en mayúsculas los códigos (tokens con dígitos, p. ej. `NXB-125`, `1NA+1NC`), el modelo después de CHINT, y una lista de siglas conocidas (DIN, LED, PLC, HMI, IP, AFDD, USB, UPS, AC, DC, VCA, VCC, NH, NF…; unidades como mm, kA, kW). Una sigla que no está en la lista se baja a minúscula: se suma a `KNOWN` en `texto.js`.
- **Sin repetir el padre:** de una subfamilia o un tipo se saca lo que repite su categoría y su familia. «Seccionador Riel DIN» dentro de Riel DIN pasa a «Seccionador»; «Riel DIN - CONMUTADORA» pasa a «Conmutadora». Se ignoran tildes, mayúsculas y guiones; si no queda ninguna palabra con sentido (p. ej. «Acc.») se deja el nombre entero. Lo hace `src/data/nombres.js` (`familyName`, `typeName`).
- Los **códigos** (`macro_familia`, `familia`, SKU) no se tocan: de ahí salen slugs, claves y URLs. El valor de `?tipo=` en la URL pasa a ser el texto mostrado.
- **Pendiente (datos):** tildes faltantes y abreviaturas sin curar en la base y en `nombres-familias.json` («Acc. int. caja mold.», «Caja moldeada electr», «Rele auxiliar»). Se corrigen en la fuente, no en el código.

## 2026-12-09 · «Tipo de producto» con «Todos» por defecto (reemplaza «sin Todos»)

- «Tipo de producto» sigue siendo de elección única, pero ahora la primera opción es **«Todos»** y es la que entra por defecto (sin tipo en la selección; en la URL no hay `?tipo=`). Elegir un tipo lo filtra; volver a «Todos» saca el tipo. Pedido del equipo. Reemplaza lo de «siempre hay un tipo elegido, sin Todos» de la decisión anterior.
- **Por qué:** con «Todos» la búsqueda de texto siempre se puede hacer ahí (antes el tipo preelegido podía quedar sin resultados) y los conteos de cada tipo muestran dónde está lo buscado.
- **Costo conocido:** con «Todos» los filtros de abajo (polos, corriente, tensión…) mezclan productos de distintos tipos. Se acepta: esa lógica se maneja desde la página principal de Productos (familias arriba, filtros de todos abajo).
- «Todos» no es un filtro aplicado: sin chip ni cuenta en «Filtros». «Borrar filtros» vuelve a «Todos». En el panel de Tablet y Mobile la fila muestra «Todos» como valor.
- Figma: «Todos» agregado como primera opción seleccionada en los tres frames de Desktop (1440 · 1920 · 2560) de Accesorios Riel DIN.
- **Pendiente (todo el sitio):** los filtros tienen que **actualizarse según la búsqueda**: si se busca un producto que tiene filtros (por ejemplo un seccionador), esos filtros tienen que aparecer con los valores de lo encontrado. Hoy las opciones son las del nivel y solo cambian los conteos.
- **Pendiente (datos):** muchos filtros de atributos llegan duplicados por formato: el mismo valor con `/` y con `-`, o «VCA» y «VC» (a chequear si son lo mismo). Normalizar en la fuente o en `src/data/`.
- **Pendiente (nombres):** abreviaturas y tildes (ver decisión de textos).

## 2026-12-09 · El buscador del listado lleva a la página de resultados

- En 04 Productos (`<chint-products-page>`), el buscador de la barra de resultados ya no filtra el nivel en el lugar: con Enter navega a la página de resultados (`/buscar?q=…`, atributo `results-href`), como Macroled. Pedido del equipo.
- **Por qué:** dentro de un tipo (por ejemplo Bornera repartidora) buscar «piloto» daba 0 resultados aunque el producto existe en otro tipo. Con la página de resultados la búsqueda no depende del tipo ni de los filtros de donde se estaba.
- El placeholder y la etiqueta pasan a «Buscar productos…» (ya no «Buscar en <nivel>»). `TODO` (diseño): actualizar los textos en Figma 04 Productos. Pendiente posible: en resultados, un aviso con el nivel donde se buscó.

## 2026-12-09 · «Tipo de producto» vuelve al primero preseleccionado (sin «Todos»)

- Con el buscador llevando a la página de resultados, «Todos» ya no hacía falta y mezclaba los filtros de distintos tipos. Se vuelve a lo de la primera decisión: elección única con el primer tipo elegido por defecto, sin «Todos». Pedido del equipo. Código y Figma (Desktop 1440 · 1920 · 2560) revertidos; la entrada «con Todos por defecto» de este mismo día queda sin efecto.

## 2026-12-09 · Los resultados de búsqueda son 04 Productos; imágenes de cards sin fondo gris

- **Búsqueda unificada:** se retira la página aparte de resultados (`<chint-search-page>`, `/buscar`). Los resultados son el listado de Productos con `q`: `/productos?q=<texto>`, título «Resultados para “…”», migas Inicio › Productos › Resultados. Pedido del equipo. De 03 Buscador y resultados se rescata el buscador (search/bar) y el «¿Quisiste decir …?»; todo lo demás (pestañas Productos · Relacionados, «Buscá por familia», banda de videos propia, «Descargas y blog relacionados») no se construye: se reutiliza el listado.
- Los productos salen de la búsqueda de Typesense (con tolerancia a errores y orden de relevancia), no de un filtro local; el listado se arma solo con lo encontrado (`getListing({ query })`) y los filtros de atributos salen de lo encontrado (cubre el pendiente «filtros según la búsqueda» para la búsqueda del sitio). La columna «Familia» cuenta lo encontrado y sus links van a `/productos/<familia>?q=…`, que filtra esa familia por texto. En un nivel (categoría o familia) el buscador de la barra lleva a `/productos?q=…`.
- El navbar (Enter y «Ver todos»), el buscador del listado y Descargas apuntan a `/productos?q={query}` (`results-href`). Se quitan `src/pages/buscar.html` y `demo/buscar.html`. En Webflow, `/productos` es la misma página con o sin `q`.
- **Pendiente (diseño):** Figma 03 Buscador y resultados queda como referencia del buscador; falta un frame de 04 Productos en modo resultados («Resultados para …»). Pendiente posible: bandas de Descargas y blog relacionados a la búsqueda.
- **Imágenes sin fondo gris:** card/family (mega menú, `bg/muted`), product/mini-card y product/related-row (`bg/subtle`) pierden el fondo gris detrás de la imagen. `TODO` (diseño): igualar en Figma. Siguen con fondo: search/suggestion (`bg/brand-subtle`), card/blog-article (media) y product/media de la ficha (`bg/subtle`).

## 2026-12-09 · Búsqueda en vivo en el listado

- El buscador de 04 Productos busca **al escribir** (pausa de 300 ms) o con Enter, sin esperar Enter ni recargar la página. Pedido del equipo. Reemplaza el «salta con Enter» de la decisión anterior.
- Al escribir, el listado pasa a «Resultados para “…”» de todo el sitio (aunque la página sea una categoría o una familia), la URL cambia a `/productos?q=…` y el cursor queda en el buscador. Con el texto vacío vuelve al nivel de la página y a su URL. Los resultados llegan sin esqueleto (la lista cambia cuando llega la respuesta; las respuestas viejas se descartan).
- `<chint-products-page>`: `_liveSearch` y `_load({ live })`. `TODO`: probar con teclado y lector de pantalla (anuncio de la cantidad de resultados).

## 2026-12-09 · Imagen de cada familia del mega menú: la primera que carga

- La imagen de una familia (card/family del mega menú) era la del primer producto con `url_imagen`, pero muchas de esas URL no existen en el servidor de imágenes (403): 14 de 58 familias salían sin imagen aunque otros productos suyos sí tenían una que carga. Ahora se guardan hasta 24 candidatas por familia (`images`, en `src/data/familias.js`) y el navbar prueba la siguiente cuando una no carga; solo queda sin imagen si ninguna carga.
- Medido contra el catálogo: quedan 4 familias sin imagen porque ninguna de sus URL carga o no tienen ninguna: Caja moldeada seccionador, Int. abierto en aire - 1150VCA, Conmutador NF2 y PLC. **Pendiente (datos):** cargar o corregir `url_imagen` de esos productos.
- Las categorías (Home y mega menú) siguen con el JSON provisorio de Figma; Señalización y Automatismo no están.

## 2026-12-09 · Imagen de familia: solo la primera, con placeholder si no carga

- Se revierte la búsqueda de otras fotos (decisión anterior de este mismo día): probar varias URL con 403 hacía lenta la primera carga del mega menú. La imagen de una familia vuelve a ser la del **primer producto con `url_imagen`** (`image`, sin `images`).
- Si esa URL no carga, o la familia no tiene ninguna, card/family dibuja **placeholder/image** (el mismo de product/related-row: `icon/lg` en `icon/brand` a `opacity/placeholder`, sin fondo gris). Se activa con el atributo `placeholder` de `<chint-card-family>`; el navbar lo usa. Las demás secciones que usan la card sin imagen siguen sin recuadro.
- **Pendiente (datos):** cuando la base tenga `url_imagen` válidas, la primera siempre carga y el placeholder deja de verse.

## 2026-12-09 · Filtros: 8 opciones visibles y «Ver más (n)»

- Figma (frame «Filtros técnicos · más de 8 opciones», `1220:5111`): un grupo muestra 8 opciones y, si hay más, un botón «Ver más (n)» (n = las que faltan) que despliega el resto en el mismo lugar, sin modal. Valores de menor a mayor; lo elegido sube arriba de la lista. **Cambio 2026-12-23:** lo elegido ya no sube: cada opción queda en su lugar y, con la lista plegada, las elegidas de más abajo se siguen viendo en su posición.
- En código vive en `<chint-filter-group>` con `max-options` (04 Productos usa 8). Ya desplegado el botón dice «Ver menos». Lo elegido se reordena con `order` (sin mover nodos, para conservar el foco) y siempre queda visible.
- En Figma «Ver más» es un texto suelto (Inter Bold, azul a mano), sin componente: en código usa button Tertiary (decisión del equipo). **Pendiente (diseño):** cambiarlo en Figma por un button Tertiary. El detalle de filtro del panel de Tablet y Mobile sigue mostrando todas las opciones (es una pantalla propia por filtro).

## 2026-12-09 · Token `color/bg/soft` (reemplaza a `bg/table-header` y `bg/container`)

- Los fondos se nombran por su nivel en la escala de grises, no por el componente donde se usan (como `subtle` y `muted`). `bg/table-header` (`neutral/25` #f9f9f9) y `bg/container` (`neutral/10` #fdfdfd) eran casi iguales y ambos con nombre de componente.
- En Figma: `bg/table-header` se renombró a **`color/bg/soft`** (`neutral/25`, conserva los enlaces) y `color/bg/container` se eliminó, repuntando sus tres usos (filter/group Type=Box, encabezado de product/spec-group y product/related-group). Descripción: «Un escalón más oscuro que bg/page y más claro que bg/subtle. Cajas de filtros, contenedores con filas encima y encabezados de tabla». También se actualizaron las descripciones de filter/group y product/spec-group.
- En código: `--chint-color-bg-soft` en filter-group, product-related-group, product-spec-group, product-table-header y el esqueleto de carga (`src/base/page.js`). Las cajas de la ficha quedan un poco más grises que antes (#f9f9f9 en vez de #fdfdfd).
- filter/group Type=Box lleva además, en código, padding vertical `space/padding/md-lg` (20) y lateral `space/padding/lg` (24 en Desktop, 20 en Mobile); en Figma sigue `space/padding/md` (16) en los cuatro lados. **Pendiente (diseño):** reflejarlo en Figma.

## 2026-12-09 · filter/option None Selected: etiqueta en `text/brand`

- La opción seleccionada de Control=None (por ejemplo «Tipo de producto» en 04 Productos) pasa la etiqueta de `color/text/primary` a `color/text/brand`, además del fondo `bg/brand-subtle` y `role/body-sm-strong`, para que llame la atención. El contador sigue en `text/secondary`.
- En Figma: variante Control=None, State=Selected del set filter/option, texto Label enlazado a `color/text/brand`; la descripción del set lo menciona.

## 2026-12-09 · Acento delante del título en Productos, Blog y Contacto

- Los títulos de 04 Productos (h1), 08 Blog (h1) y 09 Contacto (el h2 del tipo de consulta elegido) llevan delante el acento de section/heading: barra `size/accent-width` × `size/accent-height` en `gradient/brand-vertical` con `radius/xs`, gap `space/gap/sm`. Clase `.accent-title` en `pageCss` (`src/base/page.js`), con un pseudo-elemento: no suma nodos al DOM ni cambia el h1 que llega por slot.
- **Pendiente (diseño):** en Figma esos títulos no tienen el acento dibujado (solo section/heading lo lleva).

## 2026-12-10 · Mega menú: la columna de categorías no scrollea

- Pedido del equipo: la lista de la izquierda (Riel DIN, Interruptor…) no lleva barra de scroll. El alto del panel lo marca esa lista, con tope en la pantalla menos la barra. Las cards de la derecha siguen scrolleando adentro, también sin barra: un degradé en el borde superior o inferior aparece solo cuando queda contenido de ese lado.
- Reemplaza, para esa columna, el «cada columna scrollea por su cuenta» de la decisión del 2026-12-04. En Figma el frame sigue siendo de alto fijo. **Pendiente (diseño):** reflejarlo.

## 2026-12-10 · Ficha: el selector de variantes no recarga la página

- Elegir una opción (variant/option o field/dropdown) cambiaba la URL con `location.assign` y el navegador recargaba la ficha entera.
- Ahora `<chint-product-page>` cambia el producto en la misma página (`data-product`) y actualiza la dirección con `history.pushState`. Atrás y adelante vuelven a la variante anterior. La primera carga sigue mostrando el esqueleto; un cambio de variante deja la ficha visible hasta que llega la nueva.

## 2026-12-10 · Zoom de la ficha: lupa circular que sigue el cursor

- El zoom al pasar el mouse era un panel del mismo tamaño que la foto, a la derecha, y tapaba las especificaciones. Un recuadro fijo dentro de la foto se veía raro.
- Lo habitual en fichas (como Macroled) es un lente sobre la foto y un panel grande al costado. Acá el panel al costado no entra: tapa los datos. Queda una lupa circular que sigue el cursor, dentro del panel de la foto, al 250 %. Ampliar (pantalla completa) no cambia. **Pendiente (diseño):** reflejarlo en Figma (product/media).

## 2026-12-10 · Tooltip de especificaciones: ícono más chico y hover en la palabra

- El disparador pasa de 24 (`icon/lg`) a 16 (`icon/sm`): al lado del texto de la característica se veía grande. Cerrado es la **i** de línea en `color/icon/muted` (más claro que `icon/default`); abierto, la **i** rellena en `color/icon/brand`. **Pendiente (diseño):** en Figma sigue en 24 y `icon/default`.
- Con mouse, el tooltip también se abre al pasar por la palabra de la fila (`product/spec-row`), no solo por el ícono. El toque en pantallas táctiles sigue siendo solo el ícono.
- Con el tooltip abierto, esa palabra pasa de `color/text/tertiary` a `color/text/brand`, el mismo azul que la i. **Pendiente (diseño):** Figma no lo muestra.

## 2026-12-10 · La ficha técnica se arma con los datos de la página

- «Ficha técnica» (el botón de la ficha, la pestaña Documentos y Descargar del listado y de Descargas) genera un PDF y lo abre en otra pestaña. El diseño es el de la ficha que ya circula: encabezado con el logo, categoría, código, recuadro de Descripción, foto, «Información Física» y «Links Útiles». El código no se repite en un recuadro.
- La foto es `url_imagen`. Esos servidores no envían CORS (`s3.coresagroup.com` e `imagescoresabucket.s3.amazonaws.com`), así que un `fetch` directo falla y el PDF salía sin imagen. Se pide igual que en Macroarq: el CloudFront `d1zltvqju4u8ql.cloudfront.net` (fit-in, WebP, con `Access-Control-Allow-Origin`), y el canvas apoya el fondo transparente en blanco. En la demo, si eso falla, Vite reenvía la URL por `/chint-img/<host>/…`.
- Los links salen de lo que hay en la base: `url_datasheet` como Catálogo e `url_imagen` como Imagen. Manual, certificado y CAD no tienen URL. **Pendiente (diseño):** Figma no define esta hoja.

## 2026-12-10 · Mega menú sin esperar el catálogo

- El mega menú, el drawer, la Home, Nosotros y el blog leían el árbol con `getMenuFamilies()` → `loadCatalog()`, que baja los 1227 productos de Typesense. La columna de familias quedaba vacía unos segundos.
- El árbol (categoría, familia, cantidad y la foto del primer producto con `url_imagen`) se genera con `node scripts/familias.mjs` y queda en `src/data/menu-familias.json`, dentro de `chint.js`. `getMenuFamilies()` lo resuelve al instante. Nombres, orden y fotos de categoría siguen aplicándose al leer (`nombres-familias.json`, `imagenes-categorias.json`).
- Hay que volver a correr el script después de sincronizar Typesense. Hasta entonces las cantidades y las fotos del menú pueden estar desactualizadas. El listado y la ficha siguen en vivo.
- Modo `fixture`: el árbol se arma del catálogo local, sin ese JSON.

## 2026-12-14 · 09 Contacto: la banda de la dirección D

- Pedido: que Contacto se vea como la dirección D de Figma (Desktop `1639:5903`, Mobile `1640:4621`), con los componentes del UI kit (tab/choice, field/text, field/dropdown, field/file, button).
- El 2026-12-04 el título y la bajada se habían ocultado y la foto cubría toda la sección. Vuelven a verse: banda con foto y velo, h1 `role/heading-1` y bajada `role/body-lg` en `text/inverse` (centrados; en Mobile, a la izquierda). La tarjeta se monta `space/section/lg` (128 · 96) y debajo el fondo es `bg/page`.
- En Desktop el nombre del tipo queda solo en la pestaña; el h2 sigue en el HTML y se muestra en Mobile, como el frame. Los campos por tipo no cambian.

## 2026-12-14 · Productos: «Ordenar por» muestra solo el valor

- En 04 Productos el desplegable «Ordenar por» muestra solo el valor elegido (Recomendados · Código A–Z · Código Z–A), sin repetir el rótulo adentro. «Ordenar por» queda como nombre accesible (`aria-label` «Ordenar por: Recomendados»).
- Solo en `<chint-products-page>`: la barra de 03 Buscador y resultados y las demos de `results/toolbar` siguen con `label-inside`. **Pendiente (diseño):** reflejarlo en Figma.

## 2026-12-15 · Barras secundarias y campos en gris, hover y foco suaves, card de producto de línea

- **Barra de búsqueda principal** (navbar, encabezado de Descargas): blanca y elevada (`elevation/card`), sin cambios de forma. **Secundarias** (`size="sm"` en results/toolbar y `fill` en md, como la columna de filtros del Blog): gris plano sin borde ni sombra. El gris es la mezcla 50 % de `color/bg/soft` y `color/bg/subtle` (#f6f6f6). `bg/subtle` y `bg/muted` se probaron y resultaron intensos. Pendiente: semántico en Figma (no se creó token todavía).
- **Hover:** fondo blanco y anillo interno de 2 px en `color/border/brand-soft` (brand/100, variable nueva, exportada en la rama `tokens/border-brand-soft`). **Foco con mouse:** línea de 1 px en `color/border/brand` por fuera + el mismo anillo por dentro (suaviza el salto hover → foco). El foco de teclado sigue con el anillo separado de `color/border/focus`.
- **Lupa:** `icon/default` en reposo, `icon/brand` con hover o foco.
- **Contacto:** `field/text` y `field/dropdown` del formulario en el mismo gris plano, con el mismo hover y foco. Alto de 58 sin cambios (pasar a 56 sigue abierto y requiere Figma).
- **card/product:** estilo de línea, solo borde `border/subtle`, sin sombra.
- Queda como exploración local (no en el sitio): la versión de 04 Productos con la barra elevada (`demo/exploracion-estilo.html`, rama `explore/`).
- **Pendiente (diseño):** reflejar todo en Figma (search/bar con Size sm y propiedad `Style`, field/text, field/dropdown, card/product) y definir el semántico del gris.

## 2026-12-15 · Barra de resultados de 56 y «Cómo leer el código» en las cards

- **Barra de resultados desde 1024 px:** buscador (Size=sm), «Ordenar por» (field/dropdown Size=sm) y el selector de vista miden **56** de alto con `radius/lg`, alineados con los controles de 56 de la ficha. Por debajo de 1024 siguen en 48, a la altura del botón Filtros. **Pendiente (diseño):** reflejarlo en Figma (hoy 48 con `radius/md`).
- **Cómo leer el código (SKU):** `<chint-card-product show-code-info>` muestra un botón «i» (mismo tamaño que Copiar código, para que no choquen) que abre `<chint-code-guide>`: popover en Desktop, hoja inferior en Mobile. Lo activa `<chint-products-page>` solo en los productos cuya línea tiene definición en `src/data/nomenclatura.js` (hoy NXB, NXL, NXC, NXM, RT y NXR: unos 320 de 1227 SKU).
- Los textos son **provisorios** (PDF de la lista de precios, con errores conocidos). **Pendiente:** revisión del equipo, ubicación definitiva de las definiciones y diseño en Figma. Falta la franja «Cómo leer este código» en la ficha, que el prototipo sí tenía.

## 2026-12-15 · Nomenclatura de códigos en dos capas y borde sutil en las pills

- **Nomenclatura (`src/data/nomenclatura.js`):** un diccionario de tipos de segmento compartidos (polos, curva, corriente, poder de corte, sensibilidad, tipo de fuga, bobina, frecuencia…) y un patrón por línea con el orden de sus segmentos. Pasa de 6 a 20 líneas definidas (más 6 a revisar) (unos 517 de 1227 SKU con botón). El archivo pesa unos pocos KB y se mantiene por línea, no por producto.
- Las líneas con error o duda en el PDF (NL210, NXMS, NXZ, NS2, NP8, NXJ) están cargadas con `review: true` y no muestran el botón hasta que el equipo las confirme. El PDF de la lista de precios sigue fuera del repo (trae precios).
- **Cómo leer el código:** el panel suma el velo de overlays (`bg/inverse` a `opacity/scrim`) detrás, en Desktop y Mobile; un clic en el velo lo cierra.
- **tag/feature:** conserva el fondo `color/bg/soft` y suma un borde interno de 1 px en `color/border/subtle` (muy sutil; el gris solo se perdía sobre el blanco de la card). No cambia el alto (24). **Pendiente (diseño):** reflejarlo en Figma si no está.

## 2026-12-15 · Categorías de la home en bento
- 01 Home reemplaza la grilla de card/category por `<chint-bento-categories>` (6 cards, degradé gris sin borde, patrón sutil por producto, imagen estática). Sin card «Todas las categorías». Sin nodo en Figma por ahora. `card-category` no se tocó.

## 2026-12-16 · Ficha: un atributo con una sola opción tachada no se muestra

- Pedido: si un selector de variantes no tiene ninguna opción elegible, el atributo no se muestra, aunque haya varias tachadas. Ejemplo: Polos con solo «4P» punteado en SHT-X3, y Categoría de empleo en OUVT-X1 (AC-12 y AC-12 / DC-12, las dos tachadas).
- Una sola opción válida sigue viéndose como chip Selected (decisión 2026-12-01). Si en el conjunto hay una sola opción que se puede elegir, las tachadas no se muestran. Ejemplo: en NXM-125S/3300 125A la corriente de cortocircuito es siempre 25 kA; 35 kA y 50 kA no aparecen. Si hay dos o más elegibles, las tachadas se siguen mostrando.
- La tachada no se puede elegir: ni clic, ni Espacio, ni flechas. Antes llevaba al primer SKU con ese valor (descripción de Figma y decisión 2026-12-01). **Pendiente (diseño):** actualizar esa descripción en Figma.

## 2026-12-16 · Compatibilidad por familia: las columnas se llaman igual, el significado no

- En la base los accesorios van a llegar siempre como `Compatible_1`, `Compatible_2`, … (SKU). El número no nombra el accesorio y ese nombre no viene en la base. Está en `COMPATIBLE_GROUPS` (`src/data/compatibilidad.js`), con el código de Familia: en `CAJA MOLDEADA FIJA`, `Compatible_1` es el contacto auxiliar de posición; en `CONTACTORES`, el contacto auxiliar frontal. Cada familia se carga aparte. Algunas van a compartir un significado y otras no. Si la familia todavía no está en el diccionario, el accesorio se agrupa por su subfamilia.
- Mientras la base no traiga los SKU, cada familia es un CSV en `demo/fixtures/source/` y una línea en `compatibilityCsvUrls`. La planilla solo aporta los SKU (varios en la misma celda, separados por `&`). El nombre del grupo sale del diccionario, no de la fila de títulos. En la ficha del accesorio, Compatibilidad son los productos que lo nombran.
- Hoy están NXM regulación fija (`compatibilidad-nxm.csv`) y contactores NXC (`compatibilidad-nxc.csv`). El resto del catálogo sigue con `accesorios-inferidos.json`. El 2026-12-21 se cargó el resto de la planilla maestra (ver esa fecha).
- Si un SKU de la planilla no está en el catálogo, esa fila no se muestra. En NXM faltan el interruptor `NXM-400S/4300B 315A` y los accesorios `FCP-M1 4P`, `MD-M2 A2 S AC400V`, `MIT-M2 4P`, `MD-M3 A21 AC400V`, `AX-M4 L`, `SHT-M4 A2 R AC400V` y `MD-M4 A2 AC400V`.
- **Provisorio.** Cuando la base tenga el campo, se borran los CSV y `src/data/compatibilidad.js`.

## 2026-12-16 · Foto de la ficha: ampliar y compartir

- El botón de ampliar deja de ser la lupa azul (button/icon Primary, `zoom-in`) y pasa a ser un cuadrado blanco con borde y el ícono `expand` (flechas hacia las esquinas), arriba a la derecha de la foto.
- Compartir abre un menú con Copiar enlace, Correo y WhatsApp. Deja de copiar el enlace de un clic y de usar la hoja nativa en pantallas táctiles.
- Los dos controles van adentro del panel, arriba a la derecha: Compartir es solo el ícono, al lado de Ampliar. **Pendiente (diseño):** reflejarlo en Figma (product/media).

## 2026-12-16 · Bento de categorías «gris con toque azul»

- `<chint-bento-categories>` pasa a la dirección elegida en `demo/explorar/home-cards.html`: card `bg/soft` con degradé `bg/brand-subtle` suave, circuito que esquiva el título y corre con hover, flecha blanca que pasa a `bg/brand`, cantidad de cards por ancho (4 · 5 · 4 · 5 · 6).
- Sin Cargador de auto eléctrico. Orden: Riel DIN, Interruptor caja moldeada, Comando motor, Medición, Seccionador y conmutador, Factor de potencia.
- Imagen definitiva de cada categoría: collage fijo de 3 productos de la base, armado con `demo/explorar/collage-tool` (hoy en `demo/fixtures/collages-categorias.json`; `TODO` datos: dónde se publican los PNG). Sin nodo en Figma (`TODO` diseño).

## 2026-12-17 · «Cómo leer el código»: el código subrayado abre la guía

- Se exploraron en la demo de 04 Productos cinco formas de presentar la guía en card/product: el ícono «i» junto a Copiar (lo de antes), el código subrayado, un link con texto, el código segmentado y dos íconos con pesos distintos. Con el «i», ninguno de los dos íconos se distinguía y la función nueva no se descubría.
- **Elegida: código explicable.** El código lleva un subrayado punteado en azul de marca (`color/border/brand`, `border/strong`), la convención de «esto tiene explicación», y al tocarlo se abre `<chint-code-guide>`. Hover: el código pasa a `text/brand`. Copiar código sigue siendo el ícono gris (gesto conocido). Sin aviso arriba de la grilla, sin separar el código en partes al pasar el mouse y sin cursor de ayuda.
- **Velo:** rodea la card con su forma exacta (posición y radio); quedan a la vista solo la card, con borde `border/brand`, y la guía. El clic en el velo cierra sin activar lo de abajo.
- **Guía:** en cada fila, nombre y significado a la izquierda y la parte del código sola a la derecha.
- **Pendiente (diseño):** dibujarlo en Figma (card/product con el código subrayado y un nodo para `<chint-code-guide>`).

## 2026-12-18 · Todas las barras de búsqueda blancas y elevadas

- search/bar deja de tener relleno gris: Size=sm (results/toolbar de 04 Productos, 03 Resultados y 05 Descargas con resultados) y la columna de filtros del Blog pasan a ser blancas, con borde interior `color/border/subtle` y `elevation/card`, igual que la del navbar y la del encabezado de Descargas. Mismo hover y foco (anillo `color/border/brand-soft`, línea `color/border/brand`). Reemplaza en esta parte la decisión del 2026-12-15.
- Se quita el atributo `fill` de `<chint-search-bar>` (solo lo usaba el Blog).
- Los campos de formulario (field/text y field/dropdown de 09 Contacto) siguen en gris plano.
- **Pendiente (diseño):** reflejarlo en Figma (search/bar Size=sm sin la propiedad `Style` Filled).

## 2026-12-18 · Buscador de results/toolbar alineado con la grilla

- En 04 Productos (y 03 Resultados), desde 1024 px el buscador termina donde termina la anteúltima card de la fila y «Ordenar por» + vista ocupan el ancho de la última. Se ajusta solo según las columnas (2, 3 o 4). Gap entre el buscador y el orden: `space/gap/md` (antes `sm`), el mismo que entre cards.
- **Pendiente (diseño):** reflejarlo en Figma (results/toolbar).

## 2026-12-18 · Sombra de las barras de búsqueda con tinte de marca

- `elevation/card` sola casi no se veía. search/bar suma una capa azul: `color/bg/brand` a `opacity/overlay-hover` (12 %; se probó 20 % y quedó intensa), desplazamiento `space/gap/sm`, contracción `space/gap/sm` y desenfoque `space/gap/2xl`. Se mantiene en hover y foco (antes la sombra desaparecía con hover).
- Sin tocar Figma por ahora (pedido del equipo). **Pendiente (tokens/diseño):** crear el estilo de efecto (p. ej. `elevation/raised`) y reemplazar la mezcla del CSS.

## 2026-12-18 · Controles de la barra de resultados en gris (`fill`)

- Como las cards de producto son de línea, «Ordenar por» (field/dropdown) y el selector de vista (control/view-switcher) de results/toolbar pasan a gris plano, sin borde ni sombra. El buscador queda blanco y elevado: es la acción principal.
- Se resuelve con una propiedad `fill` en `<chint-field-dropdown>` y `<chint-control-view-switcher>` (no pisando estilos desde afuera). El formulario de 09 Contacto pasa a usar `fill` en sus desplegables en vez de su CSS propio; se ve igual.
- **Pendiente (diseño):** definir si `fill` queda como propiedad de los componentes en Figma (p. ej. `Style` Outlined · Filled en field/dropdown y control/view-switcher) y crear el semántico del gris.

## 2026-12-18 · Un solo gris: `color/bg/soft`; la barra vuelve a `elevation/card`

- El relleno de `fill` (field/dropdown, control/view-switcher) y de los campos de 09 Contacto pasa de la mezcla 50 % de `bg/soft` y `bg/subtle` (#f6f6f6, sin token) a **`color/bg/soft`** (#f9f9f9), el mismo de la caja de filtros (filter/group Box). Se cierra el pendiente del semántico del gris.
- Con los controles grises al lado, search/bar vuelve a su sombra de siempre (`elevation/card`, sin capa azul): reemplaza la decisión «Sombra de las barras de búsqueda con tinte de marca» de hoy.

## 2026-12-18 · Dos grises: controles de barra y campos de formulario

- Corrige la entrada «Un solo gris» de hoy: en 09 Contacto `bg/soft` se veía muy claro sobre la tarjeta blanca.
- **Controles de la barra de resultados** («Ordenar por», vista): `color/bg/soft` (#f9f9f9), el de la caja de filtros. Es el valor por defecto de `fill`.
- **Campos de formulario** (09 Contacto): vuelven al gris anterior, mezcla 50 % de `bg/soft` y `bg/subtle` (#f6f6f6). Contacto lo define en `--chint-field-fill` y field/dropdown `fill` lo hereda. **Pendiente (tokens):** semántico propio (p. ej. `color/bg/field`).
- Documentado en Storybook: field-dropdown · Fill muestra los dos grises lado a lado.

## 2026-12-18 · Gris de formulario con token; mega menú en `bg/soft`

- Los campos de 09 Contacto pasan de la mezcla sin token (#f6f6f6) a **`color/bg/subtle`** (#f3f3f3), el token existente más cercano. Revisado en la página: se leen como campos sin quedar intensos. Ya no hace falta un semántico nuevo para el gris.
- Mega menú (navbar Desktop): el fondo del área de productos (card/family) pasa de `color/bg/subtle` a **`color/bg/soft`**, más suave. El drawer de Mobile y Tablet sigue en `bg/subtle`. **Pendiente (diseño):** reflejarlo en Figma (02 Mega menu).

## 2026-12-18 · Filtros de 05 Descargas como los de 08 Blog

- Tipo de documento y Familia dejan los radios: filter/option Control=None, la opción elegida con `color/bg/brand-subtle` y texto `color/text/brand`, igual que el Blog. Son de selección única.
- Cada grupo suma una primera opción «Todos» / «Todas las familias» (elegida cuando no hay filtro), como el Blog: sin radio no había forma de volver a ver todo desde la lista. Los chips de la barra con × siguen funcionando.
- También el formato del Blog: en la columna, filter/group Type=Divider (sin caja gris, línea debajo de Tipo de documento, gap `space/gap/lg`); en el drawer de Mobile y Tablet, Type=Box.

## 2026-12-18 · filter/option None más redonda y aireada

- La opción sin control (Blog, Descargas, navegación de familias de 04 Productos) pasa de 34 de alto, padding lateral 12 y `radius/sm` a **40 de alto** (padding vertical `space/padding/sm`, el 8 de Figma, sin alto fijo), **padding lateral `space/padding/md`** y **`radius/md`**, el de los elementos de 40–50 px (botones, ítems de menú). Checkbox y Radio no cambian.
- **Pendiente (diseño):** reflejarlo en filter/option Control=None de Figma.

## 2026-12-18 · 05 Descargas: sin chips de filtros y fila con botón

- **Tipo de documento y Familia** se eligen en la columna (selección única): no son filtros aplicados. La barra deja de mostrar chips y «Borrar filtros»; en Mobile y Tablet queda el botón Filtros (drawer) con su contador.
- **Arreglo:** elegir «Todos», «Todas las familias» o borrar filtros sin texto buscado ya no vuelve a la página inicial de Descargas: queda la lista de todos los productos (`?ver=todos`).
- **Fila de resultados con botón** (se descarta la variante sin botón y el selector de la demo). Miniatura más grande (120, `size/thumbnail-lg` × 1,5; `TODO` token), descripción en `role/body` (16), sin las pastillas de características del producto. En modo documento, el tipo y el formato («Ficha técnica · PDF») pasan de texto azul arriba del código a una pastilla gris tag/feature debajo de la descripción.
- **Pendiente (diseño):** dibujar la fila en Figma (hoy sin nodo).

## 2026-12-18 · Filtros: opciones en 0 ocultas, elegidas en azul y checkbox más redondo

- **Opciones sin resultados:** en 04 Productos, 05 Descargas y 08 Blog se **ocultan** en vez de deshabilitarse (antes, regla de filtros de Figma). Evita listas largas en 0 al combinar filtros (por ejemplo Tensión con un solo valor posible). La elegida siempre se ve. filter/group no cuenta las ocultas para `max-options` ni para «Ver más (n)».
- **Opción elegida** con Checkbox o Radio: etiqueta en `color/text/brand` y strong, como Control=None (Blog, Descargas).
- **control/checkbox:** radio `radius/xs` (4) en vez de `radius/2xs` (2), el que DESIGN.md indica para elementos ≤ 20 px.
- **05 Descargas:** «Ordenar por» solo con el valor (Label inside apagado), como en Mobile.
- **Pendiente (diseño):** reflejar en Figma (filter/option, control/checkbox, regla de filtros).

## 2026-12-18 · 05 Descargas: cantidad y «Ordenar por» en una fila

- results/toolbar sin buscador: la cantidad ocupa el lugar del buscador, en la misma fila que el orden y centrada con él (antes, fila propia arriba). 04 Productos (con buscador) no cambia.
- En Descargas, «Ordenar por» mide `layout/card-min` (280) con `--chint-results-toolbar-trailing`: el valor y el menú abierto no quedan apretados.

## 2026-12-18 · Hover con línea de marca y filtros a 16

- **Hover** de search/bar, field/dropdown `fill` y los campos de 09 Contacto: pasa del anillo de 2 px en `color/border/brand-soft` (casi invisible) a una línea de `border/default` en `color/border/brand`. El foco sigue con esa línea + el anillo suave. search/bar conserva `elevation/card` en hover y foco.
- **filter/option:** etiqueta de `role/body-sm` (14) a `role/body` (16), elegida `role/body-strong`; cantidad de `role/label` (12) a `role/body-sm` (14). Con Futura, 14 quedaba chico en la columna. Mismo interlineado (24): el alto de las filas no cambia. Aplica a 04 Productos, 05 Descargas y 08 Blog.
- **Hover de familia y subfamilia** (Control=None): fondo `bg/subtle` y etiqueta en strong (ver entrada siguiente).
- **Pendiente (diseño):** reflejar en Figma.

## 2026-12-18 · filter/option None: hover en strong

- En las opciones de navegación (Control=None: subfamilias de 04 Productos, 08 Blog, 05 Descargas) el hover suma la etiqueta en strong al fondo `bg/subtle`: el gris solo quedaba plano. La elegida sigue en `bg/brand-subtle` con texto de marca.
- Excepción a «no cambiar el peso en hover» (DESIGN.md §6): la etiqueta ocupa todo el ancho y la cantidad queda fija a la derecha, así que no empuja nada; a lo sumo un nombre muy largo baja a dos líneas. Checkbox y Radio no cambian (su hover es la etiqueta en `text/link`).
- Ajuste del mismo día: en hover la etiqueta también pasa a `color/text/brand` y el ícono a `color/icon/brand`. Hover = fondo `bg/subtle` + texto e ícono de marca en strong; elegida = fondo `bg/brand-subtle` + texto e ícono de marca en strong.

## 2026-12-18 · Hover según el uso de filter/option None; acento menos redondo

- **filter/option None, dos hovers** (sin propiedad nueva: lo decide `href`):
  - Navegación (`href`, subfamilias de 04 Productos): fondo `bg/subtle`, strong, texto `text/brand` e ícono `icon/brand`.
  - Selección en el lugar (08 Blog, 05 Descargas): fondo `bg/subtle`, strong, texto e ícono en `text/primary` (negro), para no competir con la opción elegida, que ya es azul. `TODO` (tokens): no hay `color/icon/*` tan oscuro.
- **accent** (títulos de página, section/heading, menu/family elegido): radio de `radius/xs` a `radius/2xs`. Sobre un ancho de 6 u 8, `radius/xs` dejaba los extremos totalmente redondeados; con 2 las esquinas quedan apenas suavizadas, como las terminaciones del logo. **Pendiente (diseño):** reflejar en Figma.

## 2026-12-18 · 05 Descargas: «Centro de descargas» y títulos

- El h1 pasa de «Fichas técnicas, manuales y catálogos» a **«Centro de descargas»** (demo y `src/pages/descargas.html`).
- Las cards de tipo de documento van sin título («Buscá por tipo de descarga» se quita; se elimina el slot `types-heading`), apenas debajo del encabezado.
- «Preguntas frecuentes» usa section/heading, con el acento como las demás secciones.

## 2026-12-18 · Indicador de página actual (nav) y de pestaña activa (ficha)

- Referencia: el sitio global de CHINT. La página actual de la nav se marca con una **línea sólida en `color/border/brand`, de 4** (`border/strong` × 2, sin token de grosor), del ancho del texto y **pegada al borde inferior de la barra** (no al pie de la pastilla). Reemplaza la línea de 2 en `gradient/brand`, que se perdía: su extremo celeste no llega a 3:1 sobre blanco.
- Las pestañas usan el mismo indicador (4, `border/brand`) para que se lea qué panel está abierto.
- Nav Desktop: `role/body-lg` (16 → 18, Book), pensado desde Wide; el reescalado Wide → Desktop queda para el sistema tipográfico por dispositivo. Hover y Open sin cambios (fondo).
- Ficha: tab Size lg en todas las medidas con `role/body-xl-strong` (18 → 20; el global usa 22, fuera de la escala; `role/heading-3` resultó grande) en el mismo peso en Default y Active, con padding lateral `space/padding/lg` e inferior `space/padding/xl` (el global usa 24 · 34): la línea pasa el ancho de la palabra y queda separada del texto, como en el global. Las pestañas van sin gap (el aire es el padding). La pestaña hace de título: se quitan los títulos «Accesorios», «Compatibilidad» y «Documentos» de los paneles, que repetían el nombre de la pestaña.
- Pendiente: reflejar en Figma (tab, menu/primary) y decidir si la nav sigue marcando la página actual (el global no lo hace).

## 2026-12-18 · Suavizado de la tipografía

- `ChintElement` ya no pone `-webkit-font-smoothing: antialiased` en cada `:host`. En macOS esa regla quita el engrosado que el navegador aplica al texto y Futura BT Book (400) se veía casi como Light al lado del sitio global de CHINT. El peso no cambió: sigue siendo Book (400) y Bold (700).

## 2026-12-18 · 05 Descargas: título principal más grande

- El h1 «Centro de descargas» pasa de `role/heading-2` (el mismo de «Explorá por familia» o «Preguntas frecuentes») a **`role/heading-1`** (32 → 40), para distinguirlo como título de la página. El encabezado gana aire: padding vertical `space/padding/5xl` (antes `4xl`). Figma sin reflejar.

- Ajuste: la línea de la página actual de la nav baja a 3 (2 se veía demasiado fina); la de las pestañas queda en 4. Los dos grosores no tienen token (en código, `border/strong` × 1,5 y × 2): hay que crearlos en Figma. Cada una en proporción a su texto (18 · 20 bold).

## 2026-12-18 · section/related-products: flechas y fondo

- Banda en `color/bg/soft` (el gris del mega menú; antes `bg/subtle`) y padding vertical `space/section/sm` (40 → 64).
- Las flechas pasan a dos **button/icon Primary md** juntos (el del buscador del navbar), en lugar de carousel/arrow a los costados y de las flechas con hover de `bleed`. Atributo `controls`: `bottom` (por defecto; esquina inferior derecha, en la fila de los puntos) en la ficha, donde arriba está «Ver todos»; `top` (arriba a la derecha) en Destacados de 01 Home.
- 01 Home: Destacados sin «Ver todos» (llevaba a todo el catálogo); se quita el atributo `featured-href`. Figma sin reflejar.

## 2026-12-18 · navbar Mobile: botones de ícono todos azules

- En el navbar Mobile y Tablet, Menú (`menu`) y Cerrar (`x`) pasan de button/icon Secondary (gris) a **Primary** (azul), como Buscar. Al lado de uno azul, el gris se leía como deshabilitado; el color no marca jerarquía entre acciones del mismo nivel. Figma sin reflejar.

## 2026-12-18 · button/icon Primary: estado Disabled

- Figma dibuja Primary Disabled con fondo `color/bg/muted` (gris) y el ícono azul: se confundía con Type=Secondary, que es otro botón (gris) con otro uso (por ejemplo, limpiar la búsqueda).
- En código, Disabled es **el mismo botón de Default (`bg/brand-subtle` + `icon/brand`) atenuado a `opacity/disabled` (40 %)**, sin hover ni pressed y con cursor `not-allowed`. Se lee como el mismo botón, apagado, sobre blanco y sobre gris. El contraste bajo está permitido en elementos deshabilitados (WCAG 1.4.3 y 1.4.11 los exceptúan).
- Lo usan, por ejemplo, las flechas de section/related-products en el extremo del carrusel.
- `opacity/disabled` amplía su uso (antes solo sobre fondo oscuro). Pendiente: reflejar en Figma el estado y la descripción del token.

## 2026-12-18 · card/product: la imagen lleva a la ficha

- La card no puede ser un link entero (tiene Descargas, Copiar y el código explicable con su subrayado punteado), pero el hábito de los usuarios es tocar la card para entrar al producto. Con `href`, **la imagen es un link a la ficha**, igual que «Ver producto».
- Es un link redundante: `tabindex="-1"` y `aria-hidden`, así teclado y lectores de pantalla tienen un solo camino (el botón «Ver producto») y no oyen el link dos veces.
- Hover (puntero fino): cursor de link y la foto crece apenas (`scale(1.04)`, solo transform; sin animación con `prefers-reduced-motion`). `TODO` (diseño): tokens de movimiento y reflejarlo en Figma.

## 2026-12-21 · Tokens desde Figma, componentes desde el código y Storybook

- **Tokens:** siguen naciendo en Figma (variables y estilos) y se exportan por MCP. Se cambian solo ahí; si hace falta un cambio urgente en código, va en `tokens/overrides.json` con su motivo y se refleja en Figma después.
- **Componentes:** dejan de requerir un nodo de Figma. Se construyen y ajustan directo en `src/components/` y se documentan en Storybook (variantes y estados). Si el código y el set de Figma no coinciden, manda el código. El pedido de la tarea tiene que dejar claro qué se construye (variantes, estados y datos); si no, se pregunta.
- **Pantallas:** Figma tampoco manda sobre las páginas (qué bloques lleva cada una y en qué orden). Las pantallas y los sets quedan como historial y se van a desactualizar; manda el código y Storybook. En Figma solo mandan los tokens (corrección del mismo día).
- **Documentación:** las fichas `doc/<nombre>` de Figma (00 Documentación) dejan de actualizarse. La documentación de cada componente es su README y su story.
- **`demo/index.html`:** ya no se actualiza (estaba desfasada de los componentes). Se retira cuando todos los componentes tengan story. Las páginas completas no se documentan en Storybook: solo componentes, tokens y variantes.
- **Storybook:** por ahora solo local (`npm run storybook`); no se publica. Guía para el equipo: `docs/storybook-equipo.md`.
- **Pendiente:** actualizar en Figma la copia de AGENTS.md, DESIGN.md y CLAUDE.md (página 00 Plan del proyecto, `1344:3493`).

## 2026-12-21 · Sin letter-spacing negativo en los estilos de texto

- Los estilos `role/display`, `display-sm`, `heading-1` (−2 %), `heading-2` y `heading-3` (−1 %) se veían raros con Futura BT. Ahora ningún `role/*` lleva tracking.
- Se aplica con un override (`tokens/overrides.json` · `textStyles.letterSpacing`, leído por `scripts/tokens-import.mjs`). Desaparecen las variables `--chint-type-*-tracking` y las líneas `letter-spacing` de las clases `.role-*` y de los componentes.
- Se reemplaza la decisión de tracking del 2026-12-01. El eyebrow conserva su +6 %.
- Pendiente (diseño): poner `letterSpacing` en 0 en los estilos `role/*` de Figma y borrar el override.

## 2026-12-21 · Radios por altura, sin sombra en la barra de búsqueda y en card/download

- **Regla de radio por altura** (DESIGN.md §5), aplicada en la auditoría de radios del 2026-12-21 (el archivo se borró el 2026-12-22: la regla vive en DESIGN.md §5): filas de lista → `radius/lg` (product/related-row, document/row, product/compatibility-link, search/suggestion); cards y contenedores de ≥ 80 px → `radius/xl` (card/download, cta/contact, product/spec-group, product/related-group, filter/group Box); controles de 40–50 px → `radius/md` (dropdown/option, pagination/item, badge/certification). Todo sigue saliendo de tokens `radius/*`.
- **Sin sombra:** search/bar pasa a blanca con borde interior `border/default` (antes `border/subtle` con `elevation/card`); card/download pierde `elevation/card`. El resto de componentes con `elevation/card` queda igual hasta decidir (document/row, download/row, product/related-row, card/category, field/dropdown, navbar, tab/choice, variant/option).
- Pendiente (diseño): sin medir callout/info, stat/item, tab/choice, product/mini-card y button lg.

## 2026-12-21 · results/toolbar: orden en texto en la fila de la cantidad; vista y buscador con borde

- El gris plano (`fill`) de «Ordenar por» y del selector de vista no iba con la barra de búsqueda, que pasó a blanca con borde. Los dos vuelven a blanco con borde `border/default` (el selector de vista) y el orden pierde la caja.
- «Ordenar por» es un field/dropdown `type="text"` («Ordenar por: Más relevantes ⌄»): es un control de poco peso. Va en la fila de la cantidad ("24 de 247 productos"), al extremo derecho, sin sumar filas. Referencia: el «Most popular ⌄» de Mobbin.
- Debajo quedan el buscador (todo el ancho que queda) y el selector de vista al costado. Se quita la medición de la card (`--chint-results-toolbar-trailing`) y el buscador ya no termina donde la anteúltima card.
- Mobile y Tablet: buscador a todo el ancho; Filtros a la izquierda (y la vista a la derecha en Tablet). Por debajo de 480 px se oculta el texto «Ordenar por:» y queda el valor con el chevron.
- `fill` sigue solo en field/dropdown para el formulario de 09 Contacto; se quitó de control/view-switcher.

## 2026-12-21 · 01 Home: «Accesos rápidos»

- La banda de Descargas pasa a llamarse **Accesos rápidos**, sin el link «Ver todas las descargas» (la tercera card ya lleva al centro).
- Tres card/download iguales, con la acción que dice qué hacen: **Catálogo general CHINT** («Ver catálogo») y **Lista de precios** («Ver lista») abren un PDF en pestaña nueva (`arrow-up-right`); **Centro de descargas** («Ir al centro de descargas») lleva a `/descargas` (`arrow-right`).
- Pendiente (equipo): URLs de los dos PDF (hoy `#catalogo` y `#lista-de-precios`), si la lista de precios es pública, y los textos de las descripciones (provisorios). Pendiente (diseño): definir la card (hoy la de card/download con media de ícono, alta para un acceso rápido).
- En Descargas, el catálogo general y la lista de precios van como franja destacada sobre las familias (por construir).

## 2026-12-21 · Home: Accesos rápidos bajo Destacados y título de Destacados

- «Accesos rápidos» va justo debajo de «Productos destacados» (antes del blog).
- El h2 de Destacados llegaba por el slot `featured-heading` y no recibía el estilo de section/heading (que solo estiliza `slot="title"`): ahora `home-page.css` le da `role/heading-2`, igual que las demás secciones.

## 2026-12-21 · Sin sombras en filas y controles; un solo componente de archivo

- Se quita `elevation/card` de document-row, product-related-row, field-dropdown, variant-option, tab-choice y navbar (la barra queda con línea inferior `border/default`). El sistema es de líneas; la sombra queda solo en overlays (`elevation/overlay`).
- `card/category` se elimina (la Home usa el bento).
- `download-row` se fusiona en `document-row`: una sola fila de archivo (ficha y modal de descargas), con `icon` y acción Secondary (la principal es «Generar ficha técnica»). `format` pasa a slot `meta`.
- product/related-row: miniatura más grande (`size/thumbnail-lg`) y chips con `tone="accent"` en tag-feature (`bg/accent-subtle`).

## 2026-12-21 · Compatibilidad y Accesorios sin fondo gris

- product/related-group pasa de `bg/soft` a `bg/page`: la caja queda con borde y las filas blancas. Se agrega la story de document-row con los cinco íconos de archivo.

## 2026-12-21 · document-row con los íconos glass de Descargas

- `icon` de document-row pasa a los íconos glass de «Explorá por tipo de documento» (`datasheet`, `catalog`, `manual`, `certificate`, `cad`; también `ce` e `iram`), sin la caja `bg/brand-subtle` de antes. `certificate` usa el glass de IRAM mientras no haya uno genérico (`TODO` diseño).
- document-row tiene `size`: `md` (la ficha, ícono sobre caja) y `sm` (el modal de descargas, glass chico sin caja; el modal lo pone solo).

## 2026-12-21 · product/related-row en líneas

- La fila pierde caja y radio: solo línea inferior `border/subtle` (la última sin pie no la lleva). Botón «Ver» pasa de lg (16 px) a sm (14 px). Los chips van arriba del nombre y, en tone accent, en bold (`label-strong`; no hay Medium en Futura BT). El grupo (`related-group`) queda con padding lateral `space/padding/md` y filas sin gap.
- Corrección: el botón «Ver» de related-row pasa de sm a **md**, el mismo button Secondary md que «Descargar» de document-row (14 px, `role/body-sm-strong`, alto 48). sm es otro estilo de texto (`label-lg-strong`) y más bajo.

## 2026-12-21 · related-row: título, tags y pie sin relleno

- Nombre del producto en la fila: `role/body-strong` (16/24), un escalón menos que el título del grupo (`role/body-lg-strong`).
- Chips debajo del nombre (arriba del código); tone accent con texto `text/primary` (ya no azul de acción) y fondo `bg/accent-subtle`.
- product/see-more («Ver los N…») sin fondo ni radio: solo texto en `text/link`.

## 2026-12-21 · related-row más sobria

- Los chips vuelven al estilo normal de tag/feature (`bg/soft`, borde `border/subtle`, `role/label`); se quita `tone="accent"`. El nombre del producto pasa a `role/body` (Book): Futura BT no tiene Medium (solo Light, Book y Bold).

## 2026-12-21 · related-row: jerarquía

- Nombre en `role/body-strong` con `text/secondary` (bold sin el negro de `text/primary`); orden nombre → código → chips, con más aire (`space/gap/xs` entre líneas y `space/gap/sm` antes de los chips). La foto de la miniatura usa `mix-blend-mode: multiply` para que el blanco de la imagen no se vea como un recuadro sobre el gris.
- related-row: padding vertical `space/padding/md` (16, antes 12); el lateral sigue en `space/padding/sm-md`.

## 2026-12-21 · group-header: la cantidad se queda junto a la flecha

- Se probó la cantidad al lado del título en Desktop y se descartó: funciona mejor al extremo, junto a la flecha.

## 2026-12-21 · Compatibilidad: se carga la planilla maestra

- La planilla [Compatibilidad de accesorios](https://docs.google.com/spreadsheets/d/1-SqNhxosJW7hozpFrtcvHGKfWxANot7GmrdbxYRoPuE/edit) tiene una hoja por línea. Cada hoja trae los SKU de `Compatible_N` y, arriba del encabezado, el nombre de esa columna en esa línea.
- Se cargan todas las hojas con `Compatible_N`: NXM, NXMS, NXMLE, NXHM, NS2, NXC, NXC-M, NXR, NXB-63, NXB-125, NF2, RT36, NHR17, NHR40, NHRT40, RT28, NXJ, NP8, BAGB y NXA. NXQ no tiene esas columnas: es la tabla de referencia casetina ↔ contactor, y el vínculo ya está en NXC (`Compatible_7`, Casetina).
- La clave de `COMPATIBLE_GROUPS` sigue siendo el código de Familia, salvo tres familias donde la planilla usa el mismo número con otro significado: minicontactores dentro de `CONTACTORES` (subfamilia Mini), bases RT28 dentro de `BASE FUSIBLE` (SKU RT28) y NXB-125 dentro de `RIEL DIN-TERMICAS 10` (SKU NXB-125).
- Un SKU de la planilla que no está en el catálogo no se muestra. Sigue siendo provisorio: cuando la base traiga `Compatible_N`, se borran los CSV.

## 2026-12-21 — Compatibilidad y accesorios: solo lo que dicen las planillas

- Los vínculos inferidos de `accesorios-inferidos.json` (producto → accesorios y accesorio → productos) dejan de usarse como respaldo: un producto muestra accesorios y compatibilidad únicamente si están en la planilla de su línea. Los grupos y etiquetas (`grupos`) se conservan.
- Motivo: la planilla maestra (`Compatibilidad de accesorios CHINT`) ya es la fuente y no se debe inventar compatibilidad. Ejemplo: OUVT-X3 sale compatible con las 21 termomagnéticas NXB-125 porque está en la columna Compatible_4 de esa hoja.

## 2026-12-21 — Accesorios: un bloque por accesorio con una sola imagen

- En la pestaña Accesorios, los SKU de una misma subfamilia dentro de un grupo son un solo accesorio con variantes: `<chint-product-accessory-block>` (imagen grande a la izquierda, nombre arriba) con una `<chint-product-accessory-row>` por SKU (código + descripción de la base, link a su ficha). Antes, una fila de product/related-row por SKU repetía la descripción larga como título.
- `<chint-product-related-group>` suma el atributo `count` (cantidad del encabezado) porque sus hijos son bloques y la cantidad que importa es la de SKU. Sigue el tope de 3 hijos visibles.
- Provisorio: cómo distinguir variantes (hoy la descripción completa). La compatibilidad por series no cambia.
- Relación inversa (NXR y NXQ como accesorios de NXC): ya se calcula para todas las hojas en `applyCompatibilityCsv`, no hace falta cargarla a mano.

## 2026-12-21 — Accesorios: solo lo distintivo en cada variante

- Cada fila de un bloque de accesorios muestra el código y solo lo que la distingue de las demás (`distinctive` en `src/data/productos.js`): se quita el código numérico final de la descripción y las palabras que comparten todas las filas al principio y al final. Ejemplo: «… montaje superior P/nxc series - 2NC (938257)» → «2NC».
- No se puede agrupar por «misma imagen»: en la base cada SKU tiene su propio archivo de imagen, aunque la foto sea parecida. Pendiente de definir el criterio de agrupación (campo `serie` de Typesense o regla por eje, por ejemplo polos).

## 2026-12-21 — Accesorios: la imagen sigue a la variante bajo el mouse

- En `<chint-product-accessory-block>`, al pasar el mouse (o enfocar) una fila, la imagen del bloque cambia a la de esa variante (atributo `image` de `<chint-product-accessory-row>`). Con eso no hace falta agrupar por «misma imagen»: el bloque es el accesorio (misma subfamilia, regla general sin columnas nuevas) y cada variante muestra su foto.
- Hover de la fila: fondo `bg/subtle` y código subrayado (también con foco de teclado). La burbuja del encabezado cuenta SKU (`count`).
- Las filas de Compatibilidad (series de térmicas) siguen como estaban; el criterio de agrupado por eje (polos) queda pendiente.

## 2026-12-21 — Copiar código en la ficha y selector de orden simplificado

- product/summary suma `show-copy-code`: botón chico junto al nombre de la ficha (que es el código del producto), con ícono `copy` de Lucide (`icon/sm`, `icon/muted`; hover `icon/brand`) y aviso «Copiado». Mismo comportamiento que card/product.
- field/dropdown Type=text (orden de results/toolbar): ya no muestra «Ordenar por:», solo el valor («Recomendados ⌄»), en `text/brand` con peso regular (Futura BT no tiene Medium). Abierto no lleva relleno: solo la flecha pasa a mirar hacia arriba. El nombre accesible sigue siendo «Ordenar por: …».

## 2026-12-22 — Cards de blog y detalle del artículo

- card/blog-article sin productos relacionados (se ven dentro del artículo); título bold del mismo tamaño en Default y Featured con el rol nuevo `role/body-lg-strong-tight` (18/24, variable `type/body-lg-tight/leading`); tags en mayúsculas y bold; fecha o duración siempre debajo del título; hover con borde `border/brand`. Pedido del equipo.
- Tokens nuevos de color: `color/text/muted` (neutral/500, 3,2:1: no cumple AA, solo etiquetas decorativas), `color/text/accent` y `color/border/accent` (hoy sin uso).
- Portadas provisorias de las cards: fondo gris `bg/subtle`, trama de circuito con transparencias de azul de marca, celeste de acento y gris, producto y título en gris al 45 %; sin logo, sin nombre de familia y sin sombras. Las cards de video llevan el play directo sobre la portada. Se generan con `scripts/portadas-blog.mjs`; las definitivas las diseña el equipo.
- article-page: banda oscura `bg/inverse` con brillo de marca, portada 1360:640 y reproductor de YouTube en el lugar (iframe `youtube-nocookie`) cuando `video-href` es un enlace de YouTube.

## 2026-12-22 — Orden de Storybook y exploraciones

- Los títulos de las stories ya no llevan número ("Acciones/button", no "3 · Acciones/button"): el orden del menú lo define `storySort` en `.storybook/preview.js`.
- Storybook sigue el código, no Figma: toda prop de diseño que existe en el componente (type, size, fill, layout…) va en la story **Variants**; los estados de datos o interacción en **States**; el resto con los nombres fijos Playground, Variants, States, Content, Constraints, Interaction.
- Las pruebas visuales no se vuelven stories: viven en una rama `explore/<tema>` sin mergear (AGENTS.md · Storybook). Una variante pasa a Variants solo cuando se decide quedarse con ella.
- field/dropdown: `fill` tiene un solo gris (`bg/subtle`, el de Contacto). Se quitó `bg/soft` como valor por defecto porque ninguna pantalla lo usaba desde que results/toolbar pasó a Type=text.

## 2026-12-23 — Carga más rápida del catálogo y del listado

- Diagnóstico: cada página bajaba el catálogo entero de Typesense (1216 documentos, ~750 KB sin comprimir: el nginx de Typesense no usa gzip), esperaba los accesorios inferidos y las 20 planillas de compatibilidad (~480 KB; en Webflow, 21 pedidos con 404) y después pedía los nombres de los filtros. Todo en cadena y en cada página.
- `loadCatalog()` ya no espera los accesorios: `loadAccessories()` es aparte y solo lo pide la ficha.
- Con Typesense, el catálogo y los nombres de los filtros se guardan en `sessionStorage` por 30 minutos (`chint:catalogo`, `chint:catalogo-filtros`): las páginas siguientes de la visita no los vuelven a pedir. Un cambio en Typesense tarda como mucho 30 minutos en verse en una pestaña abierta.
- Las páginas del catálogo se piden todas a la vez con la cantidad de la visita anterior (`localStorage`, `chint:catalogo-total`); si ahora hay más, se piden las que faltan.
- `<chint-products-page>`: el panel de filtros de Mobile arma cada filtro al abrirlo; «Ir a los resultados»; navegación en `<nav>`; chips con el nombre del filtro en su `aria-label`; foco en la primera card nueva con «Cargar más»; «Reintentar» si falla la carga.
- Modal de descargas (04 Productos y 05 Descargas): se abre sin esperar el documento completo del producto; los datos de la ficha técnica llegan en segundo plano y el PDF los espera al descargar.
- Pendiente (equipo): activar gzip en el nginx de Typesense; a mediano plazo, pedir a Typesense solo la página visible y los conteos (`filter_by`, `facet_by`) en lugar del catálogo entero.

## 2026-12-23 — Ancho máximo del contenido: 1440 px

- `layout/max-width` pasa de 1792 a 1440 px, como macroled.com.ar. Es el ancho del contenido; `layout/gutter` va por fuera.
- Los bloques a pantalla completa no cambian: fondos de banda (`bg/subtle`, `bg/soft`, `bg/inverse`), hero de 01 Home, encabezados con foto de 05 Descargas y 09 Contacto, navbar, mega menú y footer siguen a sangre; solo su contenido se centra en 1440.
- Cambiado en Figma (variable `layout/max-width`, todos los modos) y reexportado; sin override.

## 2026-12-23 — 04 Productos: audit (segunda parte)

- tag/feature: texto en `text/secondary` (antes `text/muted`, del 2026-12-22): axe marcaba 67 chips de las cards por contraste (3,2:1, no llega a AA).
- Chips de filtros aplicados: «Corriente: 10A» en lugar de solo el valor, que podía ser ambiguo.
- Categoría que no existe: el aviso suma «Ver todos los productos».
- `src/data/listado.js`: `applyFilters` y `filterKeys` guardan sus últimos resultados por listado y cuentan las opciones en una pasada.
- Storybook: sección **Páginas** con la primera story de página, `products-page`, con datos reales de Typesense (como la demo). El mismo criterio sirve para las demás páginas.

## 2026-12-23 — Ficha: atributos que cambian juntos en el selector de variantes

- Problema: en NVF2G-S-45/TS4 el selector mostraba solo 90 A y 45 kW. Una opción se ofrecía si todos los demás atributos quedaban iguales, y en los variadores cada corriente tiene su propia potencia: se bloqueaban entre sí.
- Regla nueva (`variantAxes`, `src/data/productos.js`): los atributos que dependen del que se elige no cuentan. Elegir 75 A lleva al variador de 75 A y la potencia pasa sola a 37 kW. Entre varios SKU posibles se elige el que coincide en más atributos. Sigue vigente la decisión 2026-12-16: un atributo sin dato en el producto no se muestra.
- Líneas mezcladas (`src/data/lineas.js`): siete familias juntan en el mismo tipo líneas que no son versiones entre sí (NVF2G-S, NVF2G y NVF2L; NJYB3 y NJB1; NXCC y CJ19…). Se separan por el comienzo del SKU. Como son pocas, no se carga la columna `Serie` de la planilla; si un producto la trae, manda la serie.

## 2026-12-23 — Ficha: variantes con cualquier dato que cambie dentro de la Serie (PROVISORIO)

- Problema: AX/AL-M2 R y AX/AL-M2 L comparten Serie y la ficha no mostraba variantes. Los selectores salían solo de los filtros de la familia, y lo que las diferencia es el tipo de montaje. Pasaba en 63 series.
- Regla nueva (`src/data/variantes.js`), solo en productos con `Serie`: si con los filtros quedan productos iguales entre sí, la ficha suma los datos que cambian entre ellos, en este orden: rango de corriente, polos, tensión, potencia y contactos auxiliares tal como están en la planilla (si nadie de la serie tiene el dato normalizado), tipo de montaje, activación, modo de conexión y el color del código del SKU.
- Si aun así quedan iguales, o si a algún producto de la serie no se llega con los demás selectores porque le falta un dato, aparece un selector «Modelo» con los SKU. Así ningún producto de una serie queda sin acceso desde los demás.
- No se usan: `U_Tipo_proteccion` como dato extra (trae colores, curvas y montajes corridos en varias familias), medidas, peso, certificados, vida útil ni condiciones de uso.
- Compatibilidad no cambia: sigue agrupando solo las series que tienen selectores de los filtros.
- PENDIENTE: cuando SAP traiga att1 a att4, mandan esas columnas y `variantes.js` queda para las series que no las traigan. Falta definir el formato.
## 2026-12-21 · Home: el slider de la portada es un poco más alto

- Pedido del equipo. El hero pasa de la proporción 1440:471 (frame Home — Desktop 2561, `577:1681`) a 1440:547, la del frame Home — Desktop 2562 (`1686:2836`). Sigue sin token: se usa la proporción, también en Mobile.

## 2026-12-21 · Home: Destacados va después de la portada

- Pedido del equipo. Productos destacados queda justo después del hero y antes de «Nuestras líneas destacadas». El frame Home — Desktop 2562 (`1686:2834`) los tiene al revés; el orden pedido coincide con Home — Desktop 2561 (`577:1679`).
- Categorías deja el padding extra de arriba (`space/section/md`): ese aire separaba las líneas del hero. Ahora Destacados queda en el medio y Categorías usa el padding de sección (`space/section/padding-top`).

## 2026-12-21 · Home: Destacados automático, mismo título que las líneas y cards sin «Ver producto»

- Pedido del equipo. El carrusel de Productos destacados avanza solo cada 5 s y da la vuelta. El slider de la portada también: antes solo se movía con flechas, puntos o el dedo. Los dos se pausan con hover, foco o pestaña oculta, y no avanzan con `prefers-reduced-motion`. El intervalo no está en Figma.
- «Productos destacados» usa el mismo tamaño que «Nuestras líneas destacadas» (`section/heading` `size="lg"`).
- Las cards de Destacados no llevan «Ver producto». La imagen es el link a la ficha. El listado de Productos y los relacionados de la ficha siguen con el botón.
- Destacados suma un poco de aire arriba (`space/padding/xl`) para separarlo de la portada.

## 2026-12-21 · card/product: sombra muy suave

- Pedido del equipo. La card de producto vuelve a `elevation/card`, la sombra muy suave del token, junto al borde `border/subtle`. Reemplaza el estilo de línea sin sombra del 2026-12-15. En Mobile · 2 columns sigue sin sombra: ahí la grilla usa divisores, no cards sueltas.

## 2026-12-21 · Mega menú: más contraste, aire y línea bajo la barra

- Pedido del equipo, con el mega menú del sitio global como referencia de espacio, color y línea. El área de subfamilias vuelve a `color/bg/subtle` (como 02 Mega menu; el 2026-12-18 había pasado a `bg/soft` y se veía demasiado tenue). La barra lleva borde inferior `color/border/default` para separar el menú del panel. Las familias Desktop suman padding `space/padding/sm-md` · `md`, hover `bg/subtle` y Selected con fondo `bg/brand-subtle`. El panel queda más bajo: gap `space/gap/sm` y padding vertical `space/padding/xl-2xl`. La columna izquierda no scrollea. En pantallas de hasta 800 de alto el aire baja otro escalón para que las 11 familias sigan enteras. El drawer de Mobile y Tablet no cambia. **Pendiente (diseño):** reflejar padding, Selected y el borde de la barra en Figma.

## 2026-12-22 · Navbar: prueba de barra compacta al desplazar

- Pedido del equipo, para ver cómo queda aunque no esté en Figma. Al desplazar la página, la barra pasa de 80 a 64, el logo Desktop de `lg` a `md` y los ítems del menú de `role/body-lg` a `role/body`. Arriba del todo vuelve al tamaño de Figma. **Pendiente (diseño):** no está en Figma; alto compacto, umbral y movimiento son provisorios.

## 2026-12-22 · Home: prueba de Soluciones en tres paneles

- Pedido del equipo, con la sección de soluciones del sitio global como referencia. Tres paneles: Hogar, Industria y Automatización. Cerrado: foto con título y bajada. En hover o foco el panel se ensancha al costado, tapa la foto y muestra las macrofamilias. Va después de Destacados y antes de las líneas. Las fotos llegan a los bordes de la pantalla, sin padding ni margen lateral (2026-12-22). **Pendiente (equipo):** cuáles macrofamilias van en cada panel. **Pendiente (diseño):** no está en Figma; imágenes, textos de bajada, alto y movimiento son provisorios.

## 2026-12-22 · Home: prueba de Sobre CHINT con imagen al costado

- Pedido del equipo, para ver cómo queda aunque no esté en Figma. El banner pasa a una sección en dos columnas, como Coresa Group en Nosotros: foto a la izquierda, eyebrow, título, bajada, botón «Conocé más» y tres `stat/item` (1984, +140 países, Coresa Group). En Tablet y Mobile la foto va arriba. **Pendiente (diseño):** no está en Figma; la foto del depósito es provisoria.

## 2026-12-23 · Home: Destacados y después las líneas, debajo de la portada

- Pedido del equipo. Productos destacados va justo debajo del hero y «Nuestras líneas destacadas» (Categorías) lo sigue, antes de Soluciones (el 2026-12-22 Soluciones iba entre Destacados y Categorías). **Pendiente (diseño):** reflejar el orden en Figma.

## 2026-12-23 · Home: Destacados sobre gris suave

- Pedido del equipo. La banda de Productos destacados pasa de `color/bg/page` a `color/bg/soft` (#f9f9f9, el gris más suave de la paleta; el mismo de section/related-products en la ficha). Las cards siguen blancas (`bg/page`). **Pendiente (diseño):** reflejarlo en Figma.

## 2026-12-23 · Home: un solo ritmo de espacios en todas las secciones

- Pedido del equipo: más aire en los títulos y el mismo en todas las secciones. Borde de la sección → título (y último contenido → borde): `space/section/sm` (40 → 64; antes `space/section/padding-*`, 24 → 48). Título → contenido: `space/gap/2xl` (32 → 48; antes `space/gap/xl`, 24 → 32). Vale para Destacados, Líneas, Soluciones, Sobre CHINT, Blog, Descargas, Preguntas frecuentes y Newsletter.
- Destacados deja su padding propio: la Home pisa el de section/related-products y su gap título → cards con `--chint-section-related-products-gap` (en la ficha no cambia). **Pendiente (diseño):** reflejarlo en Figma.

## 2026-12-23 · Home: Riel DIN destacada en «Nuestras líneas destacadas»

- Pedido del equipo. En `<chint-bento-categories>`, Riel DIN es la card que resalta: desde 1300 px, alta a la izquierda en dos filas, y las otras 6 líneas en 3 columnas × 2 filas (antes 5 o 6 cards en bento con una ancha). Entre 900 y 1299 Riel DIN va arriba a todo el ancho con las 6 en 3 columnas, porque al costado las cards chicas no entran; en Tablet, arriba con 2 columnas; en Mobile, 4 apiladas.
- Pasan a ser 7 líneas: la séptima (Fusible y base, la de más productos después de las 6 de la lista) no tiene collage y usa su imagen. **Pendiente (datos):** su collage. **Pendiente (diseño):** sin nodo en Figma.

## 2026-12-23 · Home: Descargas antes que Blog

- Pedido del equipo. La sección Descargas (card/download sobre `bg/subtle`) pasa a ir antes del Blog: … → Sobre CHINT → Descargas → Blog → Preguntas frecuentes → Newsletter. **Pendiente (diseño):** reflejar el orden en Figma.

## 2026-12-23 · Home: Descargas con tres accesos ilustrados

- Pedido del equipo: algo más original que las card/download. La sección Descargas de 01 Home pasa a tres accesos: Catálogo general, Lista de productos y Material descargable, con un componente de prueba nuevo, `<chint-download-tile>`: arriba un escenario azul suave con hojas dibujadas en CSS según el tipo (tapa del catálogo, hoja con filas de códigos, archivos PDF · CAD · certificado) que se abren en abanico con hover o foco; abajo título, bajada y acción con flecha o descarga. Tres columnas hasta Tablet, una en Mobile. Toda la card es un link.
- card/download sigue en 07 Nosotros. **Pendiente (diseño):** sin nodo en Figma. **Pendiente (equipo):** URL del catálogo y de la lista de productos (hoy `#catalogo` y `#lista-de-productos`) y textos de las bajadas.

## 2026-12-23 · download/tile: imágenes en las hojas

- Cada hoja del abanico de `<chint-download-tile>` acepta una imagen propia por slot (`sheet-front`, `sheet-left`, `sheet-right`) que reemplaza el dibujo; sin imagen queda el dibujo. En 01 Home, Lista de productos usa la portada y dos páginas interiores de la lista (`s3.coresagroup.com/CHINT/WEB/lista-productos_*.jpg`). Desde 2026-12-29 el Catálogo general hace lo mismo, en 01 Home y Descargas: portada y las páginas 124 y 58 del catálogo (contactores NXC; interruptores en caja moldeada NXM), distintas de los productos de la lista, recortadas sin marcas de corte a 724 × 1024. **Pendiente (equipo):** subir `catalogo_1.jpg` y `catalogo_2.jpg` (en `demo/assets/descargas/`) a `s3.coresagroup.com/CHINT/WEB/` antes de pegar las páginas en Webflow; imágenes de Material descargable.
- Pedido del equipo: el escenario de las hojas pasa de `bg/brand-subtle` con trama de puntos al degradé `gradient/brand`.
- Pedido del equipo: escenario más alto (4:3 en vez de 16:10, hojas más grandes) y sin el texto de la acción a la vista: queda solo la flecha o la descarga junto a la bajada. El texto sigue en el HTML para lectores de pantalla.
- Pedido del equipo: vuelve el texto de la acción a la vista (con divisor y flecha); el escenario queda en 4:3.
- Catálogo general con su portada real en la hoja de adelante (`catalogo_portada.jpg`); las dos de atrás siguen dibujadas.

## 2026-12-23 · Home: Sobre CHINT con mapa interactivo

- Pedido del equipo: más aire arriba y abajo en Sobre CHINT (`space/section/md`, 56 → 96, en vez de `space/section/sm`) y, en lugar de la imagen, algo interactivo como el mapa de regiones de CHINT. Nuevo componente de prueba `<chint-world-map>`: mapa de puntos con cinco regiones, sus países y conexiones; se destaca la región con el mouse, el toque o la leyenda, y sin interacción las recorre solo. La sección queda con texto y botón a la izquierda, los tres datos a la derecha y el mapa debajo, a todo el ancho.
- **Pendiente (diseño):** sin nodo en Figma. **Pendiente (equipo):** confirmar regiones y países (hoy los de la referencia) y pasarlos a datos.
- Pedido del equipo: el mapa va al costado, como estaba la imagen. Texto, botón y datos a la izquierda (2 de 5 columnas) y mapa a la derecha (3 de 5); por debajo de 1200 px el mapa pasa abajo. Nombres de países más grandes y Europa y África reacomodadas para que se lean con el mapa más angosto.
- Pedido del equipo: sin leyenda ni lista de países debajo del mapa; queda solo el mapa con la animación y los nombres de los países sobre él. Argentina · Coresa Group más destacada: punto más grande con doble pulso y globo azul fijo.
- Pedido del equipo: el mapa sin el fondo gris (`bg/subtle`); va directo sobre el blanco de la sección.
- Se probó el mismo mapa como globo terráqueo que gira y se descartó: queda el mapa plano. Pedido del equipo: el mapa más angosto, mitad del ancho de la sección (antes 3 de 5 columnas), con los nombres de los países un poco más grandes.
- Pedido del equipo: la etiqueta de Argentina · Coresa Group más sutil: blanca con borde suave y `elevation/card` en vez del globo azul.
- Pedido del equipo: «Coresa Group» es un link a https://coresagroup.com/ y la etiqueta de Argentina ya no está siempre visible: se despliega hacia abajo desde el punto cuando Sudamérica está destacada.
- Pedido del equipo: sin recorrido automático. Argentina (Sudamérica) queda siempre activa, con su etiqueta abierta, salvo mientras el mouse está sobre otra región; al salir del mapa vuelve a Argentina.
- Pedido del equipo: todavía más aire arriba y abajo en Sobre CHINT: `space/section/lg` (96 → 128) en vez de `space/section/md`.
- Pedido del equipo: los tres datos de Sobre CHINT sin caja gris: en una fila, separados por una línea `border/default` (stat/item Type=Divider), con la cifra más grande (`size="lg"` de stat/item, tamaño de `role/heading-2`; prueba sin variante en Figma). En Mobile, apilados con la línea arriba. Se probó una versión 2 × 2 con cifras de `role/heading-1` en negro y se descartó.

## 2026-12-28 — Integración de las pruebas de 01 Home con 04 Productos y 06 Ficha

- La rama `feat/chint-home-pruebas` entra junto con el audit de Productos y Ficha. Cuando las dos partes no coincidían, **manda Home** (pedido de Laura):
  - card/product vuelve a llevar `elevation/card` en reposo (pedido del 2026-12-21), también en 04 Productos y en la ficha. El hover del 2026-12-23 queda solo en el borde (`border/subtle` → `border/default`). Se conservan el panel `bg/soft`, el espaciado parejo, el chip «Nuevo» y `reserve-pills`. `hide-view` se suma a la card; «Cómo leer el código» sigue fuera de la card (está en la ficha).
  - navbar: borde inferior `border/default` con `elevation/card`; mega menú sobre `bg/subtle` y más bajo; barra compacta al desplazar (prueba del 2026-12-22). Reemplaza «sin sombra» y `bg/soft` del 2026-12-18 y 2026-12-21.
  - 01 Home: el orden y las secciones de la rama de Home (Destacados → Líneas → Soluciones → Sobre CHINT → Descargas → Blog). Se dejan de lado los «Accesos rápidos» con card/download de `main`.

## 2026-12-28 — 04 Productos y 06 Ficha: audit (cierre)

- Ficha: al cambiar de variante se reemplaza la URL (`replaceState`) en lugar de sumar entradas al historial (con flechas, una por variante), y el foco vuelve al control del atributo que se cambió (`field-dropdown` suma `focus()`).
- filter-group: «Ver más» despliega con scroll propio, al alto de la lista plegada más media opción.
- results-toolbar: por debajo de 1024, Filtros conserva su ancho y el orden se corta con puntos suspensivos.
- Movimiento: button-icon, chip-filter y variant-option con fundido de color y escala 0,97 al apretar (como button); filter-drawer entra y sale desde su borde. Todo respeta `prefers-reduced-motion`. **Pendiente (diseño):** tokens de duración y curva; hoy los valores están escritos en el CSS de cada componente.

## 2026-12-28 — 01 Home: líneas destacadas debajo de Soluciones

- Pedido del equipo: se intercambian las dos secciones. Orden: Destacados → Soluciones → Líneas destacadas → Sobre CHINT. Reemplaza el orden del 2026-12-23. **Pendiente (diseño):** reflejarlo en Figma.

## 2026-12-28 — 01 Home: más aire arriba de las líneas destacadas

- Pedido del equipo: el padding superior de «Nuestras líneas destacadas» pasa de `space/section/sm` (40 → 64) a `space/section/md` (56 → 96), porque quedaba pegada a las fotos de Soluciones. **Pendiente (diseño):** reflejarlo en Figma.

## 2026-12-28 — 01 Home: cards de líneas destacadas con dos productos, reflejo y puntos

- Pedido del equipo. Reemplaza al circuito de líneas y al collage de 3 productos (2026-12-16 y 2026-12-17): cards `bg/soft`, nombre y cantidad arriba a la izquierda, dos productos superpuestos y escalonados abajo a la derecha con reflejo, punteado del mapa de presencia en el lado vacío y hover `bg/brand`.
- El mismo diseño en todos los anchos desde 680: Riel DIN alta a la izquierda; por debajo de 1300 se ven 4 cards chicas en vez de 6.
- **Pendiente (diseño):** sin nodo en Figma; tamaño del título y layout en desktop común. **Pendiente (datos):** fotos por línea en la base.

## 2026-12-28 — Panel de filtros de Mobile: se aplica con «Ver N resultados»

- Pedido del equipo: en el panel de filtros de 04 Productos (Tablet y Mobile) cada opción se aplicaba al tocarla y el botón «Ver N resultados» no servía.
- Ahora el panel trabaja sobre un borrador: tildar opciones cambia los conteos y el número de «Ver N resultados», pero el listado, la URL y los chips no cambian hasta apretarlo. Cerrar con ×, Esc o el velo descarta el borrador. «Borrar filtros» vacía el borrador (no lo aplica).
- Familia y Subfamilia dejan de ser links en el panel: son radios, y elegir otra queda pendiente (la fila muestra el valor elegido y se ocultan los filtros del nivel actual, que no aplican al otro). Al aplicar se navega a ese nivel.
- Lo mismo en el panel de filtros de 05 Descargas (Tipo de documento y Familia) y de 08 Blog (Tipo de contenido y Familia).
- La columna de filtros de Desktop sigue aplicando al instante.
- Modal de descargas (04 Productos y 05 Descargas): sin imagen o sin descripción aparecía el texto «null» (`replaceChildren` escribe `null` como texto); se filtran las partes vacías.

## 2026-12-28 — Arreglos de la auditoría técnica de Productos y Ficha (diseño, UX, accesibilidad y performance)

Solo lo que se puede resolver en el repo; lo que depende de Webflow, de infraestructura o de una decisión del equipo sigue en `auditoria/2026-12-28-productos-ficha/00-informe-final.md` (etapa 1 y preguntas abiertas; local, no se sube porque el repo es público).

- **Foco (WCAG 2.4.3 y 2.4.11):** quitar un chip lleva el foco al chip que queda en su lugar (sin chips, a la grilla); la paginación no se lleva el foco si la página ya lo movió a la grilla; al llegar al extremo del carrusel de relacionados el foco pasa a la otra flecha; «Cómo leer el código» lleva el foco al panel en todos los tamaños y lo devuelve al cerrar. La hoja base deja libre el alto del navbar fijo (`scroll-margin-block-start`) al enfocar o desplazar hasta algo de un componente.
- **ARIA:** el menú Compartir de product/media pasa a ser un disclosure (sin `role="menu"`, que prometía un teclado de menú). Las regiones `status` de las dos páginas quedan siempre en el árbol (vacías, fuera de la vista). Un `aria-expanded` que el host pierde se quita también del elemento interno.
- **Contraste y objetivos:** segmentos de code-guide en `text/secondary` (antes `text/muted`, 2,99:1); puntos del carrusel a 24 de centro a centro (`space/gap/md`); link de section/heading con alto mínimo de 24.
- **Reflow y texto agrandado:** el pie del carrusel deja bajar los puntos de fila en Mobile (la Ficha ya no tiene scroll horizontal a 320). navbar, results/toolbar, control/view-switcher y footer usan breakpoints en `em` (48em y 64em = 768 y 1024 con fuente de 16): si la persona agranda la fuente del navegador pasan antes al layout de Tablet o Mobile. «Ordenar por:» puede achicarse con «…».
- **Antes del upgrade:** `src/styles/undefined.css` (en `dist/chint.css`) reserva el alto del navbar y de las páginas y oculta el contenido crudo (también el h1 del CMS) mientras el bundle carga. La demo enlaza tokens.css y undefined.css en el head, como Webflow. CLS de Productos con el bundle demorado 2 s: 0,42 → 0,013.
- **Performance:** `texto.js` crea sus expresiones regulares una sola vez y guarda los resultados (mismo resultado en 7.824 textos del catálogo); el mega menú arma sus cards la primera vez que se abre; el carrusel mide sus cards solo al cambiar de tamaño; en la primera visita el catálogo pide sus páginas todas juntas (`catalogSizeHint` en `typesense.config.js`); los nombres de filtros quedan en `localStorage` para la visita siguiente; el bundle se minifica del todo (631 → 564 kB).
- **Base (`ChintElement`):** `listenWhileConnected()` para listeners de `window`, `document` y `matchMedia`, que se sueltan al desconectar (las subclases que pisan `disconnectedCallback` llaman a `super`). Las propiedades asignadas antes de definir el elemento ya no se pierden. Las dos páginas no se vuelven a armar al reconectarse con el mismo producto o nivel.
- **navbar:** el atributo de la barra compacta pasa a `data-chint-compact` (prefijo de AGENTS.md); si fallan los datos del mega menú, queda vacío sin error sin manejar.
- **Seguridad:** `src/base/safe-url.js` (solo http, https, mailto, tel y rutas relativas) en los `href` de button y button/icon y en los links del PDF; se borró `fichaHtml` (sin uso).
- **Pruebas:** axe en modo `error` con las reglas WCAG A y AA (`docs/storybook.md`); las stories de andamiaje apagan solo la regla que no pueden pasar, con su motivo.

## 2026-12-28 — Destacados y «Nuevo» desde la base

- `destacado` (int32, opcional) y `nuevo` (bool) se cargan por SKU en la planilla y llegan a Typesense por n8n. Son independientes; no son filtros ni especificaciones.
- Destacados de 01 Home: los productos con `destacado`, de menor a mayor. Se quita el atributo `featured` de `<chint-home-page>` (la lista escrita en la página).
- Etiqueta «Nuevo»: `<chint-tag-feature tone="accent">` (solo texto en mayúsculas con `gradient/brand`, con contraste menor que AA en el tramo claro, aceptado; se probaron `text/accent`, píldora celeste, celeste clara e índigo) en las cards y en la vista lista de 04 Productos.
- «Ordenar por → Novedades» en 04 Productos: los nuevos primero, sin ocultar el resto. No se agregó a 05 Descargas.

## 2026-12-28 — Blog de 01 Home

- Pasa debajo de Preguntas frecuentes y es un carrusel a sangre (el de Destacados, `per-page="3"`), sobre blanco, con «Ver todos» arriba y puntos y flechas abajo (flechas a la derecha), sin avance automático.

## 2026-12-28 — Cards y portadas del blog

- Card de blog sin línea: `bg/soft` sobre blanco y `bg/page` sobre bandas grises (artículo, Nosotros, 04 Productos).
- Portadas por tipo: video = foto real; artículo = fondo celeste claro (`bg/accent-subtle`; `bg/brand-subtle` se reserva para indicar acción) con grilla de líneas; guía = degradé azul oscuro con la misma grilla. Producto centrado y del mismo tamaño.
- Video: play translúcido, sin filtro sobre la miniatura (se probó y se quitó: la foto es realista, en grises y neutros, con el azul de marca solo como un guiño; las de ejemplo se generaron con IA). Filtro «Videos» del blog con ícono `play` (antes `eye`).
- La banda de abajo de 04 Productos se llama «Artículos relacionados». La ficha no la lleva.
- TODO (equipo): un cuadro de cada video. Las fotos de `demo/assets/blog/fotos/` son de ejemplo y no se publican en el sitio.
- TODO (tokens): desenfoque del play (`space/gap/sm`).

## 2026-12-28 — Movimiento de entrada en Productos y Ficha

Pasada con las skills improve-animations y find-animation-opportunities (criterio de Emil Kowalski) sobre 04 Productos y 06 Ficha. El movimiento que ya existía (press de botones, disclosure, filter/drawer, hover de card/product) estaba bien y no se tocó. Se suma movimiento solo a lo que se abre encima y aparecía de golpe:

- **modal/product-downloads:** Desktop entra desde `scale(0.96)` con fundido (200 ms, `cubic-bezier(0.23, 1, 0.32, 1)`) y sale en 150 ms; Mobile, como bottom sheet, sube desde abajo y sale por el mismo borde (320 · 240 ms, curva de drawer `cubic-bezier(0.32, 0.72, 0, 1)`), igual que filter/drawer. Velo con fundido.
- **code-guide:** igual en la entrada (popover `scale(0.97)` + fundido, hoja inferior en Mobile); cierra al instante porque se cierra al desplazar.
- **Menú de field/dropdown («Ordenar por») y menú Compartir de product/media:** crecen desde su disparador (`transform-origin` arriba; arriba a la derecha en Compartir y en Type=text), `scale(0.97)` + fundido, 150 ms. Cerrar es instantáneo.
- **tooltip:** solo fundido de 125 ms, sin desplazamiento.
- **Visor de product/media:** fundido de 200 ms (sale en 150), sin escala porque ocupa toda la pantalla.
- **«Ver los N…» de product/related-group:** las filas nuevas entran con el mismo fundido del disclosure (`reveal`, ahora exportado desde `src/base/disclosure.js`).
- Todo con `@starting-style` (sin JS salvo «Ver los N…»), solo `opacity` y `transform`; con `prefers-reduced-motion` queda solo el fundido.

Descartado a propósito: animar la grilla al filtrar, ordenar o paginar y el cambio de pestaña de la ficha (se usan muchas veces por visita y son datos que se leen); escalonar la entrada de las cards; fundido de las fotos al cargar; girar los chevrons de los acordeones (cambian de ícono y alcanza).

Valores escritos a mano hasta que haya tokens de movimiento (DESIGN.md §6 y §12).

## 2026-12-28 — Tamaños de texto de la ficha

Revisión de los tamaños de texto de 06 Ficha en todos los anchos (medidos en el navegador a 390, 767, 768, 1024, 1440 y 1920).

- **section/heading:** en Mobile el título ya no pasa a `role/heading-3` (ni `size="lg"` a `role/heading-2`). Los estilos ya son fluidos y el cambio por media query lo hacía saltar de 21 a 27 px en 768. Vale para todo el sitio. Figma sigue dibujando Mobile en heading-3.
- **Pestañas de la ficha:** Size md (`role/body`, 16) en Mobile y lg desde 768. En lg, dos pestañas («Especificaciones» y «Compatibilidad (3)») sumaban 381 px y en 390 entraban 356. Con tres pestañas puede seguir haciendo falta desplazar.
- **Categoría de product/summary:** como text/eyebrow (`role/label-strong`, mayúsculas, `text/brand`) en vez de `role/body`: separa el contexto del nombre.
- **Sin hover en tab:** se probó una línea gris y una pastilla `bg/subtle` como menu/primary; se descartaron.
- Pendientes (diseño): «Especificaciones» se repite como título de los datos destacados y como primera pestaña; la familia y el código se repiten en las migas, el eyebrow y el h1.

## 2026-12-28 · 01 Home: «Nuestras líneas destacadas» oculta

- La sección de categorías (`<chint-bento-categories>`) deja de mostrarse en 01 Home, a pedido del equipo. El componente y el slot `categories-heading` quedan; se vuelve a mostrar con `MOSTRAR_CATEGORIAS = true` en `home-page.js`. Después de Soluciones sigue Sobre CHINT (el rediseño del equipo del 2026-12-28 queda en el código).

## 2026-12-28 · 01 Home: líneas destacadas arriba de Destacados, preguntas frecuentes en gris y más margen lateral (prueba)

- «Nuestras líneas destacadas» vuelve a mostrarse (deja sin efecto la entrada anterior del mismo día) y pasa a ir debajo de la portada, antes de Productos destacados. Se quitó `MOSTRAR_CATEGORIAS`.
- Preguntas frecuentes en banda `color/bg/subtle`, como Descargas.
- Prueba: margen lateral de toda la Home desde 1024 en `space/padding/4xl` (80) en lugar de `layout/gutter` (40), pisando `--chint-layout-gutter` en el host. Sin nodo en Figma. Descartado el mismo día: vuelve a `layout/gutter`.

## 2026-12-28 · 01 Home: Sobre CHINT con el mapa en marco y un dato destacado (prueba)

- Desde una referencia de la persona: el mapa de presencia va a la izquierda (sin marco), con el dato «+140 Países» en una tarjeta `bg/brand` sobre su esquina inferior izquierda (slots `about-badge-value` y `about-badge-label`). A la derecha, antetítulo en píldora con punto de marca (caja normal, `role/body-sm` en `text/secondary`), título, texto y botón. Se quitan los tres datos en fila (slot `about-stats`). Sin nodo en Figma.
- Actualización del mismo día: sin marco en el mapa y, en lugar de la tarjeta «+140 Países», vuelven los tres datos en fila (1984 · +140 · Coresa Group, stat/item Divider `size="lg"`) debajo del botón. Se quitan los slots `about-badge-*`.

## 2026-12-28 · 01 Home: líneas destacadas en formato lista (prueba)

- Desde una referencia de la persona: `<chint-category-showcase>` reemplaza en la Home al bento (`<chint-bento-categories>` sigue en el repo; para volver, ver el comentario en `home-page.js`). Izquierda: section/heading, foto (slot `categories-image`) y card flotante con la línea activa; derecha: lista de 7 líneas (sin números) con nombre, cantidad y flecha. La fila activa cambia con el mouse o el foco. Por debajo de 1024, solo la lista. Sin nodo en Figma; foto provisoria.
- section/heading (todo el sitio): el acento queda arriba, centrado con la primera línea del título, en vez de en el medio del bloque. Con títulos de una línea se ve igual.
- Actualización del mismo día: sin antetítulo «Sobre CHINT», título como section/heading `size="lg"` (con el acento) y sin los tres datos (1984 · +140 · Coresa Group; slot `about-stats` fuera).
- El texto de Sobre CHINT va justificado en bloque, con guiones automáticos (`hyphens: auto`).
- La foto grande de «Nuestras líneas destacadas» cambia con la línea activa: imagen de producto de cada línea sobre `bg/soft` (o una foto propia por línea con `data-chint-line`). Se quita el skyline provisorio.
- Sobre CHINT: texto a la izquierda y mapa a la derecha (más ancho, 1 a 1,5).
- Portada: vuelve el carrusel de imágenes (se descarta la portada con texto).
- Productos destacados (prueba): intro a la izquierda (section/heading `size="lg"`, bajada `featured-body` y las flechas del carrusel, sin botón «Ver todos») y fila de cards a la derecha (imagen sobre `bg/soft`, chips, nombre, descripción en 2 líneas y «Ver producto →»), 3 por vista con scroll-snap y avance automático cada 4 s (se pausa con el mouse encima o el foco adentro; da la vuelta al llegar al final). Bajada provisoria (TODO equipo).
- Portada (prueba): el carrusel ocupa todo el ancho de la pantalla con un margen chico (`space/padding/md`) a los costados y arriba, y esquinas `radius/xl` (`radius/lg` en Mobile). Las flechas quedan a `space/padding/lg` del borde de la imagen.
- Portada a 1440:600 desde 1024 (primero 1440:680, se bajó el mismo día) (más alta; la imagen se recorta a los costados; proporción sin token). Se probó el menú dentro de la portada y se descartó el mismo día: queda el navbar de siempre.
- «Nuestras líneas destacadas» vuelve al bento (`<chint-bento-categories>`, con Riel DIN destacada); se descarta el formato lista y se borra `<chint-category-showcase>`. Sigue debajo de la portada.
- Productos destacados vuelve a ir debajo de la portada (antes que las líneas), en un recuadro `bg/soft` del mismo ancho que la portada: margen `space/padding/md` a los costados y arriba, `radius/xl` (`radius/lg` en Mobile).
- Productos destacados: se ven 3 cards y un pedazo de la cuarta (3,4 por vista), difuminada hacia la derecha con una máscara; al final del recorrido no hay difuminado.
- Sobre CHINT («CHINT en Argentina…»): mismo recuadro `bg/soft` que Productos destacados (ancho de la portada, `radius/xl`).
- Orden: portada → Destacados → líneas → Soluciones → Sobre CHINT → Descargas → Blog → Preguntas frecuentes → Newsletter.

## 2026-12-29 · Descargas: filtros por nivel y descarga en ZIP

- Con resultados o sin ellos, el encabezado queda en migas y buscador (sin foto); las migas arrancan en «Descargas».
- Filtros: tipo de documento en lista; Familia y Subfamilia en desplegables siempre visibles y Tipo de producto cuando existe (los tres niveles de 04 Productos).
- Sin «Ordenar por».
- «Descargar todas las fichas» (ZIP armado en el navegador, sin librerías): requiere tipo de documento y familia o búsqueda.
- Tipos de documento: Fichas técnicas, Manuales de instalación, Certificados, Planos CAD, Catálogos y Folletos. Solo las fichas tienen archivos; el resto muestra «Aún no vienen estos documentos de la base». **Pendiente (equipo):** texto para visitantes y datos de los demás tipos.
- Se probó marcar el valor de los desplegables en azul y se descartó.

## 2026-12-29 · 01 Home: «Explorá por familia» oculta (prueba)

- La sección de categorías (`<chint-bento-categories>`) deja de mostrarse en la Home, a pedido de la persona. El componente y el slot `categories-heading` quedan; se vuelve a mostrar con `MOSTRAR_CATEGORIAS = true` en `home-page.js`. Orden: portada → Destacados → Soluciones → Sobre CHINT → Descargas → Preguntas frecuentes → Blog → Newsletter.

## 2026-12-29 · Navbar sobre la portada de la Home (prueba)

- Pedido del equipo, con referencia y sin Figma: en la Home, desde 1024, el navbar flota sobre la portada como una cápsula translúcida (radius/xl, desenfoque) a space/padding/sm-md del borde de la imagen. Logo lg blanco (On dark; azul al desplazar), sin recuadro, ítems al centro con Contacto entre ellos (no como botón aparte) y la lupa a la derecha. La lupa es un círculo sin fondo con aro claro e ícono blanco (abierto, círculo blanco); Productos va como el resto y es pastilla blanca solo con el mega menú abierto. Al desplazar, la cápsula pasa a blanca (color/bg/page, borde border/subtle, elevation/overlay) con el logo azul, los ítems oscuros y la lupa como círculo sin fondo con aro border/default e ícono icon/default (como sobre la portada). Mantiene el tamaño, el lugar y el logo lg: solo cambian los colores. Mega menú y buscador se abren como tarjetas debajo de la cápsula. Con el mega menú abierto, la lupa se atenúa (opacity/placeholder) para no competir con Productos abierto. Si se abre el mega menú o el buscador con la cápsula blanca, queda igual que sobre la portada: cápsula translúcida, logo y textos blancos. El velo pasa debajo del fondo de la cápsula, que desenfoca la página oscurecida. El velo cubre también el fondo de la cápsula, y en la cápsula blanca los ítems son pastillas y Productos abierto va en color/bg/subtle con texto color/text/brand, en vez del celeste fuerte.
- Se activa con el atributo `overlay` de `<chint-navbar>` (en `demo/home.html`). Por debajo de 1024 queda la barra de siempre.
- Para esto se sumó `tone="on-dark"` a menu/primary (Desktop) y a button/icon (Tertiary). TODO (diseño): reflejar en Figma; radio del desenfoque sin token.

## 2026-12-29 · 01 Home: portada a pantalla completa (prueba)

- La portada ocupa todo el ancho y todo el alto de la pantalla, sin margen ni radio (reemplaza la prueba del 2026-12-28 con margen space/padding/md y radius/xl). Alto: 90 % de la pantalla (90dvh; primero 100dvh). Desde 1024 el navbar flota encima; por debajo, se le resta layout/navbar-height.
- La imagen se recorta con `object-fit: cover`. **Pendiente (diseño):** las portadas actuales son banners apaisados con texto a la derecha y se cortan; las definitivas tienen que tener lo importante al centro, con una versión vertical para Mobile.

## 2026-12-29 · Mega menú: subfamilias en lista (prueba)

- Pedido del equipo, con referencia y sin Figma: la columna de familias no cambia; a la derecha, las subfamilias dejan de ser card/family y pasan a una lista en dos columnas. Cada fila: miniatura de 56 (size/thumbnail + space/gap/xs, sin token) sobre color/bg/page con la foto en multiply (placeholder/image si no hay), nombre `role/body-strong`, cantidad `role/body-sm` en text/secondary y flecha `icon/sm`; línea inferior border/default. Hover: nombre text/brand y flecha icon/brand que se corre un poco. Toda la fila es un link.
- La fila está armada dentro de `<chint-navbar>`, sin componente propio. Si se confirma, pasarla a un componente con su story. El drawer de Mobile y Tablet sigue con card/family. TODO (diseño): reflejar en Figma (02 Mega menu).

## 2026-12-29 · Panel de búsqueda con el lenguaje del mega menú (prueba)

- Las sugerencias del buscador del navbar pasan a filas de lista como las subfamilias del mega menú: línea inferior border/default, sin fondo en hover (el nombre pasa a text/brand y la flecha se corre), miniatura de 56 sobre color/bg/subtle radius/sm, nombre `role/body-strong`. Una debajo de la otra, en una sola columna. Nuevo atributo `divider` de search/suggestion.
- Aire del panel: space/padding/xl arriba y abajo (antes xl-2xl abajo), así la barra sola queda centrada; con resultados, abajo space/padding/sm, porque «Ver todos los resultados» ya trae su padding; el enlace se alinea con el borde de la lista. TODO (diseño): reflejar en Figma (flujo 406:1261).

## 2026-12-29 · 04 Productos, 05 Descargas y 07 Nosotros con el navbar en cápsula (prueba)

- 05 Descargas: en el estado inicial la foto del encabezado sube hasta arriba de la pantalla y la cápsula va transparente sobre ella, como en la Home; con resultados o sin ellos (sin foto), la cápsula es blanca (`<chint-downloads-page>` cambia el atributo `overlay` del navbar).
- 07 Nosotros usa el navbar con `overlay` (transparente) sobre su portada, como la Home (ver «07 Nosotros rehecho»).
- Las páginas de productos y de descargas usan el mismo menú flotante que la Home, con `overlay="light"`: como no tiene portada, la cápsula arranca blanca (logo azul, textos oscuros, lupa celeste) y el host reserva el alto de la barra. Al abrir el mega menú o el buscador pasa al aspecto translúcido, como en la Home. Solo desde 1024; por debajo, la barra de siempre.

## 2026-12-29 · 07 Nosotros rehecho con el lenguaje de la Home y Descargas (prueba)

- Pedido del equipo: rehacer la página por completo, con el mismo lenguaje que 01 Home y 05 Descargas, y con una portada del mismo tamaño que la de Descargas. Sin nodo en Figma (antes, rediseño «About» `855:88`).
- Orden: portada → tarjeta de datos → Sobre CHINT → Nuestras líneas → Coresa Group → blog → Accesos rápidos.
- **Portada:** la de 05 Descargas (foto a sangre con velo `bg/brand` a `opacity/scrim`, onda de marca, padding `space/padding/5xl` y, desde 1024, el alto del navbar arriba porque la cápsula flota encima). El h1 ahora se ve (`role/heading-1` en `text/inverse`), con bajada `role/body` y dos botones lg `tone="on-dark"`. Mide lo mismo que la de Descargas en Desktop (468 px a 1440); en Mobile queda más alta porque la bajada es más larga y los botones van apilados. Foto: el depósito de Coresa Group (provisoria).
- **Datos:** una tarjeta blanca (`radius/xl`, `elevation/overlay`) que se monta `space/section/2xs` sobre la onda, con cuatro stat/item Divider lg (1984, +140 países, 2010, +5.000 productos: datos que ya estaban en los textos de la página).
- **Sobre CHINT:** recuadro `bg/soft` como «Sobre CHINT» de la Home, con texto, badge/certification (IRAM, UL, TÜV, DEKRA) y el mapa de presencia (`<chint-world-map>`).
- **Nuestras líneas:** reemplaza la grilla de card/family por la lista del mega menú (miniatura `size/thumbnail-lg` con el collage de la categoría, nombre, cantidad de productos y flecha, con línea divisoria), en 3 · 2 · 1 columnas.
- **Coresa Group:** imagen y texto en dos columnas, con eyebrow «Representante exclusivo»; los tres datos (stat/item Divider lg) debajo, a todo el ancho, separados por una línea. «Conocer Coresa Group» lleva a https://coresagroup.com/.
- **Accesos rápidos:** en un recuadro `bg/soft` con card/family md (título, bajada y flecha) en lugar de card/download.
- text/eyebrow suma la variable `--chint-text-eyebrow-color` para usarlo sobre fondos oscuros.
- **Pendiente (diseño):** dibujarla en Figma; foto de la portada definitiva; proporción de la imagen de Coresa (16:10) sin token.

## 2026-12-29 · Cápsula del navbar con el ancho máximo de la página (prueba)

- La cápsula (`overlay`) no pasa de `layout/max-width` y queda centrada: a los costados toma el mayor entre `layout/gutter` y el margen que deja el ancho máximo, así queda alineada con el contenido también en pantallas de más de 1440 (por ejemplo, 1920). El mega menú y el panel de búsqueda siguen su ancho.

## 2026-12-29 · Filtros y filas de Descargas

- Los filtros (Tipo de documento, Familia, Subfamilia, Tipo de producto) son desplegables con la caja de field/dropdown: elegido se ve con línea azul de 1 px, texto azul y ×, sin relleno. Sin elegir, texto bold en gris (#6e6e6e).
- Mobile y Tablet: los filtros van en una fila que se desliza y abren desde abajo, todos con el mismo alto. Cada elección se aplica al tocarla.
- El buscador del menú va en Familia, Subfamilia y Tipo de producto; Tipo de documento no (son pocas opciones).
- El título de la lista dice qué se va a descargar; el botón es «Descargar todo». Nunca «Todos los productos».
- Filas separadas solo por una línea; la vista Lista de Productos usa la misma miniatura y estilos de texto.

## 2026-12-29 · 04 Productos con banner, filtros como Descargas y grilla con líneas

- Pedido del equipo, con referencia y sin Figma. Aprobado el 2026-12-30, sin la prueba de 01 Home: en `main` el navbar es la barra de siempre y el banner empieza debajo. Con el navbar en cápsula (rama `explore/productos-banner`) el banner sube hasta arriba y suma `layout/navbar-height` de padding.
- Banner en `color/bg/brand` con foto a la derecha (slot `hero-image`), la onda de Descargas, migas, h1 `role/display-sm`, bajada opcional (slot `lead`) y el buscador adentro (search/bar md, antes en la barra de resultados). La cantidad pasa de debajo del título a la barra.
- Columna de filtros con el aspecto de Descargas: sin cajas. Una línea `color/border/default` entre todas las secciones. Familia y Subfamilia van abiertas con 6 opciones y «Ver más (n)», que despliega la lista entera (con 8 o menos se ven todas).
- Grilla: cards sin caja, sombra ni gap, separadas por líneas, y foto sobre blanco. Se pisa desde la página: card/product no cambia (chips, nombre con copiar, descripción y botones).
- Buscador a todo el ancho del contenido. Se va con el banner al desplazar: se probó fijo debajo del navbar y se descartó el mismo día.
- Filtros con + y − en lugar de la flecha (`icon="plus"` de filter/group) y cerrados, salvo Familia o Subfamilia y los que tengan algo elegido (antes todos abiertos, 2026-12-09). En una subfamilia, sin esa sección, queda abierto el primero.
- Ícono delante de cada título de filtro, en la columna y en las filas del panel de Tablet y Mobile (`title-icon` de filter/group y filter/menu-row; lista en `FILTER_ICONS` de `products-page.js`).
- Estilo `glass` (`title-icon-type="glass"`, `src/base/icons-glass-sm.js`, 32 = `icon/2xl`), con la misma receta que los íconos de Descargas: azul de marca detrás, vidrio lavanda delante y detalle en blanco. Se dibujaron aparte, más simples y con trazo más grueso, porque los de Descargas están pensados para 52 o más. Para comparar queda `line` (Lucide, 20; `filter-icons="line"` en products-page, `?iconos=line` en la demo). Se probaron y descartaron el mismo día el detalle en azul oscuro con filo y una placa de vidrio igual para todos con el ícono de línea: se alejaban de Descargas.
- «Ordenar por  Recomendados ⌄» sin caja (`sort-type="text"` de results/toolbar, `text-label` de field/dropdown), con la vista a 48 y el mismo aire entre la flecha y los íconos que entre los dos íconos. Descargas no cambia.
- Pendiente (equipo): foto y bajada de cada familia (hoy una sola foto provisoria, `demo/assets/productos/hero.jpg`, y la bajada de Riel DIN).

## 2026-12-30 · Portadas de Blog y Descargas, e íconos simples en los documentos

- **Portada de Blog y de cada sección de Descargas:** el banner de 04 Productos (foto a la derecha, onda, h1 `role/display-sm`, bajada y buscador). En Descargas la llevan los seis tipos de documento, cada familia y «Todos los documentos». Una búsqueda sin tipo sigue sin portada (decisión 2026-12-29): quien escribe un código quiere ver el resultado enseguida.
- El h1 de Descargas toma el nombre de la portada. El título de la lista deja de repetirlo y dice el nivel que sigue.
- Se probó el ícono glass grande a la derecha de la portada de Descargas y se descartó.
- **Íconos de tipo de documento:** los seis se redibujaron con la receta simple de los filtros de 04 Productos (`src/base/icons-glass-sm.js`; `simple` en `<chint-icon-glass>`). Van en «Explorá por tipo de documento», el modal de descargas y la ficha.
- **Filtros del Blog:** + y −, ícono glass en cada título y opciones sin ícono, como 04 Productos. El buscador pasa de la columna a la portada.
- Pendiente (equipo): foto propia de la portada del Blog; bajadas de las portadas de Descargas.

## 2026-12-30 · Figma solo para los tokens

- En Figma no se publica nada más: ni la copia de DESIGN.md, AGENTS.md y CLAUDE.md, ni fichas, ni componentes, ni páginas. Solo se usa para los tokens (variables y estilos).

## 2026-12-30 · Navbar en cápsula, Home y Nosotros pasan a main

- Pedido de Laura: las pruebas de `explore/productos-banner` (navbar en cápsula, 01 Home y 07 Nosotros rehecho) suben a `main` junto con las portadas de Blog y Descargas. Reemplaza lo dicho en «04 Productos con banner»: en `main` el navbar ya no es solo la barra de siempre.
- La cápsula se prende con `overlay` en `<chint-navbar>`. Pendiente: `src/pages/navbar.html` (el bloque de Webflow) todavía no lo lleva.

## 2026-12-30 · CHINTinno reemplaza a Futura BT

- Pedido de Laura: todo el sitio usa **CHINTinno**, la tipografía de CHINT: Regular (400) en los textos y Bold (700) en títulos y destacados. Antes se probó solo en los títulos, con Futura en el resto.
- Se cambia en `tokens/overrides.json` (`font/family/sans`) hasta que la variable se corrija en Figma. Tamaños, interlineados y pesos no cambian.
- 04 Productos en Mobile: «Ordenar por» se oculta y queda «Recomendados ⌄», porque la fila ya no entraba en 390.
- Pendiente (equipo): confirmar con CHINT la licencia de uso web, achicar los archivos (unos 2 MB por peso), subirlos a Webflow y cambiar `font/family/sans` y los estilos `role/*` en Figma.

## 2026-12-30 · Escala de textos un escalón más chica

- Con CHINTinno todo se veía grande: al mismo tamaño, sus minúsculas son 14 % más altas y las líneas 11 % más anchas que en Futura BT. Laura comparó la escala actual y la propuesta en las 8 demos y eligió la propuesta.
- Desktop: display-sm 48 → 40, heading-1 40 → 36, heading-2 32 → 28, heading-3 24 → 20, body-xl 20 → 18, body-lg 18 → 16, body 16 → 15, body-sm y label-lg 14 → 13. Label sigue en 12 (mínimo). Tabla completa en DESIGN.md §6.
- Espaciados y alto de botones y campos no cambian (los textos conservan su interlineado).
- Los campos para escribir quedan en 16 en Mobile: con menos, iOS hace zoom al tocarlos. Incluye el email del newsletter, que estaba en 14.
- card/blog-article: los códigos del título («NXR-25») ya no se parten en el guion.
- Cargada en las variables de Figma (nueve primitivos nuevos y 2 · Semantic · Type) y exportada al repo. La tipografía sigue como override: CHINTinno no está instalada en Figma.

## 2026-12-30 · Panel de filtros igual en Productos y Blog (Tablet y Mobile)

- Pedido de Laura: los paneles de filtros de 04 Productos y 08 Blog no eran iguales. Se probaron con caja gris, sin caja y con líneas en todas las filas; quedó sin caja y con línea `color/border/subtle` solo entre titulares (filas de la Lista en Productos, grupos en el Blog), nunca entre opciones.
- **Se elige una** → filter/option None, con fondo `color/bg/brand-subtle` (Familia y Subfamilia dejan el radio). **Se eligen varias** → Checkbox.
- **Hasta 2 grupos cortos** → una pantalla (Blog). **3 o más, o listas largas** → Lista y Detalle (Productos).
- 08 Blog en Mobile: el buscador pasa a Layout=Compact y el botón Filtros a md (48), como 04 Productos. Antes usaba el buscador de Desktop y el botón lg (56).

## 2026-12-30 · Portadas y títulos de sección iguales en Mobile

- Pedido de Laura: en Mobile, el título y la bajada de las portadas van a la izquierda en todas las páginas (05 Descargas y 07 Nosotros estaban centradas). Desktop y Tablet no cambian.
- 07 Nosotros: los títulos de sección pasan de 28 a 22 en Mobile (`role/heading-2`), como el resto. 01 Home sigue en 28 donde usa section/heading lg.

## 2026-12-30 · Migas en todas las páginas

- Pedido de Laura: todas las páginas llevan migas y el primer nivel es siempre «Inicio», menos 01 Home. Se suman en 05 Descargas (portada), 07 Nosotros, 08 Blog (reemplaza «sin migas», 2026-12-16) y 09 Contacto; las internas de Descargas dejan de arrancar en «Descargas».
- En las portadas las arma el componente (`src/components/breadcrumbs/hero-crumbs.js`), en `color/text/inverse`, como 04 Productos. El HTML de Webflow no cambia.

## 2026-12-30 · Auditoría de UX: Descargas, Productos, mega menú y Blog (prueba)

- Pedido de Laura: probar los cambios de la auditoría en una rama aparte. **Aprobado** por Laura el 2026-12-30: pasa a `main`.
- **ZIP con avance:** `<chint-download-progress>` muestra qué se baja y cuánto falta, con Cancelar, Reanudar y Reintentar. No es un modal: se puede seguir buscando mientras baja.
- **05 Descargas:** el buscador busca en todas las familias y la familia queda como filtro del resultado. «Descargar ficha» baja el PDF en vez de abrir otra pestaña.
- **05 Descargas, buscador:** pedido de Laura: sin resultados en vivo. Al escribir muestra sugerencias como el navbar; la lista cambia con Enter o «Ver todos los resultados». Una sugerencia abre las descargas del producto.
- **04 Productos y 08 Blog, buscador:** pedido de Laura: igual que Descargas (reemplaza la búsqueda en vivo del 2026-12-09). En Productos una sugerencia lleva a la ficha; en el Blog se sugieren publicaciones.
- **05 Descargas, filtros:** pedido de Laura: sin × ni check. Queda solo la flecha y «Todas…» quita el filtro. `clearable` pasa a llamarse `filter`.
- **Botón Atrás:** en Descargas, Productos y Blog deshace el último filtro, página o búsqueda.
- **Sin resultados:** siempre con una salida (sugerencia, familias, borrar o asesor).
- **Mega menú:** se recorre con teclado y, en pantallas táctiles, el primer toque muestra la familia.
- **Desplegables en Mobile y Tablet:** se abren en un `<dialog>` con foco atrapado.
- **Textos:** «Consultar con un asesor» y «Explorá por familia» en todo el sitio; comillas « ».
- El tag de tipo del blog pasa de `color/text/muted` a `color/text/tertiary` (contraste AA).

## 2026-12-30 · Descargas: los mismos filtros que Productos y Blog

- **Aprobado** por Laura el 2026-12-30. Pedido: los filtros de Descargas eran distintos a los del resto del sitio. Dejan de ser desplegables (2026-12-29) y pasan al patrón común: grupos con ícono glass, + y −, y opciones a la vista con su cantidad.
- Mobile y Tablet: botón Filtros con contador, chips de lo elegido y panel de dos pantallas. Nada se aplica hasta «Ver N resultados».
- Subfamilia, sin familia elegida, arranca cerrada y con buscador, porque lista las de todo el catálogo.
- El panel (Lista y Detalle) pasa a `src/components/filter-drawer/sheet.js` y `sheet.css`, compartido con 04 Productos.
- En field/dropdown quedan sin uso en las páginas `filter`, `type="chip"` y `sheet`. **Pendiente (equipo):** quitarlos si esto se aprueba.

## 2026-12-30 · Barra de resultados igual en Mobile: Filtros, orden, vista y chips

- **Aprobado** por Laura el 2026-12-30. Pedido: en Mobile el botón dice siempre «Filtros», con el contador al lado; los chips van debajo, con el nombre del filtro.
- 04 Productos, 05 Descargas y 08 Blog usan `<chint-results-toolbar>` por debajo de 1024. Descargas suma «Ordenar por».
- Grilla y lista en las tres, también en Mobile. La elección se recuerda para todo el sitio (`chint:vista`, `src/base/view-preference.js`; reemplaza a `chint:vista-productos`). Sin elección, Descargas abre en lista y las otras dos en grilla.
- **«Subfamilia» repetida:** el filtro `sub_familia` de la base se llamaba igual que el nivel de navegación y salía dos veces en el panel. Ahora se llama «Variante». **Pendiente (equipo):** confirmar el nombre.
- El Blog no lleva «Ordenar por»: no se pidió.
- **«Explorá por tipo de documento» en Mobile:** pedido de Laura: los seis tipos en una columna, todos a la vista. Dejan de deslizarse de costado.
- **card/family, hover:** el borde degradé se veía desparejo con escala 125/150 %. Pasa a un borde real en `color/border/brand`, como las cards del Blog. Vale para todas las card/family (mega menú, Nosotros, Blog y Descargas).

## 2026-12-30 · Contacto: rediseño con la estética de las otras páginas

- **Aprobado** por Laura el 2026-12-30. Reemplaza el diseño de la dirección D. Los campos, las etiquetas, las opciones y el orden no cambian: es una condición del pedido.
- Portada con navbar en cápsula y onda; tipos de consulta como tab/choice `glass` en una tarjeta montada sobre la portada; formulario en una tarjeta a todo el ancho, con el texto del tipo a la izquierda.
- **Una sola foto en la página, la de la portada.** Se probó una foto por tipo al lado del formulario y se descartó: competía con la portada.
- El texto de la izquierda **no queda fijo** al desplazar.
- Funcionamiento: mensajes de error por campo, Enter envía, teléfono con puntos e internos, archivo validado al elegirlo, confirmación en lugar del formulario y teléfono si falla el envío.
- Componentes: button suma `loading`; field/dropdown informa el error en el control; íconos glass `briefcase` y `users` (provisorios).
- **Pendiente (equipo):** webhook, foto propia de la portada, `overlay` en el navbar de Webflow (`src/pages/navbar.html`).

## 2026-12-30 · Buscador en la barra de resultados y portada según los filtros

- **Motivo:** el banner con buscador ocupaba mucho alto en 04 Productos, 05 Descargas y 08 Blog. En 1440 px pasa de 384 a 256 (Productos), de 448 a 320 (Blog) y de 420 a 292 (Descargas con resultados).
- **Orden de la barra** (results/toolbar `count-below`): buscador a todo el ancho, chips, y cantidad con el orden y la vista. Se probaron la cantidad en la fila del buscador y arriba de él; se eligió debajo porque el número va después de lo que lo cambia y junto a lo que cuenta.
- **Portada:** en 08 Blog y 05 Descargas el título, la bajada y las migas nombran lo elegido («Videos sobre Comando motor», «Fichas técnicas de Comando motor»). Además, chips con × y «Borrar filtros», también en Desktop. Descargas deja de tener título sobre la lista.
- **Descargas:** una búsqueda con resultados también lleva portada (antes iba sin foto). El estado inicial conserva el buscador en el encabezado y «sin resultados» sigue sin portada.
- Pendiente (equipo): revisar las bajadas del blog por tipo y por familia.

## 2026-12-30 · Accesorios y compatibilidad: primero la diferencia, después el código

- El título de cada bloque era la subfamilia de la base, que se repite entre grupos («Termomagnéticas 63A») y no informa. Ahora el bloque es el producto (nombre leído de la descripción, `src/data/accesorios.js`) y el título solo aparece si el grupo de la columna `Compatible_N` tiene más de uno.
- Cada variante muestra primero en qué se diferencia (contactos, tensión, corriente, potencia, polos, retardo, color, lado: los que separan las filas) y después el SKU. Si no hay un dato corto, va la descripción.
- PROVISORIO: la diferencia debería venir de columnas de atributo (attr 1, 2 y 3) que la base todavía no tiene.
- Compatibilidad: una fila por línea y polos («NXM · 3 polos»), con el rango de corrientes y la cantidad de variantes (antes: la subfamilia, «Tripolar», o la descripción entera).
- Accesorios sin cajas ni acordeón (pedido del equipo, referencia visual): lista plana con la imagen a la izquierda, el título y las filas entre líneas, también con una sola. Las cajas quedan para las tablas de especificaciones. Sin agrupador no hay tope de 3 ni «Ver los N…» en esta pestaña.
- Compatibilidad pasa al mismo formato que Accesorios (pedido del equipo): un bloque por familia y línea, una fila por cantidad de polos con el rango y la cantidad de variantes.
