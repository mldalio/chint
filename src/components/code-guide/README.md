# chint-code-guide

**Sin nodo en Figma** (TODO diseño: dibujarlo en 00 Componentes). Prototipo aprobado en la exploración del 2026-12-15.

Panel «Cómo leer este código»: muestra el código (SKU) de un producto partido en segmentos y el significado de cada uno. Desktop: popover a un costado de la card (a la derecha si entra, si no a la izquierda, debajo o arriba). Mobile (≤ 767 px): hoja inferior con handle. Lo abre `<chint-products-page>` al tocar el botón de información de una `<chint-card-product show-code-info>`.

```js
guide.show('NXR-630 315A-630A', buttonEl, cardEl); // false si el código no tiene definición
guide.close();
```

| Parte | Notas |
| --- | --- |
| Código | `role/body-lg-strong` en `text/brand`, segmentos separados por `border/default`; el segmento activo se subraya. |
| Lista | Una fila por segmento: pastilla `bg/subtle` (`bg/brand-subtle` al activarse), nombre `role/label-strong`, significado `role/body-sm` en `text/secondary`. Hover o toque resaltan el segmento en el código y en la lista. |
| Panel | `bg/page`, borde `border/subtle`, `radius/xl`, `elevation/overlay`; capa top layer (`popover="manual"`). Cierra con Esc, clic afuera, la X, redimensionar o (Desktop) desplazar. |

**Datos:** `src/data/nomenclatura.js` (`explainCode(sku)`): una definición por línea de producto (NXB, NXL, NXC, NXM, RT y NXR, hoy unos 320 de 1227 SKU). Los demás códigos no muestran el botón.

**TODO (equipo):** los textos son **provisorios**, salen del PDF de la lista de precios (sept. 2026), que tiene errores conocidos (NL210, ND, NXMS, NXB-125). Hay que revisarlos y decidir dónde viven las definiciones (archivo del repo ahora; Typesense con el campo `serie` cargado después). El PDF no se sube al repo (trae precios).
