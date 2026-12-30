# chint-cta-contact

Figma: [cta/contact · 1243:8919](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1243-8919) (página 03 Buscador y resultados, sección «Componentes — propuesta (Lau)»: todavía no está en 00 Componentes)

> Bloque de cierre para derivar al usuario a un asesor cuando no encuentra lo que busca. Layout=Horizontal en desktop y tablet; Layout=Vertical en mobile. El botón es una instancia expuesta.
> — descripción del componente en Figma

```html
<chint-cta-contact>
  <h2 slot="title">¿No encontraste lo que buscabas?</h2>
  <p slot="text">Probá con el código del producto o consultá con un asesor técnico.</p>
  <chint-button slot="action" href="/contacto" show-right-icon>Consultar con un asesor</chint-button>
</chint-cta-contact>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Title | slot `title` | `<h2>` (o el nivel que corresponda) | — | Encabezado de la página: el componente no crea su etiqueta. |
| Text | slot `text` | `<p>` | — | |
| Button (instancia expuesta) | slot `action` | `<chint-button>` | — | Primary md con flecha en Figma. En Vertical ocupa todo el ancho. |
| Layout | `layout` | `horizontal` · `vertical` | `horizontal` | En Mobile (≤ 767) siempre Vertical, por media query. `vertical` lo fuerza en cualquier ancho. |

## Tokens

- Card `color/bg/subtle`, gap `space/gap/lg`; textos con gap `space/gap/md`.
- Title `role/heading-3` en `color/text/primary`; Text `role/body-xl` en `color/text/secondary`.

## Dónde se usa

- 03 Buscador y resultados (resultados en 04 Productos) y 05 Descargas (`<chint-downloads-page>`), slot `cta`.

## Pendientes (TODO)

- Figma: pasar el set a 00 Componentes.
- Tokens: padding 40 · 32 y radio de 6 escritos a mano (en código `space/padding/xl-2xl` · `space/padding/xl` y `radius/sm`).
