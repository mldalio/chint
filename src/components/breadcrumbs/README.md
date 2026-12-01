# chint-breadcrumbs

Figma: [breadcrumbs · 859:756](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=859-756) · Ficha: [doc/breadcrumbs](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1493-5358) (página 00 Documentación)

> Miga de pan de 2 a 5 niveles (Levels). Level 1 es siempre Inicio y Current la página actual. En código: `<nav aria-label="Migas de pan">` con `<ol>`; separadores con aria-hidden y el actual con aria-current="page".
> — descripción del componente en Figma

```html
<chint-breadcrumbs>
  <a href="/">Inicio</a>
  <a href="/productos">Productos</a>
  <a href="/productos/comando-motor">Comando motor</a>
  <span>NXC-25 220V 50/60Hz</span>
</chint-breadcrumbs>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Levels (2 · 3 · 4 · 5) | cantidad de hijos | `<a>` o `<span>` | No es atributo: cada hijo es un nivel. El código no limita la cantidad. |
| Level 1 a Level 4 | hijos `<a href>` | texto | Level 1 siempre «Inicio». |
| Current | último hijo | `<span>` o `<a>` | Recibe `aria-current="page"` automáticamente. |
| — | `nav-label` | texto | Nombre del `<nav>`. Por defecto «Migas de pan». |

## Comportamiento

- El componente arma `<nav><ol>` en el Shadow DOM y asigna cada hijo a un `<li>` propio (slots con asignación manual, `slotAssignment: 'manual'` en `ChintElement`). Los links quedan en el HTML de la página: son indexables.
- Si los hijos cambian por JS (la ficha arma la miga con datos de la base), la lista se rearma sola.
- Separadores «/» con `aria-hidden`. Hace wrap en pantallas angostas.
- Foco: anillo de `border/focus` en cada link. Hover (Figma no lo dibuja): `color/text/link-hover`.

## Tokens

- `role/body-sm`. Niveles `color/text/tertiary`, separador `color/text/disabled`, actual `color/text/brand`. Gap `space/gap/sm`.

## Pendientes (TODO)

- Hover de los niveles: no está en Figma.
