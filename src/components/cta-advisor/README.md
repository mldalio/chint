# chint-cta-advisor

Figma: [cta/advisor · 1246:3654](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1246-3654) (00 Componentes · Componentes — Blog)

> CTA de asesoría técnica para la sidebar del artículo (fondo oscuro). El botón es una instancia expuesta.
> — descripción del componente en Figma

```html
<chint-cta-advisor>
  <h2 slot="title">¿Necesitas asesoría técnica?</h2>
  <p slot="text">Nuestro equipo te ayuda a seleccionar los componentes CHINT adecuados para tu tablero.</p>
  <chint-button slot="action" tone="on-dark" href="/contacto" show-right-icon>Consultar con un asesor</chint-button>
</chint-cta-advisor>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Title | slot `title` | encabezado de la página | El nivel lo elige la página. |
| Text | slot `text` | texto | |
| Button (instancia expuesta) | slot `action` | `<chint-button tone="on-dark">` | En Figma: blanco con texto de marca y flecha = button Primary On dark md. |

## Tokens

- Caja `color/bg/brand-pressed`, gap `space/gap/md`, padding `space/padding/xl-2xl` · `space/padding/lg`, `radius/xl`.
- Título `role/body-xl-strong` y texto `role/body-sm`, ambos en `color/text/inverse`.

## Pendientes (TODO)

- Padding 32 · 24 y radio 20 escritos a mano en Figma; texto en #dbdbdb (se usa `color/text/inverse`).
