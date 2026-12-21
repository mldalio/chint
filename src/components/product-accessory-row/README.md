# `<chint-product-accessory-row>`

Sin set en Figma (decisión 2026-12-21). Una variante de un accesorio: código, descripción y flecha. Toda la fila es un link.

| Prop / slot | Qué es |
| --- | --- |
| `href` | Ficha del SKU |
| slot `code` | Código del producto (`role/label-lg-strong`) |
| contenido | Descripción (`role/body-sm`, `text/secondary`) |
| `last` | Lo pone el bloque: sin línea inferior |

| `image` | Foto de la variante: el bloque la muestra mientras el mouse (o el foco) está en la fila |

Hover: fondo `bg/subtle` y código subrayado. Va dentro de `<chint-product-accessory-block>`. Mobile: el código arriba y la descripción debajo.
