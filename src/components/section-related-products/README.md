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
| Size (Desktop · Desktop XL · Tablet · Mobile) | — | — | Media queries: 5 cards por página (Desktop), 3 (768–1023), 1 (≤ 767). Cuando la pantalla supera `layout/max-width` (1440) más los dos `layout/gutter`, el contenido se centra. Puntos a 24 de centro a centro (`space/gap/md`, WCAG 2.5.8); en Mobile los puntos bajan de fila si no entran junto a las flechas. Al llegar a un extremo, el foco pasa a la otra flecha antes de deshabilitar la que lo tenía (2026-12-28). |
| section/heading · Title | slot `title` | `<h2>` de la página | Se pasa a `<chint-section-heading>`. |
| section/heading · Link · Show link | slot `link`, `show-link`, `href`, `target` | | Por defecto «Ver todos». |
| — | `controls` | `bottom` · `top` | Dónde van las flechas (2026-12-18). `bottom` (por defecto): esquina inferior derecha, en la fila de los puntos (la ficha, que tiene «Ver todos» arriba). `top`: arriba a la derecha, junto al título (Destacados de 01 Home, sin link). |
| — | `size` | `lg` | Pasa a section/heading. Destacados de 01 Home usa `lg` para igualar el título de las líneas (2026-12-21). |
| — | `autoplay` | presencia | Avanza de página cada 5 s y da la vuelta (2026-12-21, Destacados de 01 Home). Se pausa con hover, foco o pestaña oculta. Con `prefers-reduced-motion` no avanza. TODO: intervalo sin diseño. |
| — | `max-dots` | número | Máximo de puntos (2026-12-29). Con más páginas, el punto activo sale de la posición del scroll y las flechas avanzan lo visible. Lo usa el carrusel de familias de 05 Descargas (3). |
| — | `bleed` | presencia | Exploración (sin nodo en Figma): el carrusel llega a los bordes de la pantalla y la card siguiente asoma. Encabezado y pie conservan el ancho de contenido. |
| Track | hijos | `<chint-card-product>` (Layout Desktop) | Cantidad libre. Cada card recibe `role="listitem"`. |

## Comportamiento

- El track es un contenedor con scroll horizontal y `scroll-snap`: se mueve con las flechas, los puntos, el dedo, la rueda o el teclado.
- Flechas y puntos paginan de a una página (5, 3 o 1 cards). La flecha del extremo queda `disabled`. Con una sola página no se muestran flechas ni puntos.
- Con `prefers-reduced-motion: reduce` el desplazamiento es instantáneo.

## Tokens

- Banda `color/bg/soft` (2026-12-18, antes `bg/subtle`), padding vertical `space/section/sm` (40 → 64), lateral `layout/gutter`, ancho máximo `layout/max-width`.
- Flechas: dos `<chint-button-icon>` Primary md (`arrow-left` · `arrow-right`, como el buscador del navbar) separados por `space/gap/sm`. Cards separadas por `space/gap/md`; puntos por `space/gap/sm`.

## Pendientes (TODO)

- Padding vertical `space/section/sm` (40 → 64) para dar lugar a la fila de flechas; en Figma, valores fijos 48 · 32 · 24 sin variable enlazada.
- Separación entre encabezado y carrusel: 32 fijo sin variable; se usa `space/gap/xl` (24 en Mobile).
- En Figma Desktop los puntos quedan fuera del frame (posición absoluta); en código van debajo del carrusel, como en Tablet y Mobile.
- Flechas en button/icon Primary (antes carousel/arrow a los costados) sin reflejar en Figma.


- `per-page="3"` (con `bleed`): 3 · 2 · 1 cards por página, para cards anchas (Blog de 01 Home, 2026-12-28).
- Slot `header`: un `<chint-section-heading>` de la página en lugar del que arma el componente con `title` y `link`.
