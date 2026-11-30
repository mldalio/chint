@AGENTS.md
@DESIGN.md

# Notas para Claude Code

Las reglas del proyecto están en AGENTS.md y el sistema de diseño en DESIGN.md (importados arriba). Este archivo solo suma lo específico de Claude.

## Figma por MCP

- Archivo: [Wireframes - CHINT](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT) · file key `nXF3np2alZS19qd64wv1LX`.
- Nodo compartido al iniciar el proyecto: `1323-51236`, un texto suelto en la página 03 Buscador y resultados (`154:258`). No es una página ni un set.
- Los node ids de cada página están en AGENTS.md (Fuente de verdad) y los de cada componente en el Anexo A de DESIGN.md.
- **Todo se construye desde Figma.** Antes de escribir código, leer el nodo con el MCP (`get_design_context` sobre el node id), revisar sus variables (`get_variable_defs`) y leer su descripción (copiada en `docs/components.md`). Si no hay nodo en Figma para lo que se pide, no se construye: se pregunta.
- Los nodos grandes (páginas enteras) superan el límite de respuesta del MCP: pedir primero `get_metadata` y bajar al set o frame concreto.
- Para exportar tokens, leer las colecciones completas con `use_figma` en solo lectura (AGENTS.md · Tokens); `get_variable_defs` solo trae las variables usadas en un nodo.
- El código que devuelve el MCP es una referencia: se adapta a Web Components con Shadow DOM y a los tokens `--chint-*`. Nunca copiar valores en px o hex del código generado.
- No construir desde los wireframes: solo desde Componentes y las pantallas finales.
- No modificar el archivo de Figma desde una tarea de código salvo que la tarea lo pida.

## Antes de terminar una tarea

- Correr `npm run build` y abrir la demo (`npm run dev`) sin errores en consola.
- Revisar el componente en Desktop y Mobile, comparándolo con su nodo de Figma.
- Si algo quedó con `TODO` (token, estilo o dato faltante), listarlo en el mensaje final.
- Al terminar, si `npm run build` pasa y la demo no tiene errores en consola, mostrame el resumen y preguntame si commiteo, mergeo a main y subo. No commitees ni subas sin que te diga que sí. Nunca crees ni subas tags sin que te lo pida.
