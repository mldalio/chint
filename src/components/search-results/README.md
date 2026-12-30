# chint-search-results

Figma: [search/results · 1108:3345](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1108-3345) · Ficha: [doc/search-results](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1531-6826) (página 00 Documentación)

> Panel de resultados del buscador. Usa la misma carcasa que dropdown/menu (fondo color/bg/page, borde color/border/subtle, radio 16, padding 8, gap 4, sombra) para que ambos paneles flotantes se vean de la misma familia. Contiene instancias de search/suggestion; showFooter muestra u oculta el link “Ver todos los resultados”.
> — descripción del componente en Figma

Panel **flotante** (por ejemplo, debajo de una barra de búsqueda dentro de una página). El buscador del navbar (flujo 406:1261) no lo usa: ahí las sugerencias van directo en el panel de búsqueda, sin carcasa.

```html
<chint-search-results show-footer>
  <chint-search-suggestion show-thumbnail href="…">NXC-25 220V 50/60Hz<span slot="meta">Comando motor · Contactores · 25 A</span></chint-search-suggestion>
  <chint-search slot="footer" href="/productos?q=contactor">Ver todos los resultados para «contactor»</chint-search>
</chint-search-results>
```

`suggestions.js` (`attachSuggestions`) envuelve una barra y le suma este panel: sugerencias al escribir, flechas, Esc y Enter, con sus estilos (`suggestions.css`). Lo usan 04 Productos, 05 Descargas y 08 Blog (2026-12-30). El navbar tiene su propio panel.

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Instancias de search/suggestion | hijos | `<chint-search-suggestion>` | — | Lista (`role="list"`). |
| showFooter | `show-footer` + slot `footer` | booleano · `<chint-search>` | **apagado** | En Figma viene activado. |

## Tokens

- `color/bg/page`, borde `border/default` en `color/border/subtle`, `radius/lg`, padding `space/padding/sm`, gap `space/gap/xs`, `elevation/overlay`.
- Capa 2 (menús desplegables) si se posiciona sobre el contenido: lo decide quien lo usa.
