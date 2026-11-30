# chint-carousel-dot

Figma: [carousel/dot · 1315:18480](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1315-18480) · Ficha: [doc/carousel-dot](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1369-3770) (página 00 Documentación)

> Punto de paginación del carrusel. State=Active: pastilla ancha que marca la página visible. State=Inactive: resto de las páginas. Reemplaza a hero/punto.
> — descripción del componente en Figma

```html
<chint-carousel-dot aria-label="Página 1" active></chint-carousel-dot>
<chint-carousel-dot aria-label="Página 2"></chint-carousel-dot>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| State (Active · Inactive) | `active` | booleano | apagado (Inactive) | Pone `aria-current="true"`. En Figma el valor por defecto es Active. |
| — | `aria-label` | texto | — | **Obligatorio** (por ejemplo «Página 2»). Sin él avisa por consola. |

## Tokens

- Inactive 8 × 8 (`space/padding/sm`) en `color/border/default`; Active 24 × 8 (3 × `space/padding/sm`) en `color/border/brand`; radio `radius/full`.
- Área táctil de 24 de alto con `::before`, sin cambiar el tamaño visible.

## Comportamiento

Es un `<button>`: quien arma el carrusel escucha el `click` y mueve `active`. El carrusel completo no es un componente de Figma todavía.

## Pendientes (TODO)

- Carrusel completo (cambio de página, autoplay): no está en Figma.
