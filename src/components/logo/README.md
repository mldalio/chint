# chint-logo

Figma: [logo · 836:217](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=836-217) · Ficha: [doc/logo](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1464-5068) (página 00 Documentación)

> Logo CHINT. Size lg (131×31) para desktop, md (101×24) para tablet/mobile. Tone Default (a color) sobre fondos claros; Tone On dark (blanco con el punto rojo) sobre color/bg/inverse, por ejemplo el footer.
> — descripción del componente en Figma

```html
<chint-logo></chint-logo>
<chint-logo size="md"></chint-logo>
<chint-logo tone="on-dark"></chint-logo>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Size | `size` | `lg` · `md` | `lg` | Lo elige quien lo usa (el navbar): lg en Desktop, md en Tablet y Mobile. |
| Tone | `tone` | `default` · `on-dark` | `default` | On dark solo sobre `color/bg/inverse` (footer). |

## Notas

- Los SVG (`logo-lg.svg`, `logo-md.svg`, `logo-lg-on-dark.svg`, `logo-md-on-dark.svg`) son los assets exportados de Figma, sin editar. Los colores del logo son del archivo de marca y no pasan por tokens.
- Es una imagen (`role="img"`, `aria-label="CHINT"`). No es un link: si tiene que llevar a la home, el link lo pone quien lo contiene.
- No hay token de tamaño de logo: el tamaño es el ancho y alto propios de cada SVG.

## Pendientes (TODO)

- Ninguno.
