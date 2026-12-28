@AGENTS.md
@DESIGN.md

# Notas para Claude Code

Las reglas del proyecto están en AGENTS.md y el sistema de diseño en DESIGN.md (importados arriba). Este archivo solo suma lo específico de Claude.

## Figma por MCP

- Archivo: [Wireframes - CHINT](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT) · file key `nXF3np2alZS19qd64wv1LX`.
- Nodo compartido al iniciar el proyecto: `1323-51236`, un texto suelto en la página 03 Buscador y resultados (`154:258`). No es una página ni un set.
- Los node ids de cada página están en AGENTS.md (Fuente de verdad) y los de cada componente en el Anexo A de DESIGN.md.
- **Tokens desde Figma; componentes desde el código** (decisión 2026-12-21). Los tokens se cambian solo en Figma y se exportan por MCP. Los componentes se construyen y ajustan directo en `src/components/` con su story en Storybook; si el componente tiene set en Figma, leerlo con el MCP (`get_design_context`, `get_variable_defs`) y su descripción (`docs/components.md`) sirve de punto de partida, pero si el código y Figma no coinciden, manda el código. Si el pedido no deja claro qué se construye (variantes, estados, datos), preguntar.
- Los nodos grandes (páginas enteras) superan el límite de respuesta del MCP: pedir primero `get_metadata` y bajar al set o frame concreto.
- Para exportar tokens, leer las colecciones completas con `use_figma` en solo lectura (AGENTS.md · Tokens); `get_variable_defs` solo trae las variables usadas en un nodo.
- El código que devuelve el MCP es una referencia: se adapta a Web Components con Shadow DOM y a los tokens `--chint-*`. Nunca copiar valores en px o hex del código generado.
- Las pantallas y los componentes de Figma son historial y pueden estar desactualizados: no se construye desde ellos salvo que la tarea lo pida. Solo los tokens son fuente de verdad en Figma.
- No modificar el archivo de Figma desde una tarea de código salvo que la tarea lo pida.

## Antes de terminar una tarea

- Correr `npm run build` y `npm run test:run` (pruebas de las stories con Vitest y Playwright), y abrir Storybook (`npm run storybook`) sin errores en consola. `demo/index.html` ya no se actualiza.
- Revisar el componente en su story en Desktop y Mobile (y contra su nodo de Figma, si lo tiene).
- Si algo quedó con `TODO` (token, estilo o dato faltante), listarlo en el mensaje final.
- Al terminar un componente, si `npm run build` y `npm run test:run` pasan y Storybook no tiene errores en consola: commit local en su rama `feat/chint-<nombre>` y merge local a `main`, sin preguntar.
- **No subir a GitHub componente por componente.** Se sube (`git push`) cuando está terminado el set completo en curso (por ejemplo, todos los átomos). Hasta entonces todo queda en commits locales.
- Nunca crees ni subas tags sin que te lo pida.
- **Cambios entre componentes:** si al construir un componente hace falta cambiar otro ya construido o la base (`src/base/`, tokens, stories), se implementa en la misma tarea y se avisa en el resumen. Si un token cambió en Figma, se reexporta.
- Si cambian AGENTS.md, DESIGN.md o CLAUDE.md, actualizar también su copia en la página **00 Plan del proyecto** de Figma (`1344:3493`). Las fichas `doc/<nombre>` de la página **00 Documentación** (`1344:3494`) dejan de actualizarse: la documentación de cada componente vive en su README y su story (decisión 2026-12-21).
