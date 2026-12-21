# Storybook para el equipo

Guía para quien no programa o recién se suma. Para la parte técnica (cómo escribir una story) ver [storybook.md](./storybook.md).

## Qué es y para qué lo usamos

Storybook es un catálogo vivo de los componentes del sitio. Cada componente aparece solo, sin la página alrededor, con todas sus variantes y estados. Son los **mismos archivos que usa el sitio** (`src/components/`): lo que se ve en Storybook es lo que se publica, no una copia.

Sirve para:

- Ver un componente en todas sus variantes (tipo, tamaño, estado) en una sola pantalla.
- Revisar un componente en Mobile, Tablet y Desktop sin armar una página.
- Cambiar sus propiedades con controles y ver el resultado al instante.
- Comprobar accesibilidad (contraste, teclado) con el panel A11y.
- Leer qué hace cada componente y qué propiedades tiene.

No es un sitio: no hay navegación entre páginas ni datos reales. Las páginas completas se prueban en Webflow.

> Estado: hoy están button, card-product, field-dropdown, search-bar y tag-feature. El resto de los componentes y las páginas de tokens se están migrando desde `demo/index.html`, que ya no se actualiza.

## Cómo abrirlo (en tu computadora)

Hace falta tener el repo clonado y Node instalado. Una sola vez:

1. `git pull` y `npm install`.
2. Copiar los archivos de la fuente Futura BT (Light, Book y Bold, `.TTF`) en la carpeta `fonts/`. Tienen licencia: no están en el repo. Sin ellos se ve una barra roja de aviso y una fuente de respaldo.

Cada vez:

1. `npm run storybook`.
2. Abrir <http://localhost:6006>.

## Cómo leerlo

- **Menú de la izquierda:** sigue las secciones del inventario de componentes (Acciones, Controles, Contenido…).
- **Canvas:** el componente. Arriba hay una barra con el tamaño de pantalla (390, 768, 1440, 1920, igual que Figma) y el zoom.
- **Controls:** panel inferior para cambiar propiedades. Los nombres son los mismos que en Figma (`type`, `size`, `show-icon`…).
- **Docs:** descripción del componente y todas sus variantes juntas.
- **Accessibility:** avisos de contraste y de etiquetas faltantes.
- **Hover, Focus y Pressed** no son controles: se ven pasando el mouse o con el teclado (Tab).

## Qué se documenta

- Componentes y sus variantes.
- Tokens: color, tipografía, espaciado, radio y elevación. Se leen de los mismos archivos que usa el código, así que se actualizan solos cuando cambian los tokens (en construcción).
- No se documentan páginas completas ni exploraciones sin decidir.

## Dónde publicarlo

Para que el equipo lo vea sin instalar nada hace falta publicarlo en un sitio. Tres consideraciones:

- **Las fuentes tienen licencia.** Una versión publicada tiene que incluirlas para verse bien, y el repo es público. Conviene que el sitio no sea abierto a cualquiera: debe pedir ingreso.
- **Costo:** que sea gratis para un equipo chico.
- **Mantenimiento:** que se actualice solo al subir cambios.

| Opción | Costo | ¿Acceso restringido? | Notas |
| --- | --- | --- | --- |
| Chromatic | Gratis hasta 5.000 «snapshots» al mes (solo Chrome). Colaboradores sin límite | Sí, por cuenta de GitHub | Hecha por el equipo de Storybook. La recomendada por su documentación. Se publica con un comando o desde GitHub Actions. Si se acaba la cuota se pausan las pruebas visuales; revisar si afecta solo a eso o también a la publicación |
| Cloudflare Pages + Cloudflare Access | Pages gratis. Access gratis hasta 50 usuarios | Sí, con código por correo o Google | Hay que configurar a mano: más pasos que Chromatic. Verificar en el panel de Cloudflare los límites vigentes |
| GitHub Pages | Gratis en repos públicos | No: es público. El acceso privado exige un plan Enterprise | Sirve solo si se decide publicar sin fuentes con licencia, con una de respaldo |
| Archivos estáticos compartidos (carpeta de red, Drive) | Gratis | Según dónde estén | Sin servidor no funciona bien: Storybook necesita abrirse desde un sitio |

**Recomendación:** empezar con **Chromatic** por ser la opción de menor esfuerzo y con acceso restringido. Si se prefiere no depender de un tercero, Cloudflare Pages con Access.

`TODO` (equipo): decidir dónde se publica; confirmar con quien administre la licencia de Futura BT que se puede incluir en un Storybook con acceso restringido.

## Preguntas frecuentes

**¿Tengo que saber programar para usarlo?** No, para mirar y probar propiedades. Solo hace falta correrlo o recibir el enlace.

**¿Qué hago si algo se ve distinto que en Figma?** Avisar con una captura y el nombre del componente y de la variante.

**¿Por qué no está X?** Si es un componente, todavía no se migró. Si es una exploración de diseño, no se publica hasta que esté decidida.
