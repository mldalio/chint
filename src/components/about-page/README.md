# chint-about-page

Figma: [07 Nosotros · 145:2](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=145-2), rediseño «About»: [Desktop · 1440](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=855-88) · [Desktop · 1920](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=932-27147) · [Wide · 2560](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=932-27520) · [Tablet](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=932-28674) · [Mobile](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=932-29036)

Página Nosotros. No es un componente de 00 Componentes: arma las secciones del frame con componentes ya construidos. El frame viejo «Nosotros — Desktop 1440» (`145:3`) es wireframe y no se usa.

Orden: migas → hero → Sobre CHINT (familias) → Coresa Group → blog → Accesos rápidos.

```html
<chint-about-page>
  <chint-breadcrumbs slot="breadcrumbs"><a href="/">Inicio</a><span>Nosotros</span></chint-breadcrumbs>
  <h1 slot="title">Nosotros</h1>
  <img slot="hero-image" src="…" alt="Línea de productos CHINT">
  <p slot="lead">Desde 2010 acercamos la línea completa de material eléctrico CHINT…</p>
  <chint-button slot="actions" size="lg" href="/productos" show-right-icon>Ver productos</chint-button>
  <chint-button slot="actions" size="lg" type="secondary" href="/contacto">Contactanos</chint-button>

  <chint-section-heading slot="about-heading"><h2 slot="title">Sobre CHINT</h2></chint-section-heading>
  <p slot="about-body">Fundada en 1984, CHINT es líder mundial…</p>

  <img slot="company-image" src="…" alt="Depósito de Coresa Group">
  <chint-section-heading slot="company-heading"><h2 slot="title">Coresa Group, representante exclusivo</h2></chint-section-heading>
  <p slot="company-body">Importamos y distribuimos materiales eléctricos…</p>
  <chint-button slot="company-action" type="secondary" href="…" target="_blank" show-right-icon right-icon="arrow-up-right">Conocer Coresa Group</chint-button>
  <chint-stat-item slot="milestones" show-description>…</chint-stat-item>

  <chint-section-heading slot="articles-heading" show-link href="/blog"><h2 slot="title">Videos y artículos técnicos</h2><span slot="link">Ver todo el blog</span></chint-section-heading>
  <chint-card-blog-article slot="articles" …>…</chint-card-blog-article>

  <chint-section-heading slot="quick-heading"><h2 slot="title">Accesos rápidos</h2></chint-section-heading>
  <chint-card-download slot="quick" media="icon" icon="file-text">…</chint-card-download>
</chint-about-page>
```

## Slots

| Slot | Contenido | Notas |
| --- | --- | --- |
| `breadcrumbs` | `<chint-breadcrumbs>` | Inicio / Nosotros. |
| `title` | `<h1>` | Oculto a la vista (el diseño no muestra título). Ver TODO. |
| `hero-image` | `<img>` | Recortada (`object-fit: cover`), `radius/lg`. |
| `lead` | `<p>` | `role/body-xl` en `color/text/secondary`, centrado. |
| `actions` | `<chint-button size="lg">` | Primary con flecha + Secondary. En Mobile, apilados a todo el ancho. |
| `about-heading` · `about-body` | section/heading · `<p>` | Texto `role/body-lg` en `color/text/secondary`. |
| `company-image` | `<img>` | |
| `company-heading` · `company-body` · `company-action` | section/heading · `<p>` · `<chint-button>` | Botón Secondary md con `arrow-up-right` (otro sitio). |
| `milestones` | `<chint-stat-item show-description>` | 3 columnas del mismo alto; 1 en Mobile. |
| `articles-heading` · `articles` | section/heading · `<chint-card-blog-article>` | Sin cards, la sección no se muestra. |
| `quick-heading` · `quick` | section/heading · `<chint-card-download>` | Sin cards, la sección no se muestra. |

## Datos

- La grilla de Sobre CHINT sale de `src/data/familias.js` (`getMenuFamilies`, las mismas categorías y nombres del mega menú): una `<chint-card-family size="md" show-arrow>` por categoría, con link a `/productos/<categoría>`. Sin detalle (decisión del equipo, 2026-12-02: el «N publicaciones» de Figma no se muestra) y sin imagen (la categoría no tiene imagen en la base).
- Todo lo demás es texto de la página: en Webflow va en el HTML (indexable).

## Responsive

- Desktop: familias, hitos, blog y accesos en 3 columnas; Coresa en dos columnas (imagen 560 : contenido 736).
- Tablet (< 1024): Coresa apilado con la imagen arriba; familias, blog y accesos en 2 columnas; hitos siguen en 3.
- Mobile (≤ 767): todo en una columna; botones del hero a todo el ancho.

## Pendientes (TODO)

- El hero no tiene título visible (text/eyebrow oculto): el `<h1>` va oculto a la vista.
- «Desde el blog» no está dentro del frame Desktop · 1440 (quedó suelto al costado) y sus cards están dibujadas a mano: se usa card/blog-article como en 1920, Tablet y Mobile. Fuente de datos del blog.
- Imagen de cada categoría en la base (Figma muestra una miniatura).
- Alto de las imágenes sin token (hero 440 · 246, Coresa 560 × 480): proporciones con `aspect-ratio`.
- Gap de 24 de los hitos escrito a mano en Figma (se usa `space/gap/lg`).
- En Mobile, el hero usa padding lateral `space/padding/md` (16) en vez de `layout/gutter` (20); en código, gutter como el resto. El section/heading de Coresa en Mobile tiene «Ver todos» encendido (en Desktop no): no se muestra.
- URL de Coresa Group.
