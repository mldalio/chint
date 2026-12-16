# chint-download-row

Figma: [download/row · 1543:16297](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1543-16297) · Ficha: [doc/download-row](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1548-6862) (página 00 Documentación)

> Fila de una descarga dentro de modal/product-downloads: ícono del tipo de archivo (Icon: icon/document, icon/catalog, icon/manual, icon/certificate, icon/cad) sobre color/bg/brand-subtle, nombre (Title), formato (Format) y acción. Breakpoint=Desktop: button Secondary md «Descargar». Breakpoint=Mobile: button/icon Secondary md con icon/download (aria-label «Descargar …»). Toda la acción es un link al archivo.
> — descripción del componente en Figma

```html
<chint-download-row icon="file-text" href="/archivos/ficha-nxc-25.pdf">
  Ficha técnica
  <span slot="format">PDF</span>
</chint-download-row>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Title | contenido | texto | — | |
| Format | slot `format` | texto | — | PDF, DWG, ZIP… |
| Icon (swap) | `icon` | `file-text` (icon/document) · `book-open` (icon/catalog) · `book` (icon/manual) · `badge-check` (icon/certificate) · `drafting-compass` (icon/cad) | `file-text` | Nombre de Lucide. |
| Breakpoint | — | | | Media query: button con texto desde 768; button/icon en Mobile. |
| — | `href` · `target` | URL | — | Archivo. Sin `href` no hay acción, salvo con `generate`: la página arma el archivo al hacer clic. |
| — | slot `action-label` | texto | «Descargar» | Texto del botón. El nombre accesible suma el título: «Descargar: Ficha técnica». |

## Tokens

- Card: `color/bg/page`, borde `border/default` en `color/border/subtle`, `radius/lg`, `elevation/card`; padding `space/padding/sm-md`, gap `space/gap/sm-md`.
- Ícono: `icon/lg` en `color/icon/default` sobre `color/bg/brand-subtle`, `radius/md`, padding `space/padding/sm-md`.
- Title `role/body-lg-strong` en `color/text/primary`; Format `role/body-sm` en `color/text/secondary`.
- Acción: [`<chint-button>`](../button/README.md) Secondary md; en Mobile [`<chint-button-icon>`](../button-icon/README.md) Secondary md con `download`.
