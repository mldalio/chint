# bento-categories

`<chint-bento-categories>` — categorías de la home en formato bento, dirección «gris con toque azul».

- **Figma:** sin nodo (exploración del 2026-12-16 en `demo/explorar/home-cards.html`, `TODO` diseño: dibujar el set).
- Card en `bg/subtle` plano (mismo gris que las cards de familia de Descargas), sin borde. Toque azul «nodos» (elegido el 2026-12-17, en lugar del degradé).
- Circuito fino en tres tonos: azul intenso (`bg/brand` al 40 %: las pistas que llegan a un pad en la zona vacía y una de cada tres, para llenar los espacios), azul suave (al 12 %) y gris (`border/default`). Esquiva el título. La cantidad de pistas depende del área de la card: 9 en las grandes, 7 en la ancha y 4 o 5 en las chicas (con un solo pad y menos azul intenso), para que las chicas no pesen. Cada pista entra por un borde y sale por otro; hasta 3 por card terminan en un pad: punto chico en `bg/brand` al 50 %, solo en la zona libre.
- Hover: la card pasa a `bg/brand` (como Descargas); título `text/on-brand`, cantidad y circuito en blanco transparente, pulsos blancos (con `prefers-reduced-motion`, no). Con foco de teclado corren los pulsos en `bg/indigo`.
- Imagen: collage fijo de 3 productos de la base por categoría: es la imagen definitiva (`collage` de `src/data/familias.js`, hoy en `demo/fixtures/collages-categorias.json`; se arma con `demo/explorar/collage-tool`). Sin collage usa `image`. El producto va entero, nunca cortado, y no se mueve.
- Título `role/heading-3` en todos los anchos (24 en Desktop y Wide, 20 en Mobile; antes 20 hasta Desktop), cantidad `role/body` en `text/tertiary` (como Descargas). Título como `<p>` (los encabezados los escribe la página).
- Flecha solo en Mobile (`max-width: 767px`): cuadrado `bg/page` de `size/thumbnail-sm`, `radius/md`, con `arrow-up-right` `icon/md` en `icon/brand`, abajo a la izquierda. Ahí no hay hover, así que indica que la card se toca. En Desktop no va (2026-12-17). Toda la card es el link del título.
- Layout (container query, pedido 2026-12-23): Riel DIN, la primera, es la destacada. Desde 1300: alta a la izquierda en dos filas y las otras 6 en 3 columnas × 2 filas (7 en total). De 900 a 1299: Riel DIN arriba a todo el ancho y las 6 en 3 columnas. De 560 a 899: Riel DIN arriba y las 6 en 2 columnas. Celular: 4 apiladas. La séptima (Fusible y base) no tiene collage y usa su imagen: `TODO` (datos) armar su collage.
- Orden por defecto: Riel DIN, Interruptor caja moldeada, Comando motor, Medición, Seccionador y conmutador, Factor de potencia. `TODO` (equipo): confirmar.

| Atributo | Valores |
| --- | --- |
| `featured` | slugs de categorías en orden (separados por espacio o coma), opcional |
