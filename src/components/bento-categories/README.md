# bento-categories

`<chint-bento-categories>` — categorías de la home en formato bento (6 cards).

- **Figma:** sin nodo (exploración del 2026-12-15, `TODO` diseño: dibujar el set). Ícono propio: `<chint-icon-glass>` (tampoco está en Figma).
- Cards con degradé gris, sin borde; el patrón de fondo (rail, grid, circuit, rings, lines, hex) es muy sutil y depende del producto. La imagen del producto no se mueve.
- Datos de `src/data/familias.js`. Las 4 primeras son fijas (Riel DIN, Interruptor caja moldeada, Cargador de auto eléctrico, Comando motor); las 2 restantes salen de `featured` (slugs separados por coma) o, sin ese atributo, de las categorías con imagen con más productos. `TODO` (equipo): confirmar cuáles son «las más importantes».
- Sin card «Todas las categorías»: el enlace «Ver todos» está en el section/heading de la home.
- Título como `<p>` (los encabezados los escribe la página).

| Atributo | Valores |
| --- | --- |
| `featured` | slugs de categorías, opcional |
