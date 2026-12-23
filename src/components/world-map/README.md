# world-map

`<chint-world-map>` — mapa interactivo de la presencia de CHINT en el mundo, en «Sobre CHINT» de 01 Home.

- **Figma:** sin nodo. Prueba del 2026-12-23, pedido del equipo (referencia: mapa de regiones de CHINT con anillos y conexiones). `TODO` (diseño): dibujar el set.
- Mapa de puntos centrado en el Pacífico (Europa a la izquierda, América a la derecha): grilla de 2,5° generada desde Natural Earth 110m land (dominio público), dibujada como un solo trazo punteado en `border/strong` sobre `bg/subtle`, `radius/xl`.
- Cinco regiones (Europa · África y Medio Oriente · Asia Pacífico · Norteamérica · Sudamérica), cada una con halo `bg/accent`, anillo `border/brand` con dos tramos `bg/brand` que giran, anillo punteado exterior y un punto por país. Curvas `bg/accent` conectan las regiones.
- **Interacción:** mouse sobre una región, toque o botón de la leyenda: la región se destaca (puntos llenos, nombres de los países, conexiones en `border/brand` con flujo animado) y la lista de países debajo cambia. Sin interacción, recorre las regiones cada 4 s mientras está a la vista; se detiene con la primera interacción o foco. Empieza en Sudamérica, con Argentina · Coresa Group destacada (pulso).
- **Accesibilidad:** el mapa es decorativo (`aria-hidden`). La leyenda es un grupo de `<button aria-pressed>` y los países de la región elegida, una lista. Con `prefers-reduced-motion`, sin giro, pulso, flujo ni recorrido automático.
- En 01 Home va al costado del texto (3 de 5 columnas desde 1200 px; abajo por debajo de ese ancho).
- **Mobile:** el mapa se achica y los nombres sobre el mapa se ocultan (quedan en la lista).
- Europa va en posiciones esquemáticas: en escala real sus países quedan encimados.

Sin atributos ni slots: regiones y países están en el componente. `TODO` (equipo): confirmar la lista de regiones y países (hoy la de la referencia) y pasarla a datos.

```html
<chint-world-map slot="about-map"></chint-world-map>
```
