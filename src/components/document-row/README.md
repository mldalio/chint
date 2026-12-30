# chint-document-row

Figma: [document/row · 1315:23949](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1315-23949). Desde 2026-12-21 es **el único componente de fila de archivo**: absorbió a `download-row` (download/row, `1543:16297`), que tenía la misma función en el modal de descargas.

> Fila de un archivo descargable de un producto (ficha técnica, manual, planos, certificados, catálogo).
> Title = nombre; Meta = formato, peso e idioma (ej. "PDF · 1,2 MB"). Una sola acción: Descargar.

```html
<chint-document-row icon="manual" href="https://…/manual.pdf">
  Manual de instalación
  <span slot="meta">PDF · 1,2 MB</span>
</chint-document-row>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Title | contenido | texto | Nombre del archivo. |
| Meta | slot `meta` | texto | Formato, peso e idioma. |
| Size | `size` | `md` (por defecto, la ficha) · `sm` (el modal de descargas lo pone solo) | `md` | sm: sin caja detrás y ícono glass de `size/thumbnail-sm`. |
| Icon | `icon` | `datasheet` (por defecto) · `catalog` · `manual` · `certificate` · `cad` (también `ce` e `iram`) | Ícono glass del tipo de archivo, los mismos de «Explorá por tipo de documento» en Descargas (`chint-icon-glass`). Provisorios: se van a trabajar mejor (`TODO` diseño). |
| Breakpoint | — | — | No es prop: Desktop y Tablet con button Secondary md; Mobile (menos de 768) con button/icon Secondary md (`download`). |
| button · Label | slot `action-label` | texto | Por defecto «Descargar». |
| — | `href`, `target` | URL | Archivo. Sin `href` no hay acción, salvo con `generate`: la página arma el archivo al hacer clic. |

- La acción es **Secondary** a propósito (2026-12-21): una ficha puede tener hasta 5 documentos y la acción principal es «Generar ficha técnica» del resumen, arriba.
- Nombre accesible del botón: suma el título («Descargar: Manual…»), porque cada fila repite el texto.

## Tokens

- Card `color/bg/page`, borde `border/default` en `color/border/default`, `radius/lg`, **sin sombra** (2026-12-21); padding `space/padding/sm-md`, gap `space/gap/sm-md`.
- Ícono glass de `size/thumbnail` (52), sin caja detrás. Dibujo simple de `src/base/icons-glass-sm.js` (2026-12-30), el mismo de «Explorá por tipo de documento» y de los filtros de 04 Productos; genérico, CE e IRAM usan el mismo sello.
- Title `role/body-lg-strong` en `color/text/primary`; Meta `role/body-sm` en `color/text/secondary`.
