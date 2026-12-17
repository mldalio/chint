# bento-categories

`<chint-bento-categories>` — categorías de la home en formato bento, dirección «gris con toque azul».

- **Figma:** sin nodo (exploración del 2026-12-16 en `demo/explorar/home-cards.html`, `TODO` diseño: dibujar el set).
- Card en `bg/subtle` plano (mismo gris que las cards de familia de Descargas), sin borde. Toque azul «nodos» (elegido el 2026-12-17, en lugar del degradé).
- Un solo circuito para todo el bento (2026-12-17): la red se dibuja sobre la grilla entera y cada card muestra su parte, así las pistas siguen de una card a la otra a través del espacio entre cards. Buses en azul intenso (`bg/brand` al 40 %) que cruzan la grilla de borde a borde, pistas suaves (al 12 %) y grises (`border/default`). Ninguna termina en el aire: los pads (punto `bg/brand` al 50 %) son ramitas de un bus que terminan en la zona libre de la card (1 en las chicas, hasta 2 en las grandes). Esquiva el título. Se rearma si cambia el tamaño.
- Hover: la card pasa a `bg/brand` (como Descargas); título `text/on-brand`, cantidad y circuito en blanco transparente, tren de pulsos blancos a velocidad pareja: fuertes en los buses, tenues en las suaves, ninguno en las grises (con `prefers-reduced-motion`, no). Con foco de teclado corren los pulsos en `bg/indigo`.
- Imagen: collage fijo de 3 productos de la base por categoría: es la imagen definitiva (`collage` de `src/data/familias.js`, hoy en `demo/fixtures/collages-categorias.json`; se arma con `demo/explorar/collage-tool`). Sin collage usa `image`. El producto va entero, nunca cortado, y no se mueve.
- Título `role/heading-3` en todos los anchos (24 en Desktop y Wide, 20 en Mobile; antes 20 hasta Desktop), cantidad `role/body` en `text/tertiary` (como Descargas). Título como `<p>` (los encabezados los escribe la página).
- Sin flecha por ahora (2026-12-17: no hay otro ícono suelto en el sitio). `TODO` (equipo): cómo se indica que es un link en touch, donde no hay hover. Toda la card es el link del título.
- Cantidad por ancho del contenedor (container query): 4 en celular, 5 en tablet, 4 en laptop (≥ 900), 5 en desktop (≥ 1300), 6 en wide (≥ 1600).
- Orden por defecto: Riel DIN, Interruptor caja moldeada, Comando motor, Medición, Seccionador y conmutador, Factor de potencia. `TODO` (equipo): confirmar.

| Atributo | Valores |
| --- | --- |
| `featured` | slugs de categorías en orden (separados por espacio o coma), opcional |
