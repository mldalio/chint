# Embeds de Webflow

Un archivo por pieza con el HTML exacto que va en Webflow. Se editan acá y se pegan en Webflow. Cada archivo empieza con un comentario que dice dónde va y qué hay que completar.

| Archivo | Dónde va en Webflow |
| --- | --- |
| `head.html` | Project settings → Custom code → Head code (todo el sitio) |
| `navbar.html` | Code Embed dentro de un componente (Symbol) arriba de cada página |
| `footer.html` | Code Embed dentro de un componente (Symbol) al final de cada página |
| `home.html` | Página Home (`/`) |
| `productos.html` | `/productos` y cada familia y subfamilia |
| `ficha.html` | Template de la colección Productos del CMS |
| `buscar.html` | Resultados del buscador (provisoria `/buscar`) |
| `descargas.html` | `/descargas` |
| `nosotros.html` | `/nosotros` |
| `blog.html` | `/blog` |
| `articulo.html` | Template de la publicación del blog (provisoria `/blog/<publicación>`) |
| `contacto.html` | `/contacto` |

## Cómo armar una página

1. Head del sitio: pegar `head.html` una sola vez (Project settings).
2. Fuente: subir Futura BT (Light, Book y Bold) en Project settings → Fonts.
3. Crear los Symbols de navbar y footer con su Code Embed.
4. En cada página: Symbol del navbar, un Code Embed con el archivo de la página y Symbol del footer. Nada más: el diseño lo trae el componente, sin clases ni interacciones de Webflow.
5. Completar lo marcado `TODO-` en el archivo (ver abajo) y publicar.

URLs: [docs/urls.md](../../docs/urls.md). Los links entre páginas ya usan esas URLs (`/productos/{slug}` para la ficha, `/nosotros`, `/buscar?q=…`).

## Qué completar

- **`TODO-CMS-…`** (ficha): reemplazar por el campo del ítem con «+ Add Field» en el editor del embed. `TODO-CMS-Slug` → Slug; `TODO-CMS-Name` → Name.
- **`TODO-asset/…`** (imágenes): subir el archivo a Assets de Webflow y reemplazar el `src` por su URL. Archivos (están en `demo/assets/`): `home/hero-nl210.jpg`, `home/sobre-chint.jpg`, `home/newsletter.png`, `descargas/hero.jpg`, `nosotros/hero.jpg`, `nosotros/coresa-deposito.jpg`, `contacto/hero.jpg`, `blog/tablero-nxm.png`, `blog/banco-capacitores.png`, `blog/riel-din.png`, `blog/pulsadores-hongo.jpg`, `blog/tablero-cableado.jpg`, `blog/diagrama-estrella-triangulo.png`. Son las imágenes de la demo: las definitivas las define el equipo.
- **Familias y subfamilias** (`productos.html`): sumar `data-category` (y `data-family`) y cambiar el h1. Ver el comentario del archivo.

## Pendientes del equipo

- Tag de versión del CDN: `head.html` apunta a `@v1.0.0`, que todavía no existe. Se crea con el primer release (`npm run build`, commit de `dist/` y tag).
- Fuente de datos del blog: las cards de notas (Home, Productos, Buscador, Nosotros) y las publicaciones del Blog son de ejemplo. Un Collection List de Webflow no puede llenar los slots de un componente desde afuera, así que hay que definir de dónde salen.
- Si familias, subfamilias y publicaciones del blog son colecciones del CMS o páginas estáticas.
- Footer: URLs de redes y el link «Accesorios» (`/accesorios` no existe).
- Formulario de Contacto y newsletter: destino (`src/config.js`).

El límite de un Code Embed en Webflow es de 50 000 caracteres: el más largo de estos (`blog.html`) tiene unos 10 000.
