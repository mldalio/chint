# chint-search-results-heading

Figma: [search/results-heading · 1178:15256](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1178-15256)

> Título de la página de resultados del buscador con el total de resultados (o un mensaje cuando no hay resultados). El tamaño del título se adapta con el modo de tipografía (Desktop/Mobile).
> — descripción del componente en Figma

```html
<chint-search-results-heading show-description>
  <h1 slot="title">Resultados para “Contactor”</h1>
  <span slot="description">87 resultados en total</span>
</chint-search-results-heading>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Title | slot `title` | `<h1>` de la página | — | El componente no crea encabezados. |
| Description | slot `description` | texto | — | Total de resultados o el mensaje sin resultados. |
| Show description | `show-description` | booleano | **apagado** | En Figma viene activado. |

## Tokens

- Title `role/heading-2` en `color/text/primary` (fluido de Mobile a Desktop); Description `role/body` en `color/text/secondary`.
- Gap `space/gap/sm-md`.

## Pendientes (TODO)

- Figma: el gap está enlazado al primitivo `space/12` (en código `space/gap/sm-md`, mismo valor).
