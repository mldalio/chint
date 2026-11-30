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
