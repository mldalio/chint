# chint-filter-option

Figma: [filter/option · 1174:3436](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1174-3436) · Ficha: [doc/filter-option](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1376-3916) (página 00 Documentación)

> Fila de opción de un filtro: control (checkbox, radio o ninguno), ícono opcional, etiqueta y cantidad de resultados. Checkbox = selección múltiple; Radio = selección única; None = lista de selección única resaltada (ej. sidebar del Blog). Selected tilda el control (None Selected: fondo bg/brand-subtle, etiqueta en color/text/brand e ícono en color/icon/brand, para que llame la atención); Disabled = opción sin resultados.
> — descripción del componente en Figma

```html
<div role="group" aria-label="Polos">
  <chint-filter-option name="polos" value="1" show-count>1 polo <span slot="count">12</span></chint-filter-option>
  <chint-filter-option name="polos" value="2" show-count selected>2 polos <span slot="count">8</span></chint-filter-option>
</div>

<div role="radiogroup" aria-label="Curva">
  <chint-filter-option control="radio" name="curva" value="C" show-count selected>Curva C <span slot="count">30</span></chint-filter-option>
  <chint-filter-option control="radio" name="curva" value="D" show-count disabled>Curva D <span slot="count">0</span></chint-filter-option>
</div>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Control | `control` | `checkbox` · `radio` · `none` | `checkbox` | Checkbox: rol checkbox, alterna. Radio y None: rol radio, una sola por grupo (`name`). |
| Label | contenido (slot por defecto) | texto | — | Es también el nombre accesible (junto con la cantidad). |
| Count | slot `count` | texto | — | |
| Show count | `show-count` | booleano | **apagado** | En Figma viene activado. |
| Show icon · Icon | `show-icon` · `icon` | booleano · nombre de `src/base/icons.js` | apagado · — | Ícono `icon/md` (20) en `color/icon/default`. |
| State=Selected | `selected` | booleano | apagado | En JS también `.checked`. Emite `input` y `change`. |
| State=Disabled | `disabled` | booleano | apagado | Opción sin resultados. Sale del orden de tabulación. |
| State=Hover | — | — | — | Pseudoclase. |
| — | `name` · `value` · `form` | texto | `value` = `on` | Form-associated: se envía en un `<form>` como un checkbox o radio nativo y vuelve al estado inicial con `reset()`. |
| — | `href` | URL | — | Con `control="none"` o `control="radio"`: la fila es un link de navegación (columna de subfamilias de 04 Productos; con Radio, detalle de Familia y Subfamilia del panel de filtros, donde el radio es decoración). No es control de formulario (sin rol radio ni valor); `selected` = página actual (`aria-current="page"`). Dentro de `<chint-filter-group>` las opciones-link forman una lista. |

## Comportamiento

- Toda la fila es el control (clic o Espacio). El checkbox o radio que se ve es un `<chint-control-checkbox>` o `<chint-control-radio>` inerte dentro del Shadow DOM: solo dibuja.
- Radio y None: las opciones con el mismo `name` (en el mismo formulario) forman un grupo. Tab entra por la marcada; las flechas mueven y marcan, y saltan las deshabilitadas.
- Envolver las opciones en un contenedor con `role="group"` (Checkbox) o `role="radiogroup"` (Radio y None) y `aria-label` con el nombre del filtro.

## Tokens

- Checkbox y Radio: alto 34 (5 + 24 + 5), sin padding lateral. None: alto 40, padding `space/padding/sm` · `space/padding/md` y radio `radius/md` (2026-12-18, pedido del equipo: más redonda y aireada, como los demás controles de 40–50 px). Gap `space/gap/sm`.
- Etiqueta `role/body-sm` en `color/text/primary`; cantidad `role/label` en `color/text/secondary`.
- Hover: Checkbox y Radio pintan `color/bg/subtle` (desde 2026-12-23, como None: la fila se ensancha `space/padding/sm` a cada lado con margen negativo, así el texto queda alineado con el título del grupo, `radius/sm`) y pasan la etiqueta a `color/text/link`; None pinta `color/bg/subtle` y cambia el color de la etiqueta (`text/brand` con `href`, `text/primary` sin él), nunca el peso (2026-12-23).
- Selected: el control se tilda. None: `color/bg/brand-subtle` y etiqueta `role/body-sm-strong` en `color/text/brand` (2026-12-09, para que llame la atención); el ícono pasa a `color/icon/brand` (2026-12-15). `TODO` (diseño): dibujarlo en Figma (hoy el ícono de None Selected está en `icon/default`).
- Disabled: etiqueta y cantidad en `color/text/disabled`; control deshabilitado.

## Pendientes (TODO)

- El padding vertical de Checkbox y Radio está enlazado al primitivo `space/5`, sin semántico: se arma con `space/padding/xs` + `border/default` (4 + 1).
- None: en Figma tiene padding vertical de 8 con alto fijo de 34 (el texto de 24 no entra). Desde 2026-12-18 el código usa el padding de 8 sin alto fijo (40), con padding lateral 16 y `radius/md`; falta reflejarlo en Figma.
- Figma no tiene Hover para None Selected ni Focus: el foco usa el anillo estándar.
