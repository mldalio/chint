# chint-product-page

Figma: [06 Ficha · Ficha principal - Breakpoints · 513:2429](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=513-2429) (producto principal: Especificaciones, Accesorios, Documentos; accesorio: Compatibilidad · Desktop 1440/1920/2560, Tablet 768, Mobile 390)

Ficha de producto completa. Es el componente que se pega en el template del CMS de Webflow: el template imprime el slug y el `<h1>`; todo lo demás sale de `src/data/productos.js`.

```html
<!-- Template del CMS (colección Productos). navbar y footer van aparte, en la página. -->
<chint-product-page data-product="nxc-25-220v-50-60hz">
  <h1 slot="title">NXC-25 220V 50/60Hz</h1>
</chint-product-page>
```

## Atributos y slots

| En código | Valores | Notas |
| --- | --- | --- |
| `data-product` | slug | Slug del SKU (`skuToSlug`). Es el slug del ítem del CMS. |
| slot `title` | `<h1>` | Nombre del producto (CMS). Pasa a product/summary. Sin `<h1>`, se muestra el SKU. |
| `href-template` | texto con `{slug}` | URL de otras fichas (variantes, accesorios, relacionados). Por defecto `/productos/{slug}`. `TODO` (equipo): estructura de URL de la ficha (`docs/urls.md`). |

## Qué arma

| Parte (Figma) | Componente | Datos |
| --- | --- | --- |
| product/summary | `<chint-product-summary>` | Migas (Inicio · Productos · Macro_Familia · Familia · SKU), imagen, categoría (`Familia`), resumen (`Descripcion`), variantes, «Especificaciones» (datos destacados: los 3 primeros atributos de la familia como `<chint-stat-item>`, debajo de las variantes; `getProductPage().highlights`, 2026-12-23), «Cómo leer el código» y «Generar ficha técnica» (abre el PDF en otra pestaña). |
| Variantes | `<chint-variant-selector>` + `<chint-variant-option>` o `<chint-field-dropdown>` | Provisorio: grupos inferidos (decisión 2026-12-01). Elegir una opción cambia la ficha de ese SKU sin recargar la página (la URL se actualiza con `history.pushState`). Hasta 6 opciones: todas como variant/option, las combinaciones inexistentes en Unavailable (tachadas, no se pueden elegir). Más de 6: se cuentan solo las válidas; 6 o menos, variant/option solo con las válidas; más, dropdown solo con las válidas. Si en el conjunto hay una sola opción elegible, no hay nada que elegir: el atributo va como texto, «Atributo: Valor», sin variant/option (2026-12-23). Si ninguna se puede elegir, el atributo no se muestra. El dropdown mide como máximo `layout/measure` (2026-12-23). |
| tab/list + paneles | `<chint-tab-list>` · `<chint-tab>` | Especificaciones (siempre) · Accesorios (n) · Compatibilidad (n) · Documentos (n, solo con 2 archivos o más: con uno solo, ese archivo es «Generar ficha técnica» del resumen). En un accesorio, Compatibilidad es la activa. La pestaña elegida queda en la URL (`?pestana=accesorios`; la de por defecto no se escribe), así se puede compartir (2026-12-23). Size lg desde 768 y md en Mobile, con padding lateral `space/padding/sm-md` (2026-12-28: en lg dos pestañas no entraban en 390). |
| Especificaciones | `<chint-product-spec-group>` · `<chint-product-spec-row>` | 4 grupos de Figma con asignación provisoria de columnas (`src/data/grupos-especificaciones.js`). Sin valor, la fila no se muestra; grupo vacío, tampoco. Sin la fila SKU: repetía el nombre (h1); sigue en el PDF de la ficha técnica (2026-12-23). |
| Accesorios · Compatibilidad | `<chint-product-accessory-block>` · `<chint-product-accessory-row>` | Lista sin cajas (2026-12-30). Accesorios: un bloque por producto y una fila por variante; compatibilidad: un bloque por familia y línea y una fila por polos (`src/data/accesorios.js`, provisorio). |
| Documentos | `<chint-document-row>` | «Ficha técnica»: abre el PDF en otra pestaña (código, descripción, foto, información física y links). |
| section/related-products | `<chint-section-related-products>` · `<chint-card-product>` | Provisorio: otros productos de la misma `Familia` (hasta 10). «Ver todos» va a la página de la familia. |

## Estados

- Cargando: `aria-busy="true"` y «Cargando producto…» en una región `role="status"`.
- Error de datos: «No se pudo cargar el producto.» · Slug inexistente: «No encontramos este producto.»
- Imagen de la base que no carga: se quita y se ve placeholder/image.

## Accesibilidad

- Paneles con `role="tabpanel"`, enlazados a su pestaña (`ariaControlsElements` / `ariaLabelledByElements`); el panel oculto lleva `hidden`.
- Cambiar de variante reemplaza la URL (`history.replaceState`) en lugar de sumar una entrada: con teclado, cada flecha del grupo elige una variante y llenaba el historial. Al rearmar la ficha, el foco vuelve al control del atributo que se cambió (antes quedaba en el `<body>`). Audit 2026-12-23.
- Títulos de sección y de grupo de especificaciones como `<h2>` (hijos de las secciones, por slot).

## Pendientes (TODO)

- Los títulos de sección (`<h2>`) los crea este componente, porque las secciones dependen de los datos. Si el equipo prefiere que salgan del HTML de Webflow, hay que definir cómo.
- Accesorios: Figma los divide en Repuestos, Accesorios y Complementos; la base no tiene esa clasificación. Hoy hay un solo encabezado «Accesorios».
- Nombre comercial del accesorio (Figma: «Bobina 220 VCA»): no está en la base; se muestra `Descripcion`.
- Resumen de la ficha (Figma: «In: 25 A · 3 polos · Aux. incorporado: 1NA + 1NC»): no hay campo; se muestra `Descripcion`.
- Documentos: la ficha técnica se genera al descargar. Faltan los demás tipos de archivo, el peso y el idioma.
- Íconos de información (tooltip) de las especificaciones: no hay textos en la base.
- Productos relacionados: no hay campo en la base.
- Datos destacados, variante única como texto, pestaña en la URL y Documentos desde 2 archivos: sin reflejar en Figma (2026-12-23).
- Paddings verticales de los paneles (60 · 48/72) y de la barra de pestañas (24) sin variable.
