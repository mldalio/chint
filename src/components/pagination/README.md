# chint-pagination

Figma: [pagination · 1119:3503](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1119-3503) · Ficha: [doc/pagination](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1527-6441) (página 00 Documentación)

> Paginación de resultados. Las instancias de pagination/item están expuestas: cambiá números, estados (Current/Disabled) y apagá “Show label” en Prev/Next para la versión mobile (solo flechas). En una página contenedora, poner la instancia en Fill para que quede centrada.
> — descripción del componente en Figma

Fila de [`<chint-pagination-item>`](../pagination-item/README.md) dentro de `<nav aria-label="Paginación">`.

```html
<!-- Armada por el componente: links -->
<chint-pagination current="1" total="25" href-template="?pagina={page}"></chint-pagination>

<!-- Armada por el componente: botones (el listado cambia de página sin recargar) -->
<chint-pagination current="3" total="25"></chint-pagination>
<script>
  document.querySelector('chint-pagination').addEventListener('chint:page', (e) => cargar(e.detail.page));
</script>

<!-- Manual: los ítems llegan como hijos (como las instancias expuestas de Figma) -->
<chint-pagination>
  <chint-pagination-item type="prev" show-label disabled></chint-pagination-item>
  <chint-pagination-item type="page" current>1</chint-pagination-item>
  <chint-pagination-item type="page" href="?pagina=2">2</chint-pagination-item>
  <chint-pagination-item type="next" show-label href="?pagina=2"></chint-pagination-item>
</chint-pagination>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Instancias de pagination/item | hijos o `total` | — | — | Con `total` el componente arma los ítems; sin `total` muestra los hijos. |
| — | `current` | número | `1` | Página actual (Page con `current`). Se limita a 1…`total`. |
| — | `total` | número | — | Cantidad de páginas. |
| — | `href-template` | URL con `{page}` | — | Con plantilla, cada ítem es un `<a>`; sin ella, un `<button>` y el cambio se avisa con `chint:page`. |
| — | `nav-label` | texto | «Paginación» | `aria-label` del `<nav>`. |
| Show label (Prev/Next) | — |  |  | Encendido en Desktop y Tablet, apagado en Mobile (`max-width: 767px`), como pide la descripción. Solo en el modo armado. |

Páginas visibles: la primera, la última, la actual y sus vecinas; los huecos se marcan con «…» (Ellipsis). Si el hueco es de una sola página, se muestra el número. Ejemplo de Figma: 1 de 25 → Anterior · **1** · 2 · … · 25 · Siguiente.

En Mobile (`max-width: 767px`) no hay vecinas: primera, actual y última (1 · … · **13** · … · 25), para que la fila de ítems de 40 entre en 390 (2026-12-23).

Con botones (sin `href-template`), después de `chint:page` el foco queda en el ítem actual solo si sigue dentro de la paginación: si quien escucha el evento lo llevó a otro lugar (por ejemplo, la grilla de 04 Productos), no se lo quita (2026-12-28).

Anterior queda `disabled` en la primera página y Siguiente en la última.

## Eventos

| Evento | Cuándo | `detail` |
| --- | --- | --- |
| `chint:page` | Al elegir otra página en el modo armado (antes de navegar). Cancelable: `preventDefault()` evita el cambio. | `{ page }` |

## Tokens

- Gap entre ítems `space/gap/sm` (8). Fila centrada que puede pasar a dos líneas si no entra.
- El resto, en [pagination/item](../pagination-item/README.md).

## Pendientes (TODO)

- Mobile sin páginas vecinas (2026-12-23): Figma no muestra ese caso.
