# world-map

`<chint-world-map>` — mapa interactivo de la presencia de CHINT en el mundo, en «Sobre CHINT» de 01 Home.

- **Figma:** sin nodo. Prueba del 2026-12-23, pedido del equipo (referencia: mapa de regiones de CHINT con anillos y conexiones). `TODO` (diseño): dibujar el set.
- Mapa de puntos centrado en el Pacífico (Europa a la izquierda, América a la derecha): grilla de 2,5° generada desde Natural Earth 110m land (dominio público), dibujada como un solo trazo punteado en `border/strong`, sin fondo propio (va sobre el fondo de la sección).
- Cinco regiones (Europa · África y Medio Oriente · Asia Pacífico · Norteamérica · Sudamérica), cada una con halo `bg/accent`, anillo `border/brand` con dos tramos `bg/brand` que giran, anillo punteado exterior y un punto por país. Curvas `bg/accent` conectan las regiones.
- **Interacción:** mouse sobre una región (o toque): la región se destaca (puntos llenos, nombres de los países sobre el mapa, conexiones en `border/brand` con flujo animado). Sin interacción, recorre las regiones cada 4 s mientras está a la vista; se pausa mientras el mouse está sobre el mapa. Empieza en Sudamérica.
- **Argentina · Coresa Group:** punto más grande con doble pulso. Cuando Sudamérica está destacada (recorrido, mouse sobre la región o sobre la etiqueta), se despliega hacia abajo desde el punto una etiqueta sutil: `bg/page`, borde `border/subtle`, `radius/sm`, `elevation/card`; «Argentina» `role/label-lg-strong` y «Coresa Group», link a https://coresagroup.com/ (pestaña nueva) en `text/link`, + «Representante exclusivo» en `text/tertiary` (en Mobile, una línea «Argentina · Coresa Group»). Cerrada no se ve; con el teclado, el link se puede enfocar siempre y la etiqueta se abre con el foco.
- **Accesibilidad:** el mapa es decorativo (`aria-hidden`), salvo el link a Coresa Group; un párrafo oculto a la vista resume regiones, países y Coresa Group para lectores de pantalla. Con `prefers-reduced-motion`, sin giro, pulso, flujo ni recorrido automático.
- En 01 Home va al costado del texto (mitad del ancho desde 1200 px; abajo por debajo de ese ancho).
- **Mobile:** el mapa se achica y los nombres de los países no se muestran (quedan ilegibles); queda el globo de Argentina.
- Europa va en posiciones esquemáticas: en escala real sus países quedan encimados.

Sin atributos ni slots: tierra, regiones y países están en `world-data.js`. `TODO` (equipo): confirmar la lista de regiones y países (hoy la de la referencia) y pasarla a datos.

```html
<chint-world-map slot="about-map"></chint-world-map>
```
