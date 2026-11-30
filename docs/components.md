# Componentes

Índice de los componentes construidos, con la descripción que tienen en Figma (página 00 Componentes, `414:899`). Si la descripción de acá no coincide con Figma, manda Figma. El inventario completo de sets está en el Anexo A de DESIGN.md.

| Componente | Figma | Código | Estado |
| --- | --- | --- | --- |
| button | [`414:908`](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=414-908) | [`<chint-button>`](../src/components/button/README.md) | Construido · 2026-11-30 |

## button

> Botón de acción. Right icon intercambiable: flecha (ir/ver) o descarga. El ícono de filtros (Show filter icon, a la izquierda) se usa solo en botones que abren filtros. Type=Tertiary es el botón tipo link (sin fondo ni borde), para acciones secundarias como "Ver todo"; disponible en tamaños md y lg.

- Props: Type (Primary · Secondary · Tertiary), Tone (Default · On dark), Size (sm · md · lg), State (Default · Hover · Pressed · Focus · Disabled), Label, Show text, Show left icon, Left icon, Show right icon, Right icon. 80 variantes.
- Íconos del set: Right icon `icon/arrow-right` (Lucide `arrow-right`; también `download`), Left icon `icon/filters` (Lucide `funnel`).
