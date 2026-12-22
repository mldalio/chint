# Storybook

Herramienta de desarrollo para documentar y probar cada componente real en aislamiento. Usa los mismos archivos de `src/components/`: no tiene copias y **no entra en `dist/`**. `demo/index.html` sigue siendo la página de integración.

## Cómo funciona (leer primero)

- Storybook **no tiene copias** de los componentes. Cada story es un archivo corto (`src/components/<nombre>/<nombre>.stories.js`) que importa el componente real de `src/components/` y lo dibuja con distintos atributos.
- Por eso **«pasar un componente a Storybook» = escribir su story**, no mover ni copiar código. El componente no se toca.
- **Qué se actualiza solo:** cualquier cambio en el `.js` o `.css` del componente, o en los tokens (`npm run tokens`), se ve en Storybook al guardar (recarga en vivo), en todas las stories que lo usan. Las páginas de Fundamentos (color, tipografía, espaciado, forma) leen `tokens/tokens.json` y también se actualizan solas.
- **Qué NO se actualiza solo:** la story misma. Si un componente gana una prop, una variante o un estado nuevo, hay que sumarlo a su story (`args`/`argTypes` y la grilla de variantes) y al README. Si no se suma, el componente funciona pero Storybook no lo muestra ni lo documenta.
- **Reiniciar el servidor** (`Ctrl+C` y `npm run storybook`) cuando cambia `.storybook/main.js` o `preview.js`, o cuando se agregan archivos nuevos de stories que el servidor no detecta. Si algo que existe en el repo no aparece en el menú, casi siempre es un servidor viejo.
- Dónde mirar: menú de la izquierda. Fundamentos (tokens) está arriba de todo, después las secciones del Anexo A (2 · Navegación, 3 · Acciones…). Cada componente tiene `Docs` (README + props + todas las stories) y sus stories sueltas.

## Proceso de trabajo (dos personas + IA)

1. `git pull` y `npm install` antes de empezar (y reiniciar Storybook si cambió algo).
2. Rama `feat/chint-<nombre>` (componente nuevo o cambiado) o `docs/…`. Una rama por tarea; nunca dos personas en el mismo componente.
3. Cambiar el componente y, **en la misma rama**, su story y su README. Una tarea de componente no está terminada sin story (ver Definición de terminado en AGENTS.md).
4. Revisar en Storybook (Desktop 1440 y Mobile 390, panel A11y) y correr `npm run build`.
5. Commit, merge local a `main`, `git pull` antes de mergear. Se sube (`git push`) cuando termina el set completo en curso, no componente por componente.
6. Para pasar un componente existente que todavía no tiene story: pedirle a Claude «pasá `<nombre>` a Storybook» (parte del README, `docs/components.md` y la plantilla de abajo). Se puede pedir de a varios por tarea (por sección del Anexo A).
7. Tokens: se cambian solo en Figma y se reexportan (AGENTS.md · Tokens). Las páginas de Fundamentos se actualizan solas.

**¿Se puede automatizar?** Los cambios de código ya se reflejan solos. Lo que no se puede automatizar sin sumar herramientas es escribir las stories: la grilla de variantes y los casos (texto largo, vacío, error) piden criterio. Se puede automatizar la tabla de props (con un manifiesto de custom elements) y, más adelante, publicar Storybook solo en cada push (ver Pendientes). Mientras tanto la regla es: quien cambia un componente, actualiza su story.

## Cómo correrlo

```bash
git pull
npm install
npm run storybook      # http://localhost:6006
```

- **Tipografía:** Futura BT tiene licencia y no está en el repo. Copiá los `.TTF` (Light, Book y Bold) en `fonts/` (está en `.gitignore`). Sin ellos, Storybook muestra una barra roja de aviso y una fuente de respaldo. La única declaración de `@font-face` del repo es `demo/fonts.css`.
- Tokens y roles salen de `src/styles/tokens.css`, igual que en producción. Si cambian los tokens, se regeneran con `npm run tokens`, nunca a mano.
- No sube nada a ningún lado: es solo local hasta que se defina dónde publicarlo (`TODO`, equipo: hosting o enlace para compartirlo).

## Estructura

```
.storybook/main.js        ← framework, addons (docs, a11y) y carpeta fonts/
.storybook/preview.js     ← tokens, fuente, viewports de Figma y orden del menú
.storybook/helpers.js     ← attrs, grid, box, onDark y ayudas de teclado para Shadow DOM
.storybook/tokens/         ← páginas de Fundamentos (color, tipografía, espaciado, forma y efectos): leen tokens/tokens.json y el CSS real, sin copiar valores
src/components/<nombre>/<nombre>.stories.js
```

El menú sigue las secciones del Anexo A de DESIGN.md: `title: '3 · Acciones/button'`.

## Plantilla de una story

Partir de `tag-feature.stories.js` (el caso más simple) o de `button.stories.js` y `field-dropdown.stories.js` (con interacción):

1. `title` con la sección del Anexo A, `tags: ['autodocs']` y el README del componente como descripción (`import readme from './README.md?raw'`).
2. `args` y `argTypes` **idénticos a Figma** (Type, Size, Show …, en kebab-case), con la descripción de cada prop. Los booleanos son atributos de presencia.
3. Una story `Playground` con todos los controles.
4. Una story por eje de variantes de Figma (tipo, tamaño, estado), en grilla (`grid`).
5. Casos de contenido: texto largo, vacío, sin imagen; y de ancho (`box`).
6. Estados de interacción (Hover, Focus, Pressed) no son props: se ven con el mouse o el teclado. Los de datos (`selected`, `open`, `disabled`, `error`) sí tienen story.
7. Interacción con `play` solo donde hay comportamiento (abrir, elegir, teclado). `userEvent.tab()` no atraviesa el Shadow DOM: usar `focusInside` y `press` de `helpers.js`. El orden real de Tab se verifica a mano.

Reglas del proyecto que siguen valiendo: solo tokens `--chint-*` (los `#hex` de `helpers.js` son de andamiaje de la grilla, no de componentes), nada que Figma no tenga, y la descripción del componente se copia de Figma, no se inventa.

## Qué entra y qué no

- Entran los componentes reales y sus variantes definitivas.
- **No entran** las exploraciones de diseño (`demo/exploracion-*.html`) ni variantes sin decidir. Esas viven en una rama `explore/...` local, sin subir; cuando una variante se define, pasa a una rama `feat/` con su story.
- Una story nueva o cambiada se hace en una rama `feat/` o `docs/`, como el resto.

## Pendientes

- Stories de las páginas completas (home, productos, ficha, nosotros, descargas, contacto, blog y artículo): dependen de datos de ejemplo y todavía no se decidió cómo mostrarlas. Los componentes sueltos ya tienen story (72 de 84 carpetas; quedan afuera accent, icon-glass, pattern-circuit y bento-categories, que son piezas internas o una exploración). Las stories se revisaron renderizando cada una, pero los `play` (interacciones) no se corrieron: mirar el panel Interactions al abrir cada story.
- Dónde se publica para que el equipo lo vea sin instalarlo.
- Opcional: `typescript@^6` como devDependency (Storybook lo avisa).
