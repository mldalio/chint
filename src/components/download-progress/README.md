# `<chint-download-progress>`

Sin nodo en Figma (pedido del 2026-12-30). Aviso de una descarga que tarda: qué se baja, cuánto falta y cómo cancelarla. No bloquea la página. Lo usa `<chint-downloads-page>` para el ZIP de «Descargar todo».

```html
<chint-download-progress open state="working" value="12" max="42">Fichas técnicas - Riel DIN.zip</chint-download-progress>
```

| Atributo | Valores | Qué hace |
| --- | --- | --- |
| `open` | presencia | Muestra el aviso. Cerrado, queda solo la región viva |
| `state` | `working` · `done` · `canceled` · `error` | Texto, color y acción |
| `value` · `max` | número | Archivos listos y total |

Contenido: nombre del archivo (una línea, con «…» si no entra).

| `state` | Texto | Acción y evento |
| --- | --- | --- |
| `working` | «Reuniendo los datos de 42 archivos…», «Preparando 12 de 42 archivos…», «Armando el ZIP…» | Cancelar → `chint:cancel` (sin × ni confirmación: se puede reanudar) |
| `done` | «Listo: ZIP con 42 archivos.» | Guardar de nuevo → `chint:save` |
| `canceled` | «Cancelada en 12 de 42 archivos.» | Reanudar → `chint:retry` |
| `error` | «No se pudo completar: quedó en 12 de 42 archivos.» o «No se pudo armar el ZIP.» | Reintentar → `chint:retry` |

- `close()` lo cierra y emite `close` (`detail.focused`: tenía el foco). `done` y `canceled` se cierran solos a los 8 s, salvo con el mouse encima o el foco de teclado adentro; `error` queda.
- `focus()` va a la acción del momento.
- Accesibilidad: `role="progressbar"` con `aria-valuetext`; la región viva anuncia el comienzo y cada cambio de estado, no cada archivo.
- La posición la pone la página.
- `TODO` (diseño): alto de la barra y movimiento sin token propio.
