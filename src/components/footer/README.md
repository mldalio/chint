# chint-footer

Figma: [footer · 414:1837](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=414-1837) · Ficha: [doc/footer](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1478-5291) (página 00 Documentación)

> Footer global. Usar la variante según breakpoint y estirar a ancho completo (Fill). Desktop sirve para 1440, 1920 y 2560.
> — descripción del componente en Figma

```html
<chint-footer home-href="/">
  <p slot="description">Representante oficial de CHINT en Argentina. Soluciones de protección y control eléctrico para la industria y la construcción.</p>
  <a slot="phone" href="tel:08102222882">0810-222-2882</a>
  <div slot="column">
    <p>Productos</p>
    <a href="/productos/riel-din">Riel DIN</a>
    <a href="/productos">Ver todas las categorías</a>
  </div>
  <div slot="column">
    <p>Redes</p>
    <a href="https://instagram.com/…" target="_blank" data-chint-icon="social-instagram">Instagram</a>
  </div>
  <p slot="bottom">© 2026 CHINT Argentina. Todos los derechos reservados.</p>
  <p slot="bottom">Representante exclusivo: Coresa Group</p>
</chint-footer>
```

## Contenido

El texto queda en el HTML (indexable) y el componente lo dibuja con sus estilos. Si una parte no llega, no se muestra.

| Qué | Dónde | Notas |
| --- | --- | --- |
| Descripción | `<p slot="description">` | `role/body`. |
| Teléfono | `<a slot="phone">` | `role/body-strong`, link `tel:`. |
| Columnas | `<div slot="column">` | El primer elemento que no es link es el título (`role/body-strong`); cada `<a>` es un link (`role/body`). Cantidad libre. |
| Íconos de redes | `data-chint-icon` en el `<a>` | `social-instagram`, `social-youtube`, `social-linkedin`, `social-facebook` (`icon/md`, `color/icon/inverse`). |
| Barra inferior | `<p slot="bottom">` | `role/body-sm`. |

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Size | — | Desktop · Tablet · Mobile | Media query: Desktop desde 1024 (marca y columnas en fila), Tablet de 768 a 1023 (marca arriba, columnas en fila), Mobile (todo apilado). Desde 2026-12-28 en `em` (48em · 64em): con la fuente del navegador agrandada pasa antes a Tablet o Mobile. |
| — | `home-href` | URL | Destino del logo. Por defecto `/`. |
| — | `nav-label` | texto | Nombre del `<nav>` de las columnas. Por defecto «Pie de página». |

## Tokens

- Descripción con ancho máximo `layout/measure`.
- Fondo `color/bg/inverse`, texto `color/text/inverse`, íconos `color/icon/inverse`. Logo Tone On dark.
- Padding `space/padding/4xl` arriba, `space/padding/xl-2xl` abajo y `layout/gutter` a los lados; ancho máximo `layout/max-width`. Gap `space/gap/3xl` (fila principal → barra inferior, y marca → columnas en Tablet y Mobile).
- Columnas con gap `space/gap/5xl` y padding lateral `space/padding/lg` en Desktop; dentro de cada columna, gap `space/gap/md`; ícono + texto con `space/gap/sm`.
- Barra inferior: borde superior `border/default` en `color/border/subtle`, padding `space/padding/lg`, gap `space/gap/sm`.

## Pendientes (TODO)

- Diseño: en Mobile el footer usa el logo lg; la descripción del logo pide md para Mobile. Se deja lg, como en el footer.
- Diseño: links sin estado Hover en Figma.
- Equipo: URLs de las redes.
