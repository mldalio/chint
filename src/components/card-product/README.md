# chint-card-product

Figma: [card/product · 1291:14651](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1291-14651) · Ficha: [doc/card-product](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1493-5506) (página 00 Documentación)

> Card de producto. Layout=Desktop: card con borde para grillas. Layout=Mobile: sin borde ni radio, ocupa todo el ancho de la pantalla, botones apilados y una línea divisoria inferior. Pill 1–4: activá las pills que necesitás (máx. 4). Ancho: Fill. Copiar código (icon/copy) va pegado al nombre, a space/gap/sm; con nombres largos, el nombre corta línea y el ícono queda junto a la última línea.
> — descripción del componente en Figma

```html
<chint-card-product href="/productos/nxc-25-220v-50-60hz" show-copy-code show-downloads>
  <img slot="image" src="https://s3.coresagroup.com/CHINT/B2B/925735.png" alt="">
  <chint-tag-feature slot="pills">3P</chint-tag-feature>
  <chint-tag-feature slot="pills">25 A</chint-tag-feature>
  NXC-25 220V 50/60Hz
  <span slot="description">CONTACTOR CHINT NXC-25 - In:25A - 3-POLOS + Aux: 1NA+1NC - Bob: 220VCA</span>
</chint-card-product>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Layout | `layout` | `desktop` · `mobile-1-column` · `mobile-2-columns` | `desktop` | Lo elige el listado (no es un breakpoint). En los carruseles se usa Desktop en todos los anchos. |
| Name | contenido (slot por defecto) | texto | — | Código del producto (`role/body-lg-strong`; `role/body-strong` en 2 columns). |
| Description · Show description | slot `description` | texto | — | Sin contenido, no se muestra. |
| Pill 1–4 · Show pills | slot `pills` | `<chint-tag-feature>` | — | Máximo 3, de atributos (2026-12-23; Figma tiene 4). Sin pills, no se muestra la fila. |
| Show copy code | `show-copy-code` | booleano | **apagado** | En Figma viene activado. Botón «Copiar código» (`aria-label`), copia el nombre y avisa «Copiado» por `role="status"`. |
| Show downloads button | `show-downloads` | booleano | **apagado** | En Figma viene activado. button Secondary «Descargas» (slot `downloads-label`). Emite `chint:downloads`. |
| — | `href` | URL | — | Ficha del producto. «Ver producto» (button Primary, slot `action-label`) es el link; la imagen también lleva a la ficha (2026-12-18), como link redundante fuera del tabulado y oculto a lectores de pantalla. Hover: la foto crece apenas. |
| — | `reserve-pills` | booleano | apagado | Sin pills, la fila queda reservada (una pill invisible) para que los nombres de una misma fila de la grilla queden a la misma altura (2026-12-23). La usa 04 Productos. |
| — | `hide-view` | booleano | **apagado** | Sin «Ver producto» (2026-12-21, Destacados de 01 Home). La imagen queda como link a la ficha, en el tabulado y con el nombre del producto. Si tampoco hay Descargas, no se muestra la fila de acciones. |
| Image | slot `image` | `<img alt="">` | — | Sin imagen se dibuja placeholder/image. |
| — | slot `badge` | texto | — | Chip arriba a la izquierda de la imagen, por ejemplo «Nuevo» (2026-12-23). Va fuera del link de la imagen, así lo leen los lectores de pantalla. Sin contenido, no se muestra. Sin nodo en Figma. |

## Comportamiento

- Botones: `sm` (40) en Desktop y 2 columns; `md` (48) en 1 column, como en Figma.
- «Descargas» emite `chint:downloads`: la página lo escucha y abre [`<chint-modal-product-downloads>`](../modal-product-downloads/README.md) con `getProductDownloads` (`src/data/productos.js`).
- Los textos vienen de los datos: si falta la descripción o las pills, esa parte no se muestra.

## Tokens

- Card: `color/bg/page`, borde `border/default` `color/border/subtle`, `radius/xl`, el nombre (código) es un link a la ficha, como la imagen, con hover en `text/brand`; `elevation/card` en reposo (sombra muy suave, pedido 2026-12-21 de 01 Home, que vuelve a pisar el estilo de línea sin sombra del 2026-12-15; se mantuvo al integrar la rama de Home el 2026-12-28; en 2 columns no se usa); hover de la card: el borde pasa a `color/border/default`, con una transición de 150 ms (2026-12-23; antes, el 2026-12-22, el borde pasaba a `border/brand`; «Cómo leer este SKU» pasó a la ficha). Espaciado parejo (2026-12-23): padding `space/padding/md` en los cuatro lados y gap `space/gap/md` entre imagen, datos y acciones; pills → nombre `space/gap/sm-md`, nombre → descripción `space/gap/sm` (antes padding `xl` · `md` y gap `xl-2xl`).
- Imagen cuadrada sobre un panel `color/bg/soft` (como product/media de la ficha, un tono más claro), padding `space/padding/lg`, `radius/lg` (un escalón menos que la card), foto en `multiply` para fundir su fondo blanco (2026-12-23; antes sin panel, `space/padding/xl-2xl` a los lados y `radius/xs`).
- Chip `badge`: pastilla `color/bg/accent-subtle` con borde interno `color/border/accent` y `role/label-strong` en `color/text/accent`, `radius/full`, padding `space/padding/xs` · `sm-md`, a `space/padding/sm-md` de la esquina del panel (2 columns: `sm`). Se probaron `bg/brand` (se confundía con «Ver producto»), `text/attention` (el rojo resaltaba demasiado) e índigo `bg/highlight`. Pills con `space/gap/xs`. Descripción `role/label-lg` (2 columns `role/label`) en `color/text/secondary`.
- Copiar: `icon/sm` en `color/icon/default`, área de `icon/lg`, pegado al nombre a `space/gap/sm` (en línea: sigue a la última palabra; Figma: Nombre HUG); hecho: `check` en `color/text/success`.
- 2 columns: sin radio, bordes derecho e inferior, padding y gap entre bloques `space/padding/sm-md`, gap interno `space/gap/sm`, panel de imagen con padding `space/padding/sm-md`, botones apilados con `space/gap/sm`.

## Pendientes (TODO)

- Gap entre pills: en Figma usa el primitivo `space/4` (en código `space/gap/xs`).
- 1 column: alto de imagen de 160 sin token (se usa 2 × `size/thumbnail-lg`).
- 2 columns: imagen de 140 sin token, que en Figma desborda el padding de la card; en código toma el ancho disponible.
- La descripción de Figma dice que Layout=Mobile va sin borde ni radio, pero la variante Mobile · 1 column tiene borde y radio. Se siguió la variante.
- Borde del button Secondary en Figma: hex #50C8FF (es el inicio de `gradient/brand-vertical`); se usa el button Secondary tal cual.
- Hover de la card (borde `border/default` + `elevation/card`): no está en Figma. 2 columns no lo lleva (grilla con divisores).
- Panel `bg/soft` de la imagen, espaciado parejo y chip `badge` (2026-12-23): no están en Figma. Falta el dato de la base que diga qué producto es nuevo; hoy ninguna página lo usa.
