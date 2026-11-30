# Componentes

Índice de los componentes construidos, con la descripción que tienen en Figma (página 00 Componentes, `414:899`). Si la descripción de acá no coincide con Figma, manda Figma. El inventario completo de sets está en el Anexo A de DESIGN.md. Cada componente construido tiene su ficha `doc/<nombre>` en la página 00 Documentación (`1344:3494`), armada con el componente interno `_doc/table-row` (`1346:3501`).

| Componente | Figma | Ficha (00 Documentación) | Código | Estado |
| --- | --- | --- | --- | --- |
| button | [`414:908`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=414-908) | [`doc/button · 1347:3493`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1347-3493) | [`<chint-button>`](../src/components/button/README.md) | Construido · 2026-11-30 |
| button/icon | [`841:333`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=841-333) | [`doc/button-icon · 1352:3588`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1352-3588) | [`<chint-button-icon>`](../src/components/button-icon/README.md) | Construido · 2026-11-30 |
| tag/feature | [`414:913`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=414-913) | [`doc/tag-feature · 1358:3676`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1358-3676) | [`<chint-tag-feature>`](../src/components/tag-feature/README.md) | Construido · 2026-11-30 |
| text/eyebrow | [`860:296`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=860-296) | [`doc/text-eyebrow · 1358:3719`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1358-3719) | [`<chint-text-eyebrow>`](../src/components/text-eyebrow/README.md) | Construido · 2026-11-30 |
| badge/certification | [`860:313`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=860-313) | [`doc/badge-certification · 1358:3758`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1358-3758) | [`<chint-badge-certification>`](../src/components/badge-certification/README.md) | Construido · 2026-11-30 |
| control/checkbox | [`1174:3360`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1174-3360) | [`doc/control-checkbox · 1358:3808`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1358-3808) | [`<chint-control-checkbox>`](../src/components/control-checkbox/README.md) | Construido · 2026-11-30 |
| control/radio | [`1174:3365`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1174-3365) | [`doc/control-radio · 1358:3863`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1358-3863) | [`<chint-control-radio>`](../src/components/control-radio/README.md) | Construido · 2026-11-30 |
| chip/filter | [`453:117`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=453-117) | [`doc/chip-filter · 1358:3912`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1358-3912) | [`<chint-chip-filter>`](../src/components/chip-filter/README.md) | Construido · 2026-11-30 |

## button

> Botón de acción. Right icon intercambiable: flecha (ir/ver) o descarga. El ícono de filtros (Show filter icon, a la izquierda) se usa solo en botones que abren filtros. Type=Tertiary es el botón tipo link (sin fondo ni borde), para acciones secundarias como "Ver todo"; disponible en tamaños md y lg.

- Props: Type (Primary · Secondary · Tertiary), Tone (Default · On dark), Size (sm · md · lg), State (Default · Hover · Pressed · Focus · Disabled), Label, Show text, Show left icon, Left icon, Show right icon, Right icon. 80 variantes.
- Íconos del set: Right icon `icon/arrow-right` (Lucide `arrow-right`; también `download`), Left icon `icon/filters` (Lucide `funnel`).

## button/icon

> Botón de ícono genérico (lupa, hamburguesa, cerrar, etc.). Cambiá el ícono haciendo swap de la capa “Icon” por cualquier icon/* del mismo tamaño. State: Default, Hover, Focus y Open (el panel o menú que controla está desplegado).

- Props: Size (sm · md · lg), Type (Primary · Secondary · Tertiary), State (Default · Hover · Focus · Pressed · Disabled). 45 variantes. Ícono por defecto: `icon/search`.

## tag/feature

> Etiqueta solo visual (no interactiva) para características técnicas. Unifica chip/característica y chip/característica interactiva.

## text/eyebrow

> Antetítulo (eyebrow) en mayúsculas sobre un título: NOSOTROS, NOVEDAD, BLOG TÉCNICO. Solo decorativo; en código va como <p> encima del <h1>/<h2>, no como encabezado.

## badge/certification

> Sello de certificación (IEC, CE, ISO 9001, UL…). Reemplazar el Logo por el logo oficial de la certificación. Informativo, no interactivo; en código el logo lleva alt con el nombre de la norma.

## control/checkbox

> Casilla de verificación para selección múltiple (filtros, listas). Usar dentro de filter/option; tildada = opción seleccionada.

## control/radio

> Botón de opción para selección única. Usar dentro de filter/option cuando el grupo admite una sola opción.

## chip/filter

> Chip interactivo para filtrar y seleccionar. Unifica los antiguos chip/interactivo y chip/filtro.
