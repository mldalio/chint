# Componentes

Índice de los componentes construidos, con la descripción que tienen en Figma (página 00 Componentes, `414:899`). Si la descripción de acá no coincide con Figma, manda Figma. El inventario completo de sets está en el Anexo A de DESIGN.md. Cada componente construido tiene su ficha `doc/<nombre>` en la página 00 Documentación (`1344:3494`), armada con el componente interno `_doc/table-row` (`1346:3501`).

| Componente | Figma | Ficha (00 Documentación) | Código | Estado |
| --- | --- | --- | --- | --- |
| button | [`414:908`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=414-908) | [`doc/button · 1347:3493`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1347-3493) | [`<chint-button>`](../src/components/button/README.md) | Construido · 2026-11-30 |
| button/icon | [`841:333`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=841-333) | [`doc/button-icon · 1352:3588`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1352-3588) | [`<chint-button-icon>`](../src/components/button-icon/README.md) | Construido · 2026-11-30 |

## button

> Botón de acción. Right icon intercambiable: flecha (ir/ver) o descarga. El ícono de filtros (Show filter icon, a la izquierda) se usa solo en botones que abren filtros. Type=Tertiary es el botón tipo link (sin fondo ni borde), para acciones secundarias como "Ver todo"; disponible en tamaños md y lg.

- Props: Type (Primary · Secondary · Tertiary), Tone (Default · On dark), Size (sm · md · lg), State (Default · Hover · Pressed · Focus · Disabled), Label, Show text, Show left icon, Left icon, Show right icon, Right icon. 80 variantes.
- Íconos del set: Right icon `icon/arrow-right` (Lucide `arrow-right`; también `download`), Left icon `icon/filters` (Lucide `funnel`).

## button/icon

> Botón de ícono genérico (lupa, hamburguesa, cerrar, etc.). Cambiá el ícono haciendo swap de la capa “Icon” por cualquier icon/* del mismo tamaño. State: Default, Hover, Focus y Open (el panel o menú que controla está desplegado).

- Props: Size (sm · md · lg), Type (Primary · Secondary · Tertiary), State (Default · Hover · Focus · Pressed · Disabled). 45 variantes. Ícono por defecto: `icon/search`.
