# chint-about-page

Página 07 Nosotros. **Rehecha el 2026-12-29 (prueba, sin nodo en Figma):** habla el mismo lenguaje que 01 Home y 05 Descargas. La versión anterior seguía el rediseño «About» de Figma ([07 Nosotros · 145:2](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=145-2), [Desktop · 1440](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=855-88)), que ahora es historial.

No es un componente de 00 Componentes: arma las secciones con componentes ya construidos. navbar y footer van en la página; el navbar lleva `overlay` (cápsula transparente sobre la portada desde 1024).

Orden: portada → tarjeta de datos → Presencia (mapa) → Calidad → CHINT en Argentina → Coresa Group → Nuestras líneas → blog → Accesos rápidos (opcional) → cierre. Textos de la página: los del equipo (2026-12-29), en `demo/nosotros.html`.

```html
<chint-navbar overlay …>…</chint-navbar>
<chint-about-page>
  <img slot="hero-image" src="…" alt="">
  <h1 slot="title">CHINT en Argentina, de la mano de Coresa Group</h1>
  <p slot="lead">Desde 2010 acercamos la línea completa de material eléctrico CHINT…</p>
  <chint-button slot="actions" size="lg" tone="on-dark" href="/productos" show-right-icon>Ver productos</chint-button>
  <chint-button slot="actions" size="lg" tone="on-dark" type="secondary" href="/contacto">Contactanos</chint-button>

  <chint-stat-item slot="highlights" type="divider" size="lg"><span slot="value">1984</span><span slot="label">Fundación de CHINT</span></chint-stat-item>
  …

  <chint-section-heading slot="about-heading" size="lg"><h2 slot="title">Sobre CHINT</h2></chint-section-heading>
  <p slot="about-body">Fundada en 1984, CHINT es líder mundial…</p>
  <chint-badge-certification slot="certifications">IRAM</chint-badge-certification>
  <chint-world-map slot="about-map"></chint-world-map>

  <chint-section-heading slot="lines-heading" size="lg" show-link href="/productos"><h2 slot="title">Nuestras líneas</h2><span slot="link">Ver todos los productos</span></chint-section-heading>

  <img slot="company-image" src="…" alt="…">
  <chint-text-eyebrow slot="company-eyebrow">Representante exclusivo</chint-text-eyebrow>
  <chint-section-heading slot="company-heading" size="lg"><h2 slot="title">Coresa Group</h2></chint-section-heading>
  <p slot="company-body">Importamos y distribuimos materiales eléctricos…</p>
  <chint-button slot="company-action" size="lg" type="secondary" href="https://coresagroup.com/" target="_blank" show-right-icon right-icon="arrow-up-right">Conocer Coresa Group</chint-button>
  <chint-stat-item slot="milestones" type="divider" size="lg" show-description>…</chint-stat-item>

  <chint-section-heading slot="articles-heading" size="lg" show-link href="/blog">…</chint-section-heading>
  <chint-card-blog-article slot="articles" …>…</chint-card-blog-article>

  <chint-section-heading slot="quick-heading" size="lg"><h2 slot="title">Accesos rápidos</h2></chint-section-heading>
  <chint-card-family slot="quick" size="md" show-arrow href="/descargas">Documentación técnica<span slot="detail">…</span></chint-card-family>
</chint-about-page>
```

## Slots

