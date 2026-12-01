# chint-section-related-products

Figma: [section/related-products · 1311:14102](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1311-14102) · Ficha: [doc/section-related-products](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1494-5753) (página 00 Documentación)

> Sección "Productos relacionados" de la ficha: encabezado, carrusel de card/product y paginación. Size=Desktop para 1440; Desktop XL para 1920 y 2560 (el contenido se centra con ancho máximo de 1792); Tablet para 768; Mobile para 390. Las cards están dentro de Track: editar textos e imágenes desde la instancia. En la ficha va siempre entre el contenido de la pestaña y el footer.
> — descripción del componente en Figma

```html
<chint-section-related-products href="/productos/comando-motor/contactores" show-link>
  <h2 slot="title">Productos relacionados</h2>
  <chint-card-product href="/productos/nxc-25-220v-50-60hz" show-copy-code>…</chint-card-product>
  …
</chint-section-related-products>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Size (Desktop · Desktop XL · Tablet · Mobile) | — | — | Media queries: 5 cards por página (Desktop), 3 (768–1023), 1 (≤ 767). Desde 1920 el contenido se centra con `layout/max-width`. |
| section/heading · Title | slot `title` | `<h2>` de la página | Se pasa a `<chint-section-heading>`. |
| section/heading · Link · Show link | slot `link`, `show-link`, `href`, `target` | | Por defecto «Ver todos». |
| Track | hijos | `<chint-card-product>` (Layout Desktop) | Cantidad libre. Cada card recibe `role="listitem"`. |

## Comportamiento

- El track es un contenedor con scroll horizontal y `scroll-snap`: se mueve con las flechas, los puntos, el dedo, la rueda o el teclado.
- Flechas y puntos paginan de a una página (5, 3 o 1 cards). La flecha del extremo queda `disabled`. Con una sola página no se muestran flechas ni puntos.
- Con `prefers-reduced-motion: reduce` el desplazamiento es instantáneo.

## Tokens

- Banda `color/bg/subtle`, padding lateral `layout/gutter`, ancho máximo `layout/max-width`.
- Cards y flechas separadas por `space/gap/md`; puntos por `space/gap/sm`.

## Pendientes (TODO)

- Padding vertical `space/section/padding-top` y `-bottom` (24 → 48), el mismo ritmo que el resumen y el panel de pestaña. En Figma, valores fijos 48 · 32 · 24 sin variable enlazada.
- Separación entre encabezado y carrusel: 32 fijo sin variable; se usa `space/gap/xl` (24 en Mobile).
- En Figma Desktop los puntos quedan fuera del frame (posición absoluta); en código van debajo del carrusel, como en Tablet y Mobile.
- carousel/arrow no tiene estado Disabled en Figma (DESIGN.md §12).
