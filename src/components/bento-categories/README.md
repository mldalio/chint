# bento-categories

`<chint-bento-categories>` — «Nuestras líneas destacadas» de 01 Home en formato bento.

- **Figma:** sin nodo (`TODO` diseño: dibujar el set).
- Card `bg/soft` sin borde, `radius/xl`. Nombre `role/heading-3` y cantidad `role/body` en `text/tertiary`, arriba a la izquierda (2026-12-28). Título como `<p>` (los encabezados los escribe la página).
- Dos productos por línea, superpuestos abajo a la derecha; el de atrás va un poco más arriba (más en Riel DIN) y cada uno tiene su reflejo. El alto se compensa según la forma del conjunto, para que las cards chicas pesen parecido.
- Patrón: el punteado del mapa de presencia, muy suave. En las chicas nace en la esquina de abajo a la izquierda con distinto alto y ancho en cada una; en Riel DIN, arriba a la derecha. Sigue al mouse (no con `prefers-reduced-motion`).
- Hover: la card pasa a `bg/brand`; texto y puntos en blanco.
- Imágenes: `pair` de `src/data/familias.js` (hoy `demo/fixtures/pares-categorias.json`, PNG sin fondo en `demo/assets/home/pares/`, se arman con `node demo/explorar/collage-tool/pares.mjs`). Sin `pair` usa `collage` o `image`, sin escalonado. `TODO` (datos): URL definitiva de las fotos.
- Flecha solo en Mobile (`max-width: 767px`), abajo a la izquierda. Toda la card es el link del título.
- Layout (container query): desde 1300, Riel DIN alta a la izquierda y 6 en 3 columnas. De 680 a 1299, Riel DIN alta a la izquierda y 4 en 2 columnas (no se ven las dos últimas). De 560 a 679, Riel DIN arriba y 6 en 2 columnas. Celular: 4 apiladas.
- Orden por defecto: Riel DIN, Interruptor caja moldeada, Comando motor, Medición, Seccionador y conmutador, Factor de potencia y la de más productos. `TODO` (equipo): confirmar.
- `TODO` (diseño): tamaño del título y layout en desktop común, pendiente de revisar.

| Atributo | Valores |
| --- | --- |
| `featured` | slugs de categorías en orden (separados por espacio o coma), opcional |