| Slot | Contenido | Notas |
| --- | --- | --- |
| `hero-image` | `<img alt="">` | Foto a sangre con velo `bg/brand` a `opacity/scrim` y la onda de marca de 05 Descargas (`downloads-page/wave.svg`). |
| `eyebrow` | `<chint-text-eyebrow>` | Opcional, en blanco (`--chint-text-eyebrow-color`). Suma alto: la demo no lo usa. |
| `title` | `<h1>` | `role/heading-1` en `text/inverse`, centrado. |
| `lead` | `<p>` | `role/body` en `text/inverse`, hasta 2 × `layout/measure-wide`. |
| `actions` | `<chint-button size="lg" tone="on-dark">` | Opcional (la demo no los usa). En Mobile, apilados a todo el ancho. |
| `highlights` | `<chint-stat-item type="divider" size="lg">` | Tarjeta blanca (`radius/xl`, `elevation/overlay`) montada sobre la onda; una columna por dato (2 × 2 por debajo de 1024). Sin datos, no se muestra. |
| `about-eyebrow` · `about-heading` · `about-body` | text/eyebrow · section/heading lg · `<p>` | Recuadro `bg/soft`, `radius/xl`. Texto `role/body-lg` en `text/secondary`. |
| `quality-heading` · `quality-body` | section/heading lg · `<p>` | Calidad: centrada como CHINT en Argentina (`role/body-xl`). Sin título, la sección no se muestra. |
| `certifications` | `<chint-badge-certification>` | Calidad: debajo del texto, una al lado de la otra y centradas. |
| `argentina-heading` · `argentina-body` | section/heading lg · `<p>` | Frase destacada centrada, `role/body-xl` en `text/secondary`, hasta 2 × `layout/measure-wide`. |
| `about-map` | `<chint-world-map>` | Al costado desde 1200; debajo por debajo. |
| `lines-heading` | section/heading lg | La lista la arma el componente (ver Datos). |
| `company-image` | `<img>` | `radius/xl`, proporción 16:10. |
| `company-eyebrow` · `company-heading` · `company-body` · `company-action` | text/eyebrow · section/heading lg · `<p>` · `<chint-button>` | |
| `milestones` | `<chint-stat-item type="divider" size="lg">` | Debajo de imagen y texto, a todo el ancho, con línea `border/default` arriba. Una columna por dato; 2 × 2 por debajo de 1024. |
| `articles-heading` · `articles` | section/heading lg · `<chint-card-blog-article>` | Sin cards, la sección no se muestra. |
| `closing-title` · `closing-text` · `closing-action` | `<h2>` · `<p>` · `<chint-button size="lg" tone="on-dark">` | Cierre: banda `bg/brand` redondeada con la onda de la portada; título `role/heading-2` y texto `role/body-lg` en `text/inverse`, botón a la derecha (abajo en Mobile). |
| `quick-heading` · `quick` | section/heading lg · `<chint-card-family size="md" show-arrow>` | Recuadro `bg/soft`. Sin cards, la sección no se muestra. |

## Datos

- «Nuestras líneas» sale de `src/data/familias.js` (`getMenuFamilies`, las mismas categorías del mega menú): una fila por categoría como la lista del mega menú (miniatura `size/thumbnail-lg` con el collage o la imagen de la categoría, nombre `role/body-lg-strong`, cantidad de productos y flecha), con línea divisoria `border/default` y link a la categoría. Cargando: esqueleto; error: aviso en `role="status"`.
- Todo lo demás es texto de la página: en Webflow va en el HTML (indexable).

## Responsive

- Portada: mismo alto que la de 05 Descargas en Desktop (padding `space/padding/5xl` y, desde 1024, `layout/navbar-height` arriba). En Mobile queda más alta (bajada más larga y botones apilados).
- Desktop: líneas, blog y accesos en 3 columnas; Coresa en dos columnas con los datos debajo.
- < 1200: el mapa pasa debajo del texto. < 1024: líneas, blog y accesos en 2 columnas; Coresa apilado; datos de la portada 2 × 2.
- Mobile (≤ 767): todo en una columna; recuadros con margen `space/padding/sm`.

## Pendientes (TODO)

- Sin nodo en Figma (diseño). Foto de la portada: hoy la misma de 05 Descargas.
- Proporción de la imagen de Coresa (16:10) sin token.
- Imagen de cada categoría en la base (hoy collages e imágenes provisorias de `demo/fixtures/`).
- Fuente de datos del blog.
- Logos de las certificaciones: en la demo, de Wikimedia (`demo/assets/certificaciones/`); falta el de LENOR y conviene que el equipo pase los oficiales.
