# Storybook

Herramienta de desarrollo para documentar y probar cada componente real en aislamiento. Usa los mismos archivos de `src/components/`: no tiene copias y **no entra en `dist/`**. `demo/index.html` sigue siendo la página de integración.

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

- Stories de los demás componentes (hoy: button, field-dropdown, search-bar, tag-feature y card-product).
- Dónde se publica para que el equipo lo vea sin instalarlo.
- Opcional: `typescript@^6` como devDependency (Storybook lo avisa).
