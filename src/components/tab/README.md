# chint-tab

Figma: [tab · 520:124](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=520-124) · Ficha: [doc/tab](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1369-3947) (página 00 Documentación)

> Pestaña para cambiar de vista sin salir de la página (ficha de producto, segmentos del buscador). Size: sm = mobile, md = ficha, lg = segmentos de resultados. State=Active marca la pestaña visible. "Show count" muestra la cantidad entre paréntesis. En código: role="tab" dentro de role="tablist", navegación con flechas y aria-selected.
> — descripción del componente en Figma

```html
<chint-tab-list aria-label="Resultados">
  <chint-tab slot="tabs" size="lg" active show-count>Productos <span slot="count">(128)</span></chint-tab>
  <chint-tab slot="tabs" size="lg">Descargas</chint-tab>
</chint-tab-list>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Size | `size` | `sm` · `md` · `lg` | `sm` | Igual que Figma. |
| State=Active | `active` | booleano | apagado | `aria-selected`. Lo maneja `chint-tab-list`. |
| Label | contenido | texto | — |  |
| Count · Show count | slot `count` · `show-count` |  | apagado | Igual que Figma. |
| — | `disabled` | booleano | apagado | La lista la salta. |

## Tokens

- Texto: sm `role/body-sm`, md `role/body`; Active en la variante strong y `color/text/brand`. lg (la ficha, 2026-12-18): `role/body-xl-strong` en Default y Active (la pestaña hace de título de su panel), cantidad `role/body-xl` en `color/text/tertiary`; padding lateral `space/padding/lg` e inferior `space/padding/xl` (como el global: 24 · 34), para que la línea pase el ancho de la palabra y quede separada del texto (como el sitio global). Figma tiene lg en `role/body-xl` (`TODO` reflejar). Ya no se pisa el tamaño a 18 px.
- Default: `color/text/tertiary` (sm, md) o `color/text/secondary` (lg).
- Línea inferior de 4 (`border/strong` × 2, 2026-12-18, `TODO` token; Figma 2): `color/border/brand` en Active, transparente en Default (no cambia el alto). menu/primary usa el mismo indicador en 2 (`border/strong`), por su texto más chico.
- Alto 52 (sm), 56 (md), 60 (lg).

## Comportamiento

El host es la pestaña (rol `tab` y `aria-selected` por ElementInternals). Siempre va dentro de `<chint-tab-list>` con `slot="tabs"`.

## Pendientes (TODO)

- Padding de 14 sin token: se arma con `space/padding/sm-md` + `border/strong` (12 + 2).
- Gap de 6 enlazado al primitivo `space/6`: se usa `space/gap/xs` (4).
- En Figma Active mide 2 px más que Default.
