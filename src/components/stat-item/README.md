# chint-stat-item

Figma: [stat/item · 860:309](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=860-309) · Ficha: [doc/stat-item](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1441-4961) (página 00 Documentación)

> Dato destacado (cifra + etiqueta). Style=Card: caja con fondo, para cifras del hero (años, productos, empleados). Style=Divider: con línea a la izquierda, para hitos con descripción (Show description). Estirar con Fill dentro de una fila.
> — descripción del componente en Figma

```html
<chint-stat-item>
  <span slot="value">+1.300</span>
  <span slot="label">productos disponibles</span>
</chint-stat-item>

<chint-stat-item type="divider" show-description>
  <span slot="value">1984</span>
  <span slot="label">Fundación</span>
  <span slot="description">Descripción breve del dato.</span>
</chint-stat-item>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Style | `type` | `card` (por defecto) · `divider` | `style` es un atributo global de HTML: no se puede usar como prop. Se usa `type`, la convención de DESIGN.md §8. |
| Value | slot `value` | texto | Cifra. |
| Label | slot `label` | texto | |
| Description | slot `description` | texto | Solo se ve con `show-description`. |
| Show description | `show-description` | booleano | En Figma viene apagado: igual que en código. |

- Ancho: toma el de su columna (Fill). La fila o grilla la arma la página.

## Tokens

- Value `role/body-xl-strong` en `color/text/brand`; Label `role/body-strong` en `color/text/primary`; Description `role/body-sm` en `color/text/secondary`.
- Card: `color/bg/subtle`, `radius/md`, padding `space/padding/md` · `space/padding/lg`.
- Divider: borde izquierdo `border/strong` en `color/border/subtle`, gap `space/gap/sm`, padding `space/padding/md` · `space/padding/lg`.

## Pendientes (TODO)

- Figma: la prop «Style» choca con el atributo `style` de HTML; renombrarla a «Type» como pide la convención.
- Divider: padding de 16 · 24 en los primitivos `space/16` y `space/24` (en código, `space/padding/md` y `space/padding/lg`, que en Mobile vale 20).
