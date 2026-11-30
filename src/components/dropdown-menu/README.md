# chint-dropdown-menu

Figma: [dropdown/menu · 1083:3366](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1083-3366) · Ficha: [doc/dropdown-menu](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1402-4472) (página 00 Documentación)

> Lista de opciones que se abre debajo de field/dropdown, con el mismo ancho que el control y 8 px de separación. Slot "Options" con instancias de dropdown/option. Alto máximo del slot: 308 px (6 opciones); si hay más, scroll vertical interno (clip + overflow vertical en prototipo).
> — descripción del componente en Figma

```html
<chint-dropdown-menu aria-label="Tipo de contenido">
  <chint-dropdown-option slot="options" value="todos" selected>Todos los contenidos</chint-dropdown-option>
  <chint-dropdown-option slot="options" value="fichas">Fichas técnicas</chint-dropdown-option>
</chint-dropdown-menu>
```

Normalmente no se usa suelto: lo arma `<chint-field-dropdown>`.

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Options (slot) | slot `options` | `<chint-dropdown-option>` | Cantidad libre; con más de 6, desplazamiento interno. |
| — | `aria-label` | texto | Nombre de la lista (el campo pone su etiqueta). |

## Comportamiento

- Rol `listbox` (ElementInternals), selección única. Foco itinerante: Tab entra por la opción elegida.
- Flechas arriba y abajo, Inicio y Fin mueven el foco; una letra salta a la próxima opción que empieza con ella.
- Enter, Espacio o clic eligen la opción (si no es Disabled ni Unavailable) y emiten `change` con `detail.option` y `detail.changed`.

## Tokens

- `color/bg/page`, borde `border/default` en `color/border/subtle`, radio `radius/lg`, `elevation/overlay`.
- Padding `space/padding/sm`; gap entre opciones `space/gap/xs`.
- Alto máximo: 6 opciones + 5 gaps (308 en Desktop), calculado con los tokens de la opción.

## Pendientes (TODO)

- El radio está enlazado al primitivo `radius/16` (en código `radius/lg`, mismo valor).
