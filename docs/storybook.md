# Storybook

Herramienta de desarrollo para documentar y probar cada componente real en aislamiento. Usa los mismos archivos de `src/components/`: no tiene copias y **no entra en `dist/`**. `demo/index.html` sigue siendo la página de integración.

## Cómo funciona (leer primero)

- Storybook **no tiene copias** de los componentes. Cada story es un archivo corto (`src/components/<nombre>/<nombre>.stories.js`) que importa el componente real de `src/components/` y lo dibuja con distintos atributos.
- Por eso **«pasar un componente a Storybook» = escribir su story**, no mover ni copiar código. El componente no se toca.
- **Qué se actualiza solo:** cualquier cambio en el `.js` o `.css` del componente, o en los tokens (`npm run tokens`), se ve en Storybook al guardar (recarga en vivo), en todas las stories que lo usan. Las páginas de Fundamentos (color, tipografía, espaciado, forma) leen `tokens/tokens.json` y también se actualizan solas.
- **Qué NO se actualiza solo:** la story misma. Si un componente gana una prop, una variante o un estado nuevo, hay que sumarlo a su story (`args`/`argTypes` y la grilla de variantes) y al README. Si no se suma, el componente funciona pero Storybook no lo muestra ni lo documenta.
- **Reiniciar el servidor** (`Ctrl+C` y `npm run storybook`) cuando cambia `.storybook/main.js` o `preview.js`, o cuando se agregan archivos nuevos de stories que el servidor no detecta. Si algo que existe en el repo no aparece en el menú, casi siempre es un servidor viejo.
- Dónde mirar: menú de la izquierda. Fundamentos (tokens) está arriba de todo, después las secciones del Anexo A (Navegación, Acciones…). Cada componente tiene `Docs` (README + props + todas las stories) y sus stories sueltas.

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

- **Tipografía:** CHINTinno tiene licencia y no está en el repo. Copiá los `.ttf` (Light, Regular y Bold) en `fonts/` (está en `.gitignore`). Sin ellos, Storybook muestra una barra roja de aviso y una fuente de respaldo. La única declaración de `@font-face` del repo es `demo/fonts.css`.
- Tokens y roles salen de `src/styles/tokens.css`, igual que en producción. Si cambian los tokens, se regeneran con `npm run tokens`, nunca a mano.
- No sube nada a ningún lado: es solo local hasta que se defina dónde publicarlo (`TODO`, equipo: hosting o enlace para compartirlo).

## Pruebas (Vitest + Playwright)

Desde 2026-12-28 las stories también son pruebas automáticas (`@storybook/addon-vitest`, configuración en `vitest.config.js`). Cada story se dibuja en Chromium sin ventana (Playwright) y falla si tira un error, si falla su `play` o si el panel A11y encuentra violaciones.

```bash
npx playwright install chromium   # una sola vez por computadora (descarga ~150 MB)
npm run test:run                  # una pasada por todas las stories
npm test                          # modo observador: vuelve a correr lo que cambia
```

- axe corre en modo `error` con las reglas WCAG 2.2 A y AA, sin best-practice (`.storybook/preview.js`, desde la auditoría del 2026-12-28; antes era `todo` y solo avisaba). Si una story no puede pasar una regla por andamiaje (un caso sin texto a propósito, piezas sueltas sin su contenedor) o por un falso positivo conocido (roles de `ElementInternals`), se apaga **solo esa regla en esa story**, con un comentario que diga por qué: `parameters: { a11y: { config: { rules: [{ id: 'button-name', enabled: false }] } } }`. Nunca `test: 'todo'` para toda una story.
- También se corren desde Storybook, en el panel de pruebas de la barra lateral.
- Correr `npm run test:run` antes de mergear a `main`, junto con `npm run build`.
- `focusInside` (`helpers.js`) enfoca el host cuando el componente es enfocable en el host (filter/option, variant/option, variant/table-row) y si no, el primer elemento enfocable de su Shadow DOM.

## Estructura

```
.storybook/main.js        ← framework, addons (docs, a11y) y carpeta fonts/
.storybook/preview.js     ← tokens, fuente, viewports de Figma y orden del menú
.storybook/helpers.js     ← attrs, grid, box, onDark y ayudas de teclado para Shadow DOM
.storybook/tokens/         ← páginas de Fundamentos (color, tipografía, espaciado, forma y efectos): leen tokens/tokens.json y el CSS real, sin copiar valores
src/components/<nombre>/<nombre>.stories.js
```

