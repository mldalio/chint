# chint-section-heading

Figma: [section/heading · 642:16384](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=642-16384) · Ficha: [doc/section-heading](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1448-4897) (página 00 Documentación)

> Encabezado de sección con acento, título y enlace opcional. Title y Link son editables desde las propiedades; Show link oculta el enlace. Breakpoint=Desktop: enlace a la derecha, título role/heading-2. Breakpoint=Mobile (menos de 768): enlace debajo del título, título role/heading-3. En código el título es un h2 de la página (slot) y el cambio es por media query. Reemplaza a section/header.
> — descripción del componente en Figma

```html
<chint-section-heading show-link href="/productos">
  <h2 slot="title">Productos destacados</h2>
</chint-section-heading>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Title | slot `title` | `<h2>` (u otro nivel) | El encabezado lo escribe la página; el componente lo estiliza con `::slotted()`. |
| Link | slot `link` | texto | Por defecto «Ver todos» (texto de Figma). |
| Show link | `show-link` | booleano | En Figma viene activado; en código, desactivado por defecto (atributo de presencia). El enlace se ve solo con `show-link` y `href`. |
| — | `href`, `target` | URL, `_blank` | Con `target="_blank"` se agrega `rel="noopener"`. El ícono es icon/external-link (`arrow-up-right`). |
| Breakpoint | — | — | No es prop: `@media (max-width: 767px)` apila el enlace. El título no cambia de estilo: `role/heading-2` ya es fluido (24 → 32). Figma dibuja Mobile en `role/heading-3` (2026-12-28). |

- section/header (`573:1114`) está deprecado en Figma y no se construye: se usa este.

## Tokens

- Título `role/heading-2` (fluido, 24 en Mobile → 32; desde 2026-12-28 sin pasar a `role/heading-3` en Mobile, que lo hacía saltar en 768) en `color/text/primary`. Enlace `role/label-lg-strong` en `color/text/link` (hover `color/text/link-hover`), ícono `icon/sm`.
- Acento `size/accent-width` × `size/accent-height` en `gradient/brand-vertical`, radio `radius/xs`. Gaps `space/gap/md` y `space/gap/sm`.

## Pendientes (TODO)

- El componente accent (`421:2476`) no está construido aparte: se dibuja dentro de este.
- El texto del Link y el ícono «external-link» sugieren otra página; si abre en pestaña nueva, la página pone `target="_blank"`.

- `size="lg"` (2026-12-16, `TODO` Figma): título en `role/heading-1` (fluido, 32 → 40). Lo usa «Nuestras líneas destacadas» en 01 Home.
- Acento con radio `radius/2xs` (2026-12-16, antes `radius/xs`; `TODO` Figma): esquinas apenas redondeadas, como button/icon y el logo.

- Acento: arriba, centrado con la primera línea del título (2026-12-28). Con títulos de dos líneas ya no queda en el medio; con una línea no cambia.
