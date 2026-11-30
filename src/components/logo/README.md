# chint-logo

Figma: [logo · 836:217](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=836-217) · Ficha: `TODO` (doc/logo en la página 00 Documentación)

> Logo CHINT a color. Size lg (131×31) para desktop, md (101×24) para tablet/mobile.
> — descripción del componente en Figma

```html
<chint-logo></chint-logo>
<chint-logo size="md"></chint-logo>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Size | `size` | `lg` · `md` | `lg` | Lo elige quien lo usa (el navbar): lg en Desktop, md en Tablet y Mobile. |

## Notas

- Los SVG (`logo-lg.svg`, `logo-md.svg`) son los assets exportados de Figma, sin editar. Los colores del logo son del archivo de marca y no pasan por tokens.
- Es una imagen (`role="img"`, `aria-label="CHINT"`). No es un link: si tiene que llevar a la home, el link lo pone quien lo contiene.
- No hay token de tamaño de logo: el tamaño es el ancho y alto propios de cada SVG.

## Pendientes (TODO)

- Figma: el set tiene dos variantes más, `Size=Size3` y `Size=Size4`, con el logo en blanco (para fondo oscuro), las dos iguales y con nombre de placeholder. La descripción no las nombra. No se construyen hasta que se definan (nombre, si hay versión md, para qué se usan).
