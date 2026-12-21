# chint-card-download

Figma: [card/download · 951:736](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=951-736)

> Card destacada con título, descripción y botón. Variante Media: Image muestra una imagen arriba; Icon muestra un ícono sobre fondo de color (el ícono se cambia desde la propiedad Icon). El botón es una instancia expuesta: su texto e ícono se editan desde la instancia.
> — descripción del componente en Figma

```html
<chint-card-download media="icon" icon="file-text">
  <h3 slot="title">Documentación técnica</h3>
  <span slot="description">Fichas técnicas, manuales, catálogos y certificados listos para descargar.</span>
  <chint-button slot="action" href="/descargas" show-right-icon>Ir a Descargas</chint-button>
</chint-card-download>

<chint-card-download>
  <img slot="image" src="…" alt="">
  <h3 slot="title">Catálogo general 2026</h3>
  <span slot="description">PDF · 12 MB</span>
  <chint-button slot="action" href="/catalogo.pdf" show-right-icon right-icon="download">Descargar</chint-button>
</chint-card-download>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Media | `media` | `image` · `icon` | `image` | Image: imagen arriba (slot `image`). Icon: ícono sobre `color/bg/brand-subtle`. |
| Icon | `icon` | nombre de Lucide | `file-text` | Solo con `media="icon"`. Decorativo (`aria-hidden`). Los de 07 Nosotros: `file-text`, `layout-grid`, `mail`. |
| Title | slot `title` | `<h3>` (o el nivel que corresponda) | — | El encabezado lo escribe la página. |
| Description | slot `description` | texto | — | Sin dato, no se muestra. |
| button (instancia expuesta) | slot `action` | `<chint-button>` | — | Figma: Primary md con flecha (`arrow-right`) si lleva a otra página o `download` si baja un archivo. Sin botón, no se dibuja. |
| — | slot `image` | `<img alt="">` | — | Solo con `media="image"`. Recortada (`object-fit: cover`). Sin imagen queda el recuadro gris de Figma. |

- La card no es un link: la acción es el botón.
- Toma el ancho de su columna y el alto de la fila; el botón queda al pie.

## Tokens

- Card: `color/bg/page`, borde `border/default` en `color/border/subtle`, `radius/xl`, sin sombra (2026-12-21).
- Image: fondo `color/border/default` (sin imagen). Icon: fondo `color/bg/brand-subtle`, ícono `color/icon/brand`.
- Datos: padding `space/padding/lg`, gap `space/gap/xl`. Título `role/body-xl-strong` en `color/text/primary`; descripción `role/body` en `color/text/secondary`.

## Pendientes (TODO)

- El set sigue en Inter y el título y la descripción no tienen estilo `role/*` (Inter Bold 20/28 y Regular 16/24): se usan `role/body-xl-strong` y `role/body`.
- Descripción en `color/text/primary` al 80 % de opacidad en Figma: se usa `color/text/secondary`.
- Gap de 8 entre título y descripción escrito a mano (se usa `space/gap/sm`).
- Alto de la media sin token (Image 260, Icon 200): se usa la proporción de Figma con `aspect-ratio`.
- Ícono de 48 sin token: se usa `icon/2xl` (32). Trazo de `icon/2xl` sin definir.
