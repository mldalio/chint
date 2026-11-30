# chint-faq-item

Figma: [faq/item · 573:1133](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=573-1133) · Ficha: [doc/faq-item](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1448-4994) (página 00 Documentación)

> Ítem de preguntas frecuentes (Home). Pregunta visible; la respuesta se despliega al abrir. En código: <button aria-expanded> + panel asociado con aria-controls.
> Abierto: el ícono pasa de plus a minus y debajo de la pregunta aparece la respuesta (slot Answer en código: role/body en color/text/secondary, separada space/gap/sm). Pendiente: dibujar la variante abierta.
> — descripción del componente en Figma

```html
<chint-faq-item>
  ¿Hacen envíos a todo el país?
  <p slot="answer">Sí, a través de nuestra red de distribuidores oficiales.</p>
</chint-faq-item>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Question | contenido | texto | |
| — | slot `answer` | HTML | Respuesta. Pedido del equipo: el set no tiene capa de respuesta. |
| — | `open` | booleano | `aria-expanded`; alterna con el clic. Ícono `plus` → `minus`. |
| — | evento `toggle` | `detail.open` | |

- La pregunta es un `<button aria-expanded>` que apunta a la respuesta con `ariaControlsElements` (`src/base/disclosure.js`). La respuesta es una región nombrada por la pregunta.
- Cada ítem abre y cierra solo; si la página quiere que se abra uno a la vez, escucha `toggle`.

## Tokens

- Pregunta `role/body-strong` en `color/text/primary` (hover `color/text/link-hover`), ícono `icon/md` en `color/icon/default`, padding `space/padding/md-lg`, gap `space/gap/md`. Divisor `border/default` en `color/border/default`.
- Respuesta `role/body` en `color/text/secondary`, a `space/gap/sm` de la pregunta.

## Pendientes (TODO)

- Figma: dibujar la variante abierta (hoy el estilo de la respuesta sale de la descripción).
- Sin animación de apertura: no hay tokens de movimiento.
