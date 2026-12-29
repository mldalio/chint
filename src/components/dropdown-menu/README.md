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
| — | `searchable` · `search-label` | booleano · texto | Buscador arriba de las opciones, a todo el ancho, con línea `border/default`. Filtra en el lugar (`src/base/option-search.js`), Enter elige la primera visible y sin coincidencias dice «Sin resultados». Con buscador, el rol `listbox` pasa a la lista. Sin Figma (2026-12-29). |

## Comportamiento

- Rol `listbox` (ElementInternals), selección única. Foco itinerante: Tab entra por la opción elegida.
- Flechas arriba y abajo, Inicio y Fin mueven el foco; una letra salta a la próxima opción que empieza con ella.
- Enter, Espacio o clic eligen la opción (si no es Disabled ni Unavailable) y emiten `change` con `detail.option` y `detail.changed`.

## Tokens

- `color/bg/page`, borde `border/default` en `color/border/subtle`, radio `radius/lg`, `elevation/overlay`.
- Barra de desplazamiento fina (4 px, `border/strong`), sin flechas.
- `--chint-menu-pad` y `--chint-menu-max-block` permiten cambiar el padding y el alto máximo desde afuera.
- Padding `space/padding/sm`; gap entre opciones `space/gap/xs`.
- Alto máximo: 6 opciones + 5 gaps (308 en Desktop), calculado con los tokens de la opción.

## Pendientes (TODO)

- El buscador y la barra de desplazamiento sin Figma; el ancho de la barra (4 px) sin token.
