# `<chint-product-accessory-block>`

Sin set en Figma (decisión 2026-12-21). Un accesorio con varias variantes: **una sola imagen** a la izquierda (`size/thumbnail-lg` × 2,5; en Mobile `size/thumbnail-lg` junto al título), el nombre arriba y una fila por variante (`<chint-product-accessory-row>`).

| Slot | Qué es |
| --- | --- |
| `image` | Imagen de la primera variante (sin imagen: placeholder/image) |
| `title` | Nombre del producto (`role/heading-3`). Un `<h2>`: el grupo de compatibilidad o, si el grupo tiene varios productos, el nombre de cada uno |
| (por defecto) | Filas `<chint-product-accessory-row>` |

En las pestañas Accesorios y Compatibilidad van uno debajo del otro (en Compatibilidad: título «familia · línea», filas por polos), sin caja ni acordeón (2026-12-30); las filas quedan entre líneas `border/default`. La diferencia de cada variante la arma `src/data/accesorios.js` (PROVISORIO hasta que la base traiga las columnas de atributo).
