# chint-product-summary

Figma: [product/summary · 1315:4993](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1315-4993) · Ficha: [doc/product-summary](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1494-6081) (página 00 Documentación)

> Encabezado de la ficha de producto: migas de pan, foto y datos principales. Category, Name y Summary son editables desde las propiedades. La foto se cambia reemplazando el relleno de Photo. Variants: slot para variant/selector (uno por atributo). Actions: slot para los botones (máximo 2). Size=Desktop 1440, Desktop XL 1920/2560 (ancho máximo 1792), Tablet 768 y Mobile 390 (foto arriba, datos abajo). breadcrumbs está expuesta para editar la ruta.
> — descripción del componente en Figma

```html
<chint-product-summary>
  <chint-breadcrumbs slot="breadcrumbs"><a href="/">Inicio</a> … <span>NXC-25 220V 50/60Hz</span></chint-breadcrumbs>
  <img slot="image" src="https://s3.coresagroup.com/CHINT/B2B/925735.png" alt="Contactor NXC-25">
  <span slot="category">CONTACTORES</span>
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
| Photo | slot `image` | `<img>` con `object-fit: contain`. Sin imagen: placeholder/image. |
| Category | slot `category` | `role/body` en `color/text/brand`. Sin dato, no se muestra. |
| Name | slot `title` | El `<h1>` que imprime el template del CMS (`role/heading-1`). |
| Summary | slot `summary` | `role/body-lg` en `color/text/secondary`. Sin dato, no se muestra. |
| Variants | slot `variants` | Un `<chint-variant-selector>` por atributo. |
| Actions | slot `actions` | Hasta 2 `<chint-button size="lg">`. En Mobile ocupan todo el ancho. |
| Size | — | Media queries: dos columnas desde 1024; foto arriba por debajo. Desde 1920 el contenido se centra con `layout/max-width`. |

## Comportamiento

- Divisores: el primero aparece si hay variantes o acciones; el segundo, solo si hay las dos cosas (un accesorio sin variantes no deja un divisor de más).

## Tokens

- Padding `space/padding/2xl` · `layout/gutter`; gap `space/gap/xl` entre migas y contenido; columnas `space/gap/3xl`.
- Info con `space/gap/lg`; encabezado con `space/gap/sm-md`; acciones con `space/gap/sm-md`. Divisores `border/default` en `color/border/default`. Foto con `radius/sm`.

## Pendientes (TODO)

- Padding vertical: Figma usa 48 (Desktop), 24 (Tablet) y 24/32 (Mobile) sin variable.
- Gap entre migas y contenido y entre foto y datos en Mobile: 32 fijo; los tokens dan 24 y 48.
- Ratio de la foto en Tablet (720 × 656) y Mobile (358 × 382): sin definir (DESIGN.md §5); se usa 1:1.
- La raíz del componente en Figma tiene radio de 16 sobre fondo blanco: no se ve, no se aplica.
