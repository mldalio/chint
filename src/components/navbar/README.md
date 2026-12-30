# chint-navbar

Figma: [navbar · 395:147](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=395-147) · Mega menú y drawer: [02 Mega menu · 648:374](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=648-374) · Buscador: [Buscador general · 406:1261](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=406-1261) · Ficha: [doc/navbar](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1476-6274) (página 00 Documentación)

> Barra de navegación principal del sitio. Size define el breakpoint: Desktop 1440, Desktop XL 1920, Wide 2560, Tablet 768 y Mobile 390 (en tablet/mobile, button/icon para buscar y menú hamburguesa). En código: <header> con <nav aria-label="Principal">.
> — descripción del componente en Figma

```html
<chint-navbar home-href="/">
  <a slot="links" href="/productos" data-chint-menu="products">Productos</a>
  <a slot="links" href="/descargas">Descargas</a>
  <a slot="links" href="/blog">Blog</a>
  <a slot="links" href="/nosotros">Nosotros</a>
  <a slot="links" href="/contacto">Contacto</a>
  <a slot="cta" href="/contacto">Consultar con un asesor</a>
  <span slot="legal">Representante exclusivo: Coresa Group</span>
</chint-navbar>
```

## Contenido

| Qué | Dónde | Notas |
| --- | --- | --- |
| Ítems del menú | `<a slot="links">` | Quedan en el HTML (indexables). El componente arma con ellos los menu/primary de la barra y del drawer. |
| Productos | `data-chint-menu="products"` en su link | En Desktop abre el mega menú; en el drawer, el Nivel 1. Su `href` es el «Ver todo» del Nivel 1. |
| Página actual | `aria-current="page"` en el link, o la ruta de la página | Marca el ítem como Current page. |
| Botón del drawer | `<a slot="cta">` | button Primary md a todo el ancho. Sin él, no se muestra. |
| Texto del pie del drawer | `slot="legal"` | `role/body-sm` en `color/text/secondary`. |
| Familias y subfamilias | `src/data/familias.js` (`getMenuFamilies`) | Nivel 1 = Macro_Familia, Nivel 2 = Familia, con cantidad de productos e imagen. Salen de `menu-familias.json` (en el bundle); no esperan a Typesense. |
| Sugerencias del buscador | `src/data/buscar.js` (`searchProducts`) | Hasta 4 productos por búsqueda, con la meta «familia · subfamilia · datos». |

## Props y API

| En código | Valores | Notas |
| --- | --- | --- |
| `home-href` | URL | Destino del logo. Por defecto `/`. |
| `openMega()` · `closeMega()` | | Mega menú (Desktop). |
| `openDrawer()` · `closeDrawer()` | | Drawer (Mobile y Tablet). |
| `results-href` | URL con `{query}` | Página de resultados («Ver todos» y Enter en la barra). Por defecto `/productos?q={query}` (`TODO`, docs/urls.md). |
| `product-href` | URL con `{slug}` | Ficha de cada sugerencia. Por defecto `/productos/{slug}` (`TODO`, docs/urls.md). |
| `openSearch()` · `closeSearch()` | | Panel de búsqueda (todas las medidas). |
| evento `chint:search` | | Al tocar Buscar, antes de abrir el panel. Cancelable: con `preventDefault()` el panel no se abre (la página puede usar su propio buscador). |

Size de Figma no es una prop: Desktop ≥ 1024 px (media query); por debajo, la variante Tablet/Mobile. Desde 2026-12-28 los breakpoints están en `em` (48em · 64em = 768 · 1024 con fuente de 16): si la persona agranda la fuente del navegador, pasa antes a la variante Tablet/Mobile en lugar de desbordarse. Las cards del mega menú se arman la primera vez que se abre. Al desplazar, la barra compacta se marca con `data-chint-compact` en el host (antes `data-compact`, sin prefijo).

## Comportamiento

