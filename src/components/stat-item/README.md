# chint-stat-item

Figma: [stat/item · 860:309](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=860-309) · Ficha: [doc/stat-item](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1441-4961) (página 00 Documentación)

> Dato destacado (cifra + etiqueta). Type=Card: caja con fondo, para cifras del hero (años, productos, empleados). Type=Divider: con línea a la izquierda, para hitos con descripción (Show description). Estirar con Fill dentro de una fila.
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
| Type | `type` | `card` (por defecto) · `divider` | En Figma se llamaba «Style» (choca con el atributo `style` de HTML): se renombró a Type. |
| Value | slot `value` | texto | Cifra. |
| Label | slot `label` | texto | |
| Description | slot `description` | texto | Solo se ve con `show-description`. |
| Show description | `show-description` | booleano | En Figma viene apagado: igual que en código. |
| — | `neutral-value` | booleano | Solo código, prueba 2026-12-30: Value en `color/text/primary` en vez de `color/text/brand` (datos de Coresa en 07 Nosotros). |
| — | `regular-label` | booleano | Solo código (2026-12-23): Label en `role/body` en vez de `role/body-strong`. Lo usan los datos destacados de la ficha (product/summary). |
| — | `size` | `lg` | **Prueba 2026-12-23, sin variante en Figma:** cifra con el tamaño de `role/heading-2` (24 → 32). La usa «Sobre CHINT» de 01 Home. |

- Ancho: toma el de su columna (Fill). La fila o grilla la arma la página.

## Tokens

- Value `role/body-xl-strong` en `color/text/brand`; Label `role/body-strong` (`role/body` con `regular-label`) en `color/text/primary`; Description `role/body-sm` en `color/text/secondary`.
- Card: `color/bg/subtle`, `radius/md`, padding `space/padding/md` · `space/padding/lg`.
- Divider: borde izquierdo `border/strong` en `color/border/subtle`, gap `space/gap/sm`, padding `space/padding/md` · `space/padding/lg`.

## Pendientes (TODO)

- Ninguno.