El menú sigue las secciones del Anexo A de DESIGN.md: `title: 'Acciones/button'` (sin números: el orden lo define `storySort` en `.storybook/preview.js`).

## Plantilla de una story

Partir de `tag-feature.stories.js` (el caso más simple) o de `button.stories.js` y `field-dropdown.stories.js` (con interacción):

1. `title` con la sección del Anexo A, `tags: ['autodocs']` y el README del componente como descripción (`import readme from './README.md?raw'`).
2. `args` y `argTypes` **iguales a las props del código** (en kebab-case, booleanos como atributos de presencia), cada uno con su descripción. Storybook sigue el código, no Figma: si una prop existe en el componente, está en la story.
3. Los mismos nombres de story en todos los componentes, en este orden. Se usan los que el componente necesita:

| Story | Qué lleva | Cuándo |
| --- | --- | --- |
| `Playground` | Una instancia con todos los controles | Siempre |
| `Variants` | **Todos los ejes de diseño** del componente (type, size, tone, layout, fill…), en una grilla con una celda por opción | Siempre que haya más de una opción de diseño |
| `States` | Lo que depende de datos o de la app: `selected`, `open`, `disabled`, `error`, `loading` | Si el componente tiene estados |
| `Content` | Texto largo, vacío, sin imagen, pocas o muchas opciones | Si el contenido puede romperlo |
| `Constraints` | Ancho de contenedor chico (el ancho del contenedor no es el de la pantalla) | Si el componente se adapta a su ancho |
| `Interaction` | Secuencia con `play` (abrir, elegir, teclado) | Solo con comportamiento |

   - **Cada variante nueva va en `Variants`**, en la misma tarea que la agrega. No se crean stories sueltas por variante (`Fill`, `Layouts`, `Sizes`…): una celda con su rótulo alcanza, y si necesita explicación, va en el comentario de la story (aparece en la página Docs).
   - Después de estas, pueden ir stories propias solo si muestran algo que no cabe en la grilla (el componente dentro de su contexto real, por ejemplo).
4. Estados de interacción (Hover, Focus, Pressed) no son props: se ven con el mouse o el teclado.
5. `play` solo donde hay comportamiento. `userEvent.tab()` no atraviesa el Shadow DOM: usar `focusInside` y `press` de `helpers.js`. El orden real de Tab se verifica a mano.

Reglas del proyecto que siguen valiendo: solo tokens `--chint-*` (los `#hex` de `helpers.js` son de andamiaje de la grilla, no de componentes), nada que Figma no tenga, y la descripción del componente se copia de Figma, no se inventa.

## Qué entra y qué no

- Entran los componentes reales y sus variantes definitivas.
- **No entran** las exploraciones de diseño (`demo/exploracion-*.html`) ni variantes sin decidir. Las pruebas («probemos cómo se vería…») se hacen en una rama `explore/<tema>`, sin mergear a `main` ni subir; así una prueba nunca queda como story. Cuando la persona decide quedarse con una variante, se pasa a una rama `feat/` y recién ahí se suma a `Variants`, con su README y docs.
- Los controles del panel de Storybook solo cambian el componente en el navegador. Si aparece «You modified this story», **no guardar** (Reset controls): guardar escribe esos valores en el archivo `.stories.js`.
- Una story nueva o cambiada se hace en una rama `feat/` o `docs/`, como el resto.

## Pendientes

- Stories de las páginas completas: `Páginas/products-page` (2026-12-23, con los datos reales de Typesense, como la demo) y `Páginas/contact-page` (2026-12-30) ya existen; faltan home, ficha, nosotros, descargas, blog y artículo. Los componentes sueltos ya tienen story (72 de 84 carpetas; quedan afuera accent, icon-glass, pattern-circuit y bento-categories, que son piezas internas o una exploración). Desde 2026-12-28 todos los `play` se corren con `npm run test:run` (334 pruebas en 77 archivos, todas en verde).
- Dónde se publica para que el equipo lo vea sin instalarlo.
- Opcional: `typescript@^6` como devDependency (Storybook lo avisa).
