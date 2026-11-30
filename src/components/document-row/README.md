# chint-document-row

Figma: [document/row · 1315:23949](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1315-23949) · Ficha: [doc/document-row](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1448-5072) (página 00 Documentación)

> Fila de la lista de documentos de un producto (ficha técnica, manual, certificado).
> Title = nombre del documento; Meta = formato, peso e idioma (ej. "PDF · 1,2 MB · Español").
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
| Layout | — | — | No es prop: Inline en Desktop y Tablet, Stacked con `@media (max-width: 767px)`. |
| button · Label | slot `action-label` | texto | Por defecto «Descargar». |
| — | `href`, `target` | URL | Archivo. Sin `href` no se muestra el botón. |

- El botón es un `<chint-button>` Primary md con ícono `download`, como la instancia de Figma. Su nombre accesible suma el título («Descargar: Ficha técnica — …»), porque cada fila repite el mismo texto.

## Tokens

- Fila: padding `space/padding/sm-md` y `space/padding/md`, gap `space/gap/md` (Stacked: `space/gap/sm-md`), divisor `border/default` en `color/border/subtle`.
- Miniatura `color/bg/subtle`, `radius/xs`, padding `space/padding/sm`; ícono de archivo en `color/icon/brand`.
- Title `role/body-lg-strong` en `color/text/primary`; Meta `role/body-sm` en `color/text/tertiary`.

## Pendientes (TODO)

- Miniatura de 52 e ícono de 36 sin token.
- El ícono de archivo dice «PDF» (vector propio `file-pdf` en `src/base/icons.js`): falta un ícono por formato si hay documentos que no son PDF.
- Campos de descargas en los datos (tipo, formato, peso, idioma, URL): `TODO` en `docs/typesense-schema.md`.
