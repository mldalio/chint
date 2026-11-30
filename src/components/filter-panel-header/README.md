# chint-filter-panel-header

Figma: [filter/panel-header · 1174:3471](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1174-3471) · Ficha: [doc/filter-panel-header](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1389-4027) (página 00 Documentación)

> Encabezado del panel de filtros: título y acción para limpiar todos los filtros aplicados.
> — descripción del componente en Figma

```html
<chint-filter-panel-header show-clear>
  Filtrar
  <span slot="clear-label">Limpiar filtros</span>
</chint-filter-panel-header>
```

Normalmente no se usa suelto: lo arma `<chint-filter-panel>` con `show-header`.

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Title | contenido (slot por defecto) | texto | — | No es un encabezado HTML: si la página lo necesita, el `<h2>` va en el HTML. |
| Clear label | slot `clear-label` | texto | — | Texto de la acción (en Figma, «Limpiar filtros»). |
| Show clear | `show-clear` | booleano | **apagado** | En Figma viene activado; en código los booleanos son atributos de presencia (AGENTS.md). |

## Comportamiento

- «Limpiar filtros» es un `<button>` con aspecto de link. Al activarlo emite `chint:clear` (`bubbles`, `composed`).
- Hover: `color/text/link-hover`, el hover de link del sistema (Figma no dibuja Hover).

## Tokens

- Fondo `color/bg/page`; gap `space/gap/sm`.
- Título `role/body-xl-strong` en `color/text/primary`. Acción `role/body-sm` en `color/text/link`.
