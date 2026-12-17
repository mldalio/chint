# bento-categories

`<chint-bento-categories>` — categorías de la home en formato bento, dirección «gris con toque azul».

- **Figma:** sin nodo (exploración del 2026-12-16 en `demo/explorar/home-cards.html`, `TODO` diseño: dibujar el set).
- Card en `bg/subtle` (mismo gris que las cards de familia de Descargas), sin borde, con un degradé de `bg/brand-subtle` al 70 % que sale de la zona vacía de cada card.
- Circuito fino (`border/brand-soft`) que esquiva el título; con hover o foco corren pulsos en `bg/indigo` (con `prefers-reduced-motion`, no).
- Imagen: collage fijo de 3 productos de la base por categoría: es la imagen definitiva (`collage` de `src/data/familias.js`, hoy en `demo/fixtures/collages-categorias.json`; se arma con `demo/explorar/collage-tool`). Sin collage usa `image`. El producto va entero, nunca cortado, y no se mueve.
- Título `role/heading-3` en todos los anchos (24 en Desktop y Wide, 20 en Mobile; antes 20 hasta Desktop), cantidad `role/body` en `text/tertiary` (como Descargas). Título como `<p>` (los encabezados los escribe la página).
- Flecha: cuadrado `size/thumbnail-sm`, `radius/md`, `bg/page` con `arrow-up-right` `icon/md` en `icon/brand`; con hover o foco, `bg/brand` y flecha blanca. Toda la card es el link del título.
- Cantidad por ancho del contenedor (container query): 4 en celular, 5 en tablet, 4 en laptop (≥ 900), 5 en desktop (≥ 1300), 6 en wide (≥ 1600).
- Orden por defecto: Riel DIN, Interruptor caja moldeada, Comando motor, Medición, Seccionador y conmutador, Factor de potencia. `TODO` (equipo): confirmar.

| Atributo | Valores |
| --- | --- |
| `featured` | slugs de categorías en orden (separados por espacio o coma), opcional |
| `variant` | `degrade` (por defecto) · `nodos` · `producto` · `flecha` | EXPLORACIÓN 2026-12-17 del toque azul. `degrade`: la de hoy. `nodos`: gris plano, pads azules en el circuito y hover `bg/brand` como Descargas. `producto`: pistas que nacen del producto con un pad azul. `flecha`: gris plano y flecha `bg/brand`. En la demo de Home se cambia con las pestañas de abajo o `?bento=`. `TODO` (equipo): elegir una y borrar las demás |