- **Fijo arriba:** la barra es `position: fixed` y el host reserva `layout/navbar-height` en la página, así funciona aunque Webflow lo envuelva en un Code Embed (un `sticky` quedaría atrapado en ese contenedor).
- **Compacto al desplazar (prueba 2026-12-22, sin Figma):** apenas la página baja del tope, la barra pasa de 80 a 64, el logo Desktop de `lg` a `md` y los ítems de `role/body-lg` a `role/body`. Al volver arriba recupera el tamaño de Figma. El mega menú y el buscador siguen el alto nuevo. Ningún contenedor del navbar en Webflow puede tener `transform`, `filter` ni `contain` (cambian la referencia de `fixed`). Los anclas de la página quedan debajo de la barra: en Webflow conviene `scroll-padding-top` en el `html` del proyecto (no lo pone el componente).
- **Mega menú:** clic o Enter en Productos lo abre y lo cierra (`aria-expanded`). Esc, clic afuera o salir con Tab lo cierran. Pasar el puntero o el foco por una familia la selecciona (menu/family Selected) y muestra sus subfamilias (card/family sm, Layout Leading) en el área `color/bg/subtle`, que sigue a sangre hasta el borde derecho. La columna de categorías no scrollea: el alto del panel lo marca esa lista, más bajo que antes para no llegar al pie de la pantalla (2026-12-21). Las cards sí scrollean, sin barra: un degradé en el borde indica que queda contenido arriba o abajo. Contraste 2026-12-21: el área vuelve a `bg/subtle` (Figma; el 2026-12-18 había pasado a `bg/soft`), la barra lleva borde `border/default` y las familias tienen más aire.
- **Mega menú · teclado y táctil (2026-12-30):** Tab va de Productos a la familia elegida, de ahí a sus subfamilias y después a Descargas. Flechas, Inicio y Fin recorren las familias; → o Enter entra a las subfamilias; ← o Esc vuelve. Con mouse, clic en una familia navega; con el dedo, el toque la elige y se entra con «Ver todo». Con el menú abierto la página de atrás no se desplaza.
- **Drawer:** `<dialog>` con `showModal()` a pantalla completa, con su propia barra (logo, buscar y cerrar). Menú, Buscar y Cerrar son button/icon Primary md (2026-12-18: todos azules). Nivel 0: ítems (menu/primary Mobile) y pie. Nivel 1: familias (menu/family Mobile). Nivel 2: subfamilias (card/family sm, Layout Trailing; dos columnas en Tablet). Volver (button/icon Secondary sm) y «Ver todo» (button Tertiary md) en cada nivel. El foco va al botón Volver al cambiar de nivel. Esc lo cierra.
- **Buscar** (flujo Buscador general, 406:1261): la lupa (button/icon Primary md con `aria-controls` y `open`) abre y cierra un panel debajo de la barra, en todas las medidas; en el drawer, la lupa lo cierra y abre el panel. El panel tiene [search/bar](../search-bar/README.md) (Horizontal desde 768, Compact con «Código o modelo» en Mobile) con el foco, y al escribir muestra hasta 4 [search/suggestion](../search-suggestion/README.md) (md en Desktop, sm por debajo) y el enlace [search](../search/README.md) «Ver todos los resultados para “…”». Si la respuesta tarda más de 300 ms, 3 sugerencias Loading. Sin resultados: «No encontramos productos para “…”. Probá con otro código o modelo.» (región `aria-live`) y sin enlace a resultados. ↑↓ pasan el foco de la barra a las sugerencias y entre ellas (↑ en la primera vuelve a la barra); Enter abre la ficha. Enter en la barra va a la página de resultados (`chint:search-submit`, cancelable). Esc, clic afuera, la lupa o abrir el mega menú lo cierran.
- Imagen de una subfamilia que no carga: se quita y la card queda sin recuadro.

## Tokens

- Barra: `color/bg/page`, borde inferior `border/default` en `color/border/default` (2026-12-21; antes `border/subtle`) y sombra `elevation/card`. Alto 80: padding `space/padding/md` arriba y `md − border/default` abajo + button/icon md. Padding lateral `layout/gutter` (Mobile `space/padding/md`), ancho máximo `layout/max-width`. Menú con gap `space/gap/lg`; menú → Buscar `space/gap/xl-2xl`. Alto total = `layout/navbar-height` (80).
- Mega menú: columna de familias `size/menu-column`, padding vertical `space/padding/xl-2xl`, gap `space/gap/sm`; área `color/bg/subtle` con padding `space/padding/2xl` · `xl-2xl`, gap `space/gap/lg`; título `role/body-xl-strong`; grilla `repeat(auto-fill, minmax(layout/card-min-wide, 1fr))` con gap `space/gap/sm-md` (3 columnas en 1440, 4 desde 1920). Tope de alto: pantalla − `layout/navbar-height`. En pantallas de hasta 800 de alto, gap `space/gap/xs` y padding `space/padding/xl` para que la lista entre sin scroll.
- Drawer: cuerpo `color/bg/subtle` con padding `space/padding/md` (Tablet `space/padding/xl`), lista con gap `space/gap/sm`; barra de nivel `color/bg/page`; pie `color/bg/page` con gap `space/gap/lg`.
- Panel de búsqueda: `color/bg/page` con `elevation/overlay`, ancho `layout/max-width` con `layout/gutter`, padding `space/padding/xl` arriba y `space/padding/xl-2xl` abajo, gap `space/gap/sm-md` (barra → sugerencias), `space/gap/md` (sugerencias → enlace) y `space/gap/xs` entre sugerencias. Alto máximo: la pantalla menos `layout/navbar-height`, con scroll propio.
- Capa 4 (barra, mega menú y panel de búsqueda); el drawer va en el top layer.

## Pendientes (TODO)

- Diseño: el padding lateral de 24 del drawer en Tablet se aproxima con `space/padding/xl` (fluido, unos 27 a 768).
- Redes del pie del drawer: faltan las URL (y los SVG en `src/base/icons.js`). No se muestran.
- Buscador: URL de la página de resultados. Sin búsquedas frecuentes en el estado 1 hasta que haya datos (decisión 2026-12-01).
- Datos: nombres visibles y orden de familias en `src/data/nombres-familias.json` (provisorio); AUTOMATISMO, CARGADOR DE AUTO ELECTRICO y las familias sin nombre en Figma se ven con el código de la base. Imagen de familia = foto del primer producto (provisorio).

**Prueba 2026-12-29 · `overlay`:** atributo de presencia. Desde 1024, la barra flota sobre la portada (cápsula translúcida, logo lg blanco (`tone="on-dark"`; al desplazar, azul, sin cambiar de tamaño) sin recuadro, ítems al centro y lupa a la derecha) y el host no reserva alto. Los ítems pasan a menu/primary `tone="on-dark"` y Buscar a button/icon Tertiary `tone="on-dark"`. Por debajo de 1024, la barra de siempre. Ver `docs/decisiones.md`.

**Prueba 2026-12-29 · mega menú en lista:** las subfamilias del mega menú (Desktop) van en filas con miniatura de 56, nombre, cantidad y flecha, en vez de card/family. La fila vive dentro del navbar (sin componente propio). El drawer sigue con card/family. Ver `docs/decisiones.md`.

**Prueba 2026-12-29 · `overlay="light"`:** la misma cápsula para páginas sin portada (04 Productos): arranca blanca (como la Home al desplazar) y el host reserva el alto de la barra. Con el mega menú o el buscador abiertos pasa al aspecto translúcido.
