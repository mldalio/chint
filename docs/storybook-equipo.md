# Storybook para el equipo

Guía para quien colabore del proyecto. Para la parte técnica (cómo escribir una story) ver [storybook.md](./storybook.md).

## Qué es y para qué lo usamos

Storybook es un catálogo vivo de los componentes del sitio. Cada componente aparece solo, sin la página alrededor, con todas sus variantes y estados. Son los **mismos archivos que usa el sitio** (`src/components/`): lo que se ve en Storybook es lo que se publica, no una copia.

Sirve para:

- Ver un componente en todas sus variantes (tipo, tamaño, estado) en una sola pantalla.
- Revisar un componente en Mobile, Tablet y Desktop sin armar una página.
- Cambiar sus propiedades con controles y ver el resultado al instante.
- Comprobar accesibilidad (contraste, teclado) con el panel A11y.
- Leer qué hace cada componente y qué propiedades tiene.

> Estado (2026-12-22): casi todos los componentes ya tienen su story (72 de 84 carpetas), más las páginas de tokens. Quedan afuera las páginas completas (home, productos, ficha…). `demo/index.html` ya no se actualiza.

## Cómo abrirlo (en tu computadora)

Hace falta tener el repo clonado y Node instalado. Una sola vez:

1. `git pull` y `npm install`. Para ver lo último hay que estar en `main` (o en la rama que se quiera revisar).
2. Copiar los archivos de la fuente CHINTinno (Light, Regular y Bold, `.ttf`) en la carpeta `fonts/`. Tienen licencia: no están en el repo. Sin ellos se ve una barra roja de aviso y una fuente de respaldo.

3. Solo si vas a correr las pruebas automáticas: `npx playwright install chromium`. Descarga un navegador de prueba de unos 150 MB y tarda unos minutos. Storybook funciona igual sin este paso.

Cada vez:

1. `npm run storybook`.
2. Abrir <http://localhost:6006>.

## Cómo leerlo

- **Menú de la izquierda:** Fundamentos (tokens) y después las secciones de componentes (Navegación, Acciones, Controles y formularios, Contenido y datos…). Cada componente tiene **Docs** (README, propiedades y todas sus vistas juntas) y sus stories: **Playground** (todos los controles), **Variants** (todas las opciones de diseño), **States**, **Content**, **Constraints** e **Interaction**, según lo que tenga.
- **Canvas:** el componente. Arriba hay una barra con el tamaño de pantalla (390, 768, 1440, 1920, igual que Figma) y el zoom.
- **Controls:** panel inferior para cambiar propiedades y ver cómo se comporta (`type`, `size`, `show-icon`…). Solo cambia lo que ves en el navegador: si Storybook pregunta «You modified this story», **no guardar** (Reset controls), porque guardar escribe en el archivo de la story.
- **Docs:** descripción del componente y todas sus variantes juntas.
- **Accessibility:** avisos de contraste y de etiquetas faltantes.
- **Hover, Focus y Pressed** no son controles: se ven pasando el mouse o con el teclado (Tab).

## Qué se documenta

- Componentes y sus variantes.
- Tokens: color, tipografía, espaciado, radio y elevación. Se leen de los mismos archivos que usa el código, así que se actualizan solos cuando cambian los tokens. Están en el menú **Fundamentos**.
- No se documentan páginas completas ni exploraciones sin decidir.

## Dónde se ve

Por ahora Storybook solo corre en cada computadora (`npm run storybook`); no está publicado. Si más adelante se quiere compartir sin instalar nada, hay que resolver antes la licencia de CHINTinno (el repo es público y una versión publicada tendría que incluir las fuentes) y el acceso restringido.

## Preguntas frecuentes

**¿Tengo que saber programar para usarlo?** No, para mirar y probar propiedades. Solo hace falta correrlo en tu computadora.

**¿Qué hago si algo se ve distinto que en Figma?** Manda el código y Storybook, no Figma (Figma solo manda sobre los tokens). Si algo no te cierra, avisar con una captura y el nombre del componente y de la variante.

**¿Por qué no está X?** Si es un componente, todavía no tiene story (pedir «pasá `<nombre>` a Storybook»). Si es una exploración de diseño, no se publica hasta que esté decidida.
