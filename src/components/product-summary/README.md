# chint-product-summary

Figma: [product/summary · 1315:4993](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1315-4993) · Ficha: [doc/product-summary](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1494-6081) (página 00 Documentación)

> Encabezado de la ficha de producto: migas de pan, foto y datos principales. Category, Name y Summary son editables desde las propiedades. La foto se cambia reemplazando el relleno de Photo. Media lleva una instancia de product/media (foto en panel color/bg/subtle, Ampliar y Compartir): no se estira con los datos; en Desktop queda alineada arriba y en código es sticky debajo del navbar fijo mientras se desplazan datos largos. Variants: slot para variant/selector (uno por atributo). Actions: slot para los botones (máximo 2). Size=Desktop 1440, Desktop XL 1920/2560 (ancho máximo 1792), Tablet 768 y Mobile 390 (foto arriba, datos abajo). breadcrumbs está expuesta para editar la ruta.
> — descripción del componente en Figma

```html
<chint-product-summary>
  <chint-breadcrumbs slot="breadcrumbs"><a href="/">Inicio</a> … <span>NXC-25 220V 50/60Hz</span></chint-breadcrumbs>
  <img slot="image" src="https://s3.coresagroup.com/CHINT/B2B/925735.png" alt="Contactor NXC-25">
  <span slot="category">Contactores</span>
  <h1 slot="title">NXC-25</h1>
  <span slot="summary">In: 25 A · 3 polos · Aux. incorporado: 1NA + 1NC</span>
  <chint-variant-selector slot="variants" show-value show-control>…</chint-variant-selector>
  <chint-button slot="actions" type="primary" size="lg" href="…pdf" show-right-icon right-icon="download">Ficha técnica</chint-button>
</chint-product-summary>
```

## Props

| Figma | En código | Notas |
| --- | --- | --- |
| breadcrumbs | slot `breadcrumbs` | `<chint-breadcrumbs>`. |
| Media | slot `image` | `<chint-product-media>` (en la ficha). También acepta una `<img>` suelta: el mismo panel 1:1 en `bg/subtle` con la foto entera. Sin imagen: placeholder/image sobre el panel. |
| Category | slot `category` | Se dibuja como `<chint-text-eyebrow>`: `role/label-strong` en `color/text/brand`, en mayúsculas por estilo (2026-12-28; antes `role/body`). El dato va en caja normal. Sin dato, no se muestra. |
| Name | slot `title` | El `<h1>` que imprime el template del CMS (`role/heading-1`). |
| Summary | slot `summary` | `role/body-lg` en `color/text/secondary`. Sin dato, no se muestra. |
| Variants | slot `variants` | Un `<chint-variant-selector>` por atributo. |
| — | slots `highlights-title` y `highlights` | Datos destacados debajo de las variantes (2026-12-23): un `<h2>` (en la ficha, «Especificaciones», `role/body-strong`) y un `<chint-stat-item>` por dato (los 3 primeros atributos de la familia). Sin datos, no se muestra el bloque. Sin nodo en Figma. |
| Actions | slot `actions` | Hasta 2 `<chint-button size="lg">`. En Mobile ocupan todo el ancho. |
| Show copy code | `show-copy-code` | Botón «Copiar código» junto al nombre. |
| — | `show-code-info` | Link de texto «Cómo leer el código» debajo del nombre (`role/body-sm` en `text/link`, con ícono `icon/sm`); emite `chint:code-info` y la página abre `<chint-code-guide>`. Desde 2026-12-23 reemplaza al ícono ⓘ junto al h1. |
| Size | — | Media queries: dos columnas desde 1024; foto arriba por debajo. Cuando la pantalla supera `layout/max-width` (1440) más los dos `layout/gutter`, el contenido se centra. |

## Comportamiento

- Foto: product/media. No se estira con los datos: un producto con pocos datos no achica la foto. En Desktop queda fija (`position: sticky`) a `layout/navbar-height` + `space/gap/xl` del borde, debajo del navbar fijo, mientras se desplazan datos largos (decisiones 2026-12-01). Capa 1, para que el zoom pase sobre la columna de datos.
- Divisores: el primero aparece si hay variantes, datos destacados o acciones; el segundo, solo si hay variantes o datos destacados y también acciones (un accesorio sin variantes no deja un divisor de más).
- Datos destacados: en una fila que se parte si no entran; cada dato mide lo que pide su texto, con un mínimo de 2 × `size/thumbnail-lg` (no ocupan toda la columna). stat/item Type=Card en su `color/bg/subtle`. Gap `space/gap/sm` entre datos y `space/gap/sm-md` con el título.

## Tokens

- Padding `space/section/padding-top` y `-bottom` (24 → 48, el mismo ritmo que el panel de pestaña y relacionados) · `layout/gutter`; gap `space/gap/xl` entre migas y contenido; columnas `space/gap/3xl`.
- Info con `space/gap/lg`; encabezado con `space/gap/sm-md`; acciones con `space/gap/sm-md`. Divisores `border/default` en `color/border/default`. Foto con `radius/sm`.

## Pendientes (TODO)

- Padding vertical: Figma usa 48 (Desktop), 24 (Tablet) y 24/32 (Mobile) sin variable.
- Gap entre migas y contenido y entre foto y datos en Mobile: 32 fijo; los tokens dan 24 y 48.
- La raíz del componente en Figma tiene radio de 16 sobre fondo blanco: no se ve, no se aplica.
- Datos destacados y el link «Cómo leer el código»: sin reflejar en Figma (2026-12-23).
