# chint-badge-certification

Figma: [badge/certification · 860:313](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=860-313) · Ficha: [doc/badge-certification](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1358-3758) (página 00 Documentación)

> Sello de certificación (IEC, CE, ISO 9001, UL…). Reemplazar el Logo por el logo oficial de la certificación. Informativo, no interactivo; en código el logo lleva alt con el nombre de la norma.
> — descripción del componente en Figma

```html
<chint-badge-certification>
  <img slot="logo" src="…/iso-9001.svg" alt="ISO 9001">ISO 9001
</chint-badge-certification>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Label | contenido (slot por defecto) | texto | — | Nombre de la norma. |
| Logo (capa) | slot `logo` | `<img>` con `alt` | — | Si no hay logo, no queda el hueco. |

## Tokens

- Fondo `color/bg/page`, borde `color/border/subtle` de `border/default` (suma al tamaño, como en Figma), radio `radius/sm`.
- Padding `space/padding/sm` + `space/padding/md`, gap `space/gap/sm`. Alto 42.
- Texto `role/label-lg-strong` en `color/text/primary`. Logo de 24 de alto (`icon/lg`), `object-fit: contain`: los cuadrados quedan de 24 × 24 y los apaisados toman su ancho hasta 3 × `icon/lg` (2026-12-29, para Intertek y DEKRA en 07 Nosotros).

## Pendientes (TODO)

- El placeholder del Logo en Figma está al 45 % de opacidad; el logo real va al 100 %.
