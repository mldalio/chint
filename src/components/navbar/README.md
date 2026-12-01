# chint-navbar

Figma: [navbar · 395:147](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=395-147) · Mega menú y drawer: [02 Mega menu · 648:374](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=648-374) · Ficha: [doc/navbar](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1476-6274) (página 00 Documentación)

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
| Familias y subfamilias | `src/data/familias.js` (`getMenuFamilies`) | Nivel 1 = Macro_Familia, Nivel 2 = Familia, con cantidad de productos e imagen. |

## Props y API

| En código | Valores | Notas |
| --- | --- | --- |
| `home-href` | URL | Destino del logo. Por defecto `/`. |
| `openMega()` · `closeMega()` | | Mega menú (Desktop). |
| `openDrawer()` · `closeDrawer()` | | Drawer (Mobile y Tablet). |
| evento `chint:search` | | Al tocar Buscar. Lo escucha el buscador (`TODO`: componente search sin construir). |

Size de Figma no es una prop: Desktop ≥ 1024 px (media query); por debajo, la variante Tablet/Mobile.

## Comportamiento

- **Fijo arriba:** la barra es `position: fixed` y el host reserva `layout/navbar-height` en la página, así funciona aunque Webflow lo envuelva en un Code Embed (un `sticky` quedaría atrapado en ese contenedor). Ningún contenedor del navbar en Webflow puede tener `transform`, `filter` ni `contain` (cambian la referencia de `fixed`). Los anclas de la página quedan debajo de la barra: en Webflow conviene `scroll-padding-top` en el `html` del proyecto (no lo pone el componente).
- **Mega menú:** clic o Enter en Productos lo abre y lo cierra (`aria-expanded`). Esc, clic afuera o salir con Tab lo cierran. Pasar el puntero o el foco por una familia la selecciona (menu/family Selected) y muestra sus subfamilias (card/family sm, Layout Leading) en el área `color/bg/subtle`, que sigue a sangre hasta el borde derecho.
- **Drawer:** `<dialog>` con `showModal()` a pantalla completa, con su propia barra (logo, buscar y cerrar). Nivel 0: ítems (menu/primary Mobile) y pie. Nivel 1: familias (menu/family Mobile). Nivel 2: subfamilias (card/family sm, Layout Trailing; dos columnas en Tablet). Volver (button/icon Secondary sm) y «Ver todo» (button Tertiary md) en cada nivel. El foco va al botón Volver al cambiar de nivel. Esc lo cierra.
- Imagen de una subfamilia que no carga: se quita y la card queda sin recuadro.

## Tokens

- Barra: `color/bg/page`, borde inferior `border/default` en `color/border/subtle`. Alto 80: padding `space/padding/md` arriba y `md − border/default` abajo + button/icon md. Padding lateral `layout/gutter` (Mobile `space/padding/md`), ancho máximo `layout/max-width`. Menú con gap `space/gap/lg`; menú → Buscar `space/gap/xl-2xl`. Alto total = `layout/navbar-height` (80).
- Mega menú: columna de familias `size/menu-column`, padding `space/padding/xl-2xl`, gap `space/gap/sm`; área `color/bg/subtle` con padding `space/padding/xl-2xl`, gap `space/gap/lg`; título `role/body-xl-strong`; grilla `repeat(auto-fill, minmax(layout/card-min-wide, 1fr))` con gap `space/gap/sm-md` (3 columnas en 1440, 4 desde 1920).
- Drawer: cuerpo `color/bg/subtle` con padding `space/padding/md` (Tablet `space/padding/xl`), lista con gap `space/gap/sm`; barra de nivel `color/bg/page`; pie `color/bg/page` con gap `space/gap/lg`.
- Capa 4 (barra y mega menú); el drawer va en el top layer.

## Pendientes (TODO)

- Diseño: el padding lateral de 24 del drawer en Tablet se aproxima con `space/padding/xl` (fluido, unos 27 a 768).
- Redes del pie del drawer: faltan las URL (y los SVG en `src/base/icons.js`). No se muestran.
- Buscador: Buscar emite `chint:search`; falta el componente search.
- Datos: nombres visibles y orden de familias en `src/data/nombres-familias.json` (provisorio); AUTOMATISMO, CARGADOR DE AUTO ELECTRICO y las familias sin nombre en Figma se ven con el código de la base. Imagen de familia = foto del primer producto (provisorio).
