# bento-categories

`<chint-bento-categories>` — categorías de la home en formato bento, dirección «gris con toque azul».

- **Figma:** sin nodo (exploración del 2026-12-16 en `demo/explorar/home-cards.html`, `TODO` diseño: dibujar el set).
- Card en `bg/subtle` plano (mismo gris que las cards de familia de Descargas), sin borde. Toque azul «nodos» (elegido el 2026-12-17, en lugar del degradé).
- Circuito fino en dos tonos, muy suave: pistas azules (`bg/brand` al 12 %, las que tienen pad y una de cada tres) y grises (`border/default`). Esquiva el título. Cada pista entra por un borde y sale por otro; 2 por card terminan en un pad: punto chico en `bg/brand` al 45 %, solo en la zona libre.
- Hover: la card pasa a `bg/brand` (como Descargas); título `text/on-brand`, cantidad y circuito en blanco transparente, pulsos blancos (con `prefers-reduced-motion`, no). Con foco de teclado corren los pulsos en `bg/indigo`.
- Imagen: collage fijo de 3 productos de la base por categoría: es la imagen definitiva (`collage` de `src/data/familias.js`, hoy en `demo/fixtures/collages-categorias.json`; se arma con `demo/explorar/collage-tool`). Sin collage usa `image`. El producto va entero, nunca cortado, y no se mueve.
- Título `role/heading-3` en todos los anchos (24 en Desktop y Wide, 20 en Mobile; antes 20 hasta Desktop), cantidad `role/body` en `text/tertiary` (como Descargas). Título como `<p>` (los encabezados los escribe la página).
- Flecha: cuadrado `size/thumbnail-sm`, `radius/md`, `bg/page` con `arrow-up-right` `icon/md` en `icon/brand` (en laptop, 900–1299 de contenedor, `size/thumbnail-xs`, `radius/sm` e `icon/sm`). Con hover queda blanca sobre la card azul; con foco, `bg/brand` y flecha blanca. Toda la card es el link del título.
- Cantidad por ancho del contenedor (container query): 4 en celular, 5 en tablet, 4 en laptop (≥ 900), 5 en desktop (≥ 1300), 6 en wide (≥ 1600).
- Orden por defecto: Riel DIN, Interruptor caja moldeada, Comando motor, Medición, Seccionador y conmutador, Factor de potencia. `TODO` (equipo): confirmar.

| Atributo | Valores |
| --- | --- |
| `featured` | slugs de categorías en orden (separados por espacio o coma), opcional |
