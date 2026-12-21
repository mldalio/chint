# `<chint-product-accessory-block>`

Sin set en Figma (decisión 2026-12-21). Un accesorio con varias variantes: **una sola imagen** a la izquierda (`size/thumbnail-lg` × 2; en Mobile `size/thumbnail-lg` junto al título), el nombre arriba y una fila por variante (`<chint-product-accessory-row>`).

| Slot | Qué es |
| --- | --- |
| `image` | Imagen de la primera variante (sin imagen: placeholder/image) |
| `title` | Nombre del accesorio (`role/body-lg-strong`) |
| (por defecto) | Filas `<chint-product-accessory-row>` |

Se usa como fila de `<chint-product-related-group>` en la pestaña Accesorios. Pendiente de diseño: cómo distinguir variantes (hoy código + descripción de la base).
