# chint-code-guide

**Sin nodo en Figma** (TODO diseño: dibujarlo en 00 Componentes). Prototipo aprobado en la exploración del 2026-12-15.

Panel «Cómo leer este SKU» (desde 2026-12-22 solo en la ficha: lo abre `<chint-product-page>` con el botón de información de `<chint-product-summary show-code-info>`, al lado de Copiar, como modal centrado con velo completo; `show(sku, boton, null)`. Con una card como tercer argumento sigue funcionando como popover)

Panel «Cómo leer este código»: muestra el código (SKU) de un producto partido en segmentos y el significado de cada uno. Desktop: popover a un costado de la card (a la derecha si entra, si no a la izquierda, debajo o arriba). Mobile (≤ 767 px): hoja inferior con handle. Lo abre `<chint-products-page>` al tocar el código subrayado de una `<chint-card-product show-code-info>`. El velo (`bg/inverse` a `opacity/scrim`) rodea la card: queda a la vista solo la card, con su forma, y el panel. Al abrir, el foco va al botón Cerrar en todos los tamaños; Esc o Cerrar lo devuelven al disparador (2026-12-28).

```js
guide.show('NXR-630 315A-630A', buttonEl, cardEl); // false si el código no tiene definición
guide.close();
```

| Parte | Notas |
| --- | --- |
| Código | `role/body-lg-strong` en `text/brand`, segmentos separados por `border/default`; el segmento activo se subraya. |
| Lista | Una fila por segmento: nombre `role/label-strong` y significado `role/body-sm` en `text/secondary` a la izquierda; la parte del código, sola a la derecha, en pastilla `bg/subtle` (`bg/brand-subtle` al activarse). Hover o toque resaltan el segmento en el código y en la lista. |
| Panel | `bg/page`, borde `border/subtle`, `radius/xl`, `elevation/overlay`; capa top layer (`popover="manual"`). Cierra con Esc, clic afuera, la X, redimensionar o (Desktop) desplazar. El clic que cierra desde el velo no activa lo que hay debajo. |
| Velo | `::backdrop` con la posición y el radio de la card y el velo como sombra hacia afuera; no sube por encima del navbar (`layout/navbar-height`). En Mobile sigue a la card al desplazar. |

**Datos:** `src/data/nomenclatura.js` (`explainCode(sku)`), en dos capas: un diccionario de tipos de segmento compartidos (polos, curva, corriente, poder de corte, sensibilidad, tipo de fuga, tensión de bobina, frecuencia…) y, por línea, el patrón del código con el orden de sus segmentos. Para sumar una línea se escribe su patrón y su lista de tipos; los textos no se repiten. Hoy hay 20 líneas definidas (NXB, NB1-DC, NXL, NL1, NB4LE-AFD, NXHB, NZK1, NXM, NXC, RT36, RT28, NXR, NF2, NH40, NXA, NJR2, NQ1, NVF2L, NWC6, DDSU/DTSU), unos 517 de 1227 SKU. Los demás códigos no muestran el botón.

**A revisar (ocultas, sin botón):** NL210, NXMS, NXZ, NS2, NP8 y NXJ tienen un error o una duda en el PDF (diagrama que no coincide con los códigos reales o significado inferido). Están definidas con `review: true` y `explainCode(sku, { review: true })` las devuelve, pero la card no muestra el botón hasta que el equipo las confirme (unos 73 SKU). Sin diagrama en el PDF, y por eso sin definir: NXMLE, NXB-125 en su rango de corriente (el código sí se explica), ND, ND3, NXCC, BAGB y los accesorios (AX, AL, SHT, UVT, ERH, FCP…).

**TODO (equipo):** los textos son **provisorios**, salen del PDF de la lista de precios (sept. 2026), que tiene errores conocidos (NL210, ND, NXMS, NXB-125). Hay que revisarlos y decidir dónde viven las definiciones (archivo del repo ahora; Typesense con el campo `serie` cargado después). El PDF no se sube al repo (trae precios).
