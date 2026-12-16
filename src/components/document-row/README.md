# chint-document-row

Figma: [document/row · 1315:23949](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1315-23949) · Ficha: [doc/document-row](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1448-5072) (página 00 Documentación)

> Fila de la lista de documentos de un producto (ficha técnica, manual, certificado).
> Title = nombre del documento; Meta = formato, peso e idioma (ej. "PDF · 1,2 MB · Español").
> Format=Pdf: ícono de archivo PDF. Format=Other: icon/document para cualquier otro formato.
> Una sola acción: Descargar, con el ícono download. Layout=Inline para desktop y tablet; Layout=Stacked para mobile (botón Descargar a todo el ancho).
> — descripción del componente en Figma

```html
<chint-document-row href="https://…/ficha-nxc-25.pdf">
  Ficha técnica — NXC-25-38 COIL 220V 50Hz
  <span slot="meta">PDF · 1,2 MB · Español</span>
</chint-document-row>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Title | contenido | texto | Nombre del documento. |
| Meta | slot `meta` | texto | Formato, peso e idioma; lo arma la página con los datos. |
| Format | `format` | `pdf` (por defecto) · `other` | Pdf: ícono propio `file-pdf`. Other: icon/document (`file-text`). La página lo pone según el formato del archivo. |
| Layout | — | — | No es prop: Inline en Desktop y Tablet, Stacked con `@media (max-width: 767px)`. |
| button · Label | slot `action-label` | texto | Por defecto «Descargar». |
| — | `href`, `target` | URL | Archivo. Sin `href` no se muestra el botón, salvo con `generate`: la página arma el archivo al hacer clic. |

- El botón es un `<chint-button>` Primary md con ícono `download`, como la instancia de Figma. Su nombre accesible suma el título («Descargar: Ficha técnica — …»), porque cada fila repite el mismo texto.

## Tokens

- Fila (desde 2026-12-01, la misma card que product/related-row): `color/bg/page`, borde `border/default` en `color/border/subtle`, `radius/sm`, `elevation/card`, padding `space/padding/sm-md`, gap `space/gap/md` (Stacked: `space/gap/sm-md`). En la ficha, las filas se separan con `space/gap/sm`.
- Miniatura `size/thumbnail` en `color/bg/subtle`, `radius/xs`; ícono de archivo en `color/icon/brand` (Pdf: llena la miniatura con padding `space/padding/sm`; Other: `icon/lg`).
- Title `role/body-lg-strong` en `color/text/primary`; Meta `role/body-sm` en `color/text/tertiary`.

## Pendientes (TODO)

- Campos de descargas en los datos (tipo, formato, peso, idioma, URL): `TODO` en `docs/typesense-schema.md`.
