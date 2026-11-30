# chint-list-check-item

Figma: [list/check-item · 761:177](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=761-177) · Ficha: [doc/list-check-item](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1441-4911) (página 00 Documentación)

> Ítem de lista con check verde. El ✓ es decorativo: en código va en un <ul> con aria-hidden en el ícono.
> — descripción del componente en Figma

```html
<ul role="list" class="…">
  <chint-list-check-item>Encaja en 2 contactores: NXC-25 y NXC-32, del rango 25-38A.</chint-list-check-item>
</ul>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Text | contenido | texto | |

- El host tiene `role="listitem"`: la página lo pone dentro de un `<ul role="list">` (el `role` explícito hace que la lista acepte ítems que no son `<li>`). El estilo de la lista (sin viñetas, separación) lo pone la página.

## Tokens

- ✓ en `role/body` y `color/text/success` (`aria-hidden`); texto `role/body` en `color/text/secondary`; gap `space/gap/sm`.

## Pendientes (TODO)

- Ninguno. (El ✓ es un carácter de texto en Figma, no un ícono de Lucide: se respeta.)
