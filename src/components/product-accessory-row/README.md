# `<chint-product-accessory-row>`

Sin set en Figma (decisión 2026-12-21). Una variante de un accesorio: en qué se diferencia (tensión, contactos, lado…), código y flecha. Toda la fila es un link.

| Prop / slot | Qué es |
| --- | --- |
| `href` | Ficha del SKU |
| slot `code` | Código del producto (`role/body-sm`, `text/tertiary`) |
| contenido | La diferencia de la variante (`role/body`), primero en la fila |
| `plain` | El contenido es una descripción y no un dato corto: en `text/secondary` y con una columna más ancha |
| línea inferior | `border/default`, en todas las filas (también la última y la única) |

| `image` | Foto de la variante: el bloque la muestra mientras el mouse (o el foco) está en la fila |

Hover: fondo `bg/subtle` y código subrayado. Va dentro de `<chint-product-accessory-block>`. Mobile: la diferencia arriba y el código debajo.
