# src/data — capa de datos

Único acceso a los productos del sitio (AGENTS.md · Datos). Los componentes reciben datos de estas funciones y nunca consultan una fuente directamente.

## Fuente

De dónde salen los datos y cómo llegan a Typesense (SAP → planillas → n8n): [`docs/sincronizacion.md`](../../docs/sincronizacion.md).

Todo se configura en [`typesense.config.js`](./typesense.config.js), y ningún otro archivo repite esos valores:

| Clave | Valor |
| --- | --- |
| `source` | `'typesense'` (producción y demo) o `'fixture'` (JSON de la demo, sin conexión) |
| `typesense` | `https://typesense.coresagroup.com:443`, colección `chint_productos`, search key, `queryBy`, `facets` |
| `fixture.productsUrl` | `/demo/fixtures/productos.json` (no existe en Webflow) |
| `accessoriesUrl` | `/demo/fixtures/accesorios-inferidos.json` (PROVISORIO, ver Accesorios) |

La search key está escrita en el código a propósito. Solo permite `documents:search`, está limitada a `chint_productos` y es pública por diseño. Con ella no se puede leer el schema (`GET /collections/…` devuelve 403). Nunca se escribe acá la admin key.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `typesense.config.js` | Conexión y fuente (ver arriba) |
| `typesense.js` | Cliente mínimo: `search(params)`, `searchAll(params)` (pagina de a 250), `quote()` para `filter_by`. La key va en la URL (`x-typesense-api-key`) para que el GET no dispare un preflight CORS |
| `catalogo.js` | Puerta única a la fuente. Normaliza cada documento al modelo de `src/data/` y aplica las reglas de filtros, chips y variantes. `loadCatalog()`, `loadAccessories()` (solo la ficha), `getDocument(sku)`, `getLabels()`, `searchSkus(query)`, `visibleFilters(products)`. Con Typesense, el catálogo y los nombres de filtros se guardan en `sessionStorage` (`chint:catalogo`, `chint:catalogo-filtros`) por 30 min, y la cantidad de documentos en `localStorage` (`chint:catalogo-total`) para pedir todas las páginas a la vez (decisión 2026-12-23) |
| `productos.js` | Ficha (`getProductPage`), descargas de un producto (`getProductDownloads`) y cards de Destacados (`getFeaturedCards`) |
| `listado.js` | 04 Productos: `getListing`, `applyFilters`, `SORTS`, `TYPE_FILTER` |
| `buscar.js` | Autocompletado del navbar (`searchProducts`) y 03 Resultados (`searchResults`, `RESULT_SORTS`) |
| `descargas.js` | 05 Descargas: `getDownloadFamilies`, `searchDownloads`, `DOWNLOAD_SORTS` |
| `familias.js` | Árbol del mega menú (`getMenuFamilies`, nunca falla: sin datos devuelve `[]`) y `familyHref`. Con Typesense lee `menu-familias.json` (no espera el catálogo) |
| `lineas.js` | Líneas que comparten familia y tipo pero no son versiones del mismo producto, por comienzo de SKU (`productLine`) |
| `slug.js` | `skuToSlug`: única regla de slug del sitio |
| `nombres-familias.json` | PROVISORIO: nombre visible y orden de categorías y familias |
| `menu-familias.json` | Árbol del menú generado con `node scripts/familias.mjs` después de sincronizar Typesense. Cantidad y foto de cada familia; los nombres salen de `nombres-familias.json` |
| `grupos-especificaciones.js` | PROVISORIO: grupo de cada campo de `especificaciones` (títulos de Figma) |
| `ayudas-especificaciones.js` | BORRADOR PROVISORIO: textos de los tooltips de especificaciones |

## Cómo se consulta Typesense

- **Menú:** no se consulta al abrir la página. `menu-familias.json` (categoría, familia, cantidad y foto) va en el bundle. Se regenera con `node scripts/familias.mjs` después de sincronizar. En modo `fixture` el árbol se arma del JSON local.
- **Catálogo:** `q=*` con `include_fields` livianos (sin `especificaciones`), 5 páginas de 250. Se baja una vez por carga de página en el listado, la ficha, las cards, las variantes y los relacionados.
- **Ficha:** el documento completo con `filter_by=id:=`<code>\`SKU\`</code>, solo para `especificaciones`.
- **Nombres de filtros:** un documento por filtro de atributos (el primero que tiene ese dato), para leer `especificaciones[].nombre`.
- **Texto:** `q=<texto>` con `query_by=descripcion,sku,sub_familia,familia,serie`, con la tolerancia a errores de tipeo de Typesense. Lo usan el navbar, 03 Resultados y 05 Descargas.
- **Búsqueda dentro de un nivel de 04 Productos:** es local, sobre los mismos campos. `applyFilters` es sincrónica: la página la llama en cada tecla y el nivel ya está cargado.
- Modo `fixture`: el JSON de la demo se convierte al formato de documento de Typesense (`fixtureDocument`) y pasa por la misma normalización. La búsqueda de texto es local, por coincidencia de palabras.

## Reglas

- **Un documento por SKU; `id` = SKU.** Es opaco: no se usa como `id` HTML ni como slug (`skuToSlug`).
- **Filtros:** los de `typesense.facets`. `macro_familia`, `familia`, `sub_familia` y `agrupar_como` arman la navegación; el resto son filtros de atributos. Un filtro de atributos se muestra si tiene **≥ 2 valores distintos** y está cargado en **≥ 50 %** de los productos del nivel. Se calcula sin aplicar lo que eligió el usuario (`visibleFilters`), y vale en los tres niveles (Productos, categoría, familia). Los valores son los de nivel superior del documento (normalizados, por ejemplo `1P+N`), no los de `especificaciones`.
- **`tipo_subfamilia`** (igual en todos los SKU de una familia):
  - `Categoría`: primero el filtro «Tipo de producto» (`agrupar_como` si existe, si no `sub_familia`) y después los filtros de atributos que aparecen en alguno de los tipos.
  - `Filtros` o vacío: solo filtros de atributos; las subfamilias no se muestran.
  - «Tipo de producto» es de **elección única** y siempre hay uno elegido: `cleanSelection` pone el primero de la lista si no hay o ya no existe (decisión 2026-12-09), así los filtros nunca mezclan tipos. Los filtros de abajo son los de ese tipo (la regla de ≥ 2 valores y ≥ 50 % se calcula sobre los productos del tipo). `products-page` rearma los grupos cuando cambia el tipo (`filterKeys`, `cleanSelection` en `listado.js`).
  - **Subfamilia como filtro** (`sub_familia`, «Variante» desde 2026-12-30; se llamaba «Subfamilia», como el nivel de arriba): en `Categoría` (dentro del tipo) y en `Filtros`, cuando distingue productos que ningún atributo distingue (`subfamilyIsFilter`). Es el caso del tamaño de los fusibles o el calibre de las termomagnéticas, que no son columna de SAP.
- **Chips de las cards:** valores de los filtros (atributos) de su familia, hasta 3 (2026-12-23).
- **Variantes** (PROVISORIO): SKU de la misma familia, el mismo tipo de producto y la misma línea (`lineas.js`: solo las familias que mezclan líneas, por ejemplo NVF2G y NVF2L). Si un producto trae `serie`, el grupo es la serie. Los ejes son los filtros de la familia que cambian dentro del grupo. Al elegir un valor, los atributos que dependen de él cambian solos (cada corriente de un variador tiene una sola potencia). En una serie donde los filtros no alcanzan para distinguir a todos, la ficha suma los datos que cambian entre los que quedan iguales (`variantes.js`: tipo de montaje, activación, modo de conexión, rango de corriente, color del SKU) y, si todavía quedan iguales o alguno no se alcanza, un selector «Modelo» con los SKU. Cuando SAP traiga att1 a att4, mandan esas columnas y esto queda para las series que no las tengan (pendiente).
- **Ficha técnica:** `especificaciones` (`{ campo, nombre, valor }`). La etiqueta es `nombre`. El grupo sale de `grupos-especificaciones.js`, y un campo que no está ahí va al final de «Generales». Alto, ancho, largo y peso se muestran juntos en «Dimensiones» y «Peso».
- **Imagen:** `url_imagen` (codificada si trae espacios). Sin imagen, la card y la ficha usan placeholder/image.
- **Descargas:** la ficha técnica se arma en el navegador con los datos de la ficha (`src/data/ficha-tecnica.js`). La foto es `url_imagen` y se lee por el CloudFront con CORS (el mismo que Macroarq); en la demo, si eso falla, Vite la reenvía por `/chint-img/<host>`. `url_datasheet` queda en la base y se ofrece como link «Catálogo», no como el archivo del botón.
- **`url_web`:** reservado para la URL de la ficha que vendrá del CMS de Webflow. No se usa para navegar.
- **`sincronizado`:** interno, se ignora.
- **Accesorios** (PROVISORIO): `grupo_accesorio` y `compatible_con` se eliminaron de la planilla y de n8n (2026-12-09): los accesorios vendrán de columnas `Acc_N` de SAP, vinculadas por SKU (`docs/sincronizacion.md` §7). Mientras tanto se usa `accesorios-inferidos.json`. Las líneas que ya tienen planilla pisan ese vínculo: un CSV por línea en `demo/fixtures/source/`, listado en `compatibilityCsvUrls`. Las columnas son siempre `Compatible_N`. Qué significa cada número no viene en la base: está en `COMPATIBLE_GROUPS` (`src/data/compatibilidad.js`), con el código de Familia, y ese nombre es el grupo de accesorios en la ficha (decisiones 2026-12-16 y 2026-12-21). En CONTACTORES, BASE FUSIBLE y RIEL DIN-TERMICAS 10 la familia sola no alcanza: minicontactores, bases RT28 y NXB-125 tienen otro significado. Los puntos de reemplazo están marcados con `REEMPLAZO` en `catalogo.js · loadAccessories`, `productos.js · getProductPage` y `buscar.js · searchResults`.

## Equivalencias CSV → Typesense

Relevado el 2026-12-03, comparando los 1227 documentos (`q=*`) con `demo/fixtures/source/chint-productos.csv`. Los SKU de las dos fuentes son los mismos.

### Identificación, clasificación y archivos

| Columna del CSV | Fixture (`productos.json`) | Typesense | Notas |
| --- | --- | --- | --- |
| `SKU` | `sku` | `id` (y `sku`) | |
| `CodBarra_Unitario` | — | `codbarra_unitario` | No se usa |
| `Descripcion` | `description` | `descripcion` | |
| `Marca` | — | `marca` | Siempre «Chint». No se usa |
| `Macro_Familia` | `macro` | `macro_familia` | **Array** de un valor |
| `Familia` | `family` | `familia` | **Array** de un valor |
| `Sub_Familia` | `subfamily` | `sub_familia` | **Array** (7 vacíos) |
| — (`chint-filtros.csv`: Variante / Categoría) | `families[].types` | `tipo_subfamilia` | `Categoría` 623, `Filtros` 562, vacío 42. Los valores cambiaron respecto del análisis del CSV |
| — | — | `agrupar_como` | En el schema, vacío en todos |
| — | — | `serie` | En el schema (está en `query_by`), vacío en todos |
| — | — | `grupo_accesorio` · `compatible_con` | Eliminados el 2026-12-09: ya no se envían (el esquema de Typesense puede conservarlos hasta quitarlos con el `PATCH` de `docs/sincronizacion.md` §7.2) |
| `Alto_cm` · `Ancho_cm` · `Largo_cm` · `Peso_kg` | `size` | `alto_cm` · `ancho_cm` · `largo_cm` · `peso_kg` | Números |
| `Dimensiones_Texto` | — | `dimensiones` | 1 producto |
| `URL_Imagen` | `image` | `url_imagen` | 35 sin imagen; 84 con espacios |
| `URL_Datasheet` | `datasheet` | `url_datasheet` | 163 sin datasheet |
| `URL_Web` | — | `url_web` | Reservado (CMS) |
| `Certificado` | — | `certificado` | Ahora se muestra en la ficha (Normas y certificaciones) |
| — | — | `especificaciones` | Nuevo: `{ campo, nombre, valor }` con todos los atributos |
| — | — | `sincronizado` | Interno, se ignora |
| — | — | `destacado` | `int32` opcional: orden en 01 Home (sin el campo, no es destacado). No es filtro ni especificación |
| — | — | `nuevo` | `bool`: etiqueta «Nuevo» y orden «Novedades». No es filtro ni especificación |

### Características (columnas `U_`)

En el fixture son las claves de `specs`; en Typesense, cada una es un campo de nivel superior y una entrada de `especificaciones`. Regla: sin `U_` y en minúsculas. Los valores de `especificaciones` coinciden con el CSV, salvo correcciones de la base: `corriente` y `peso_kg`.

| Columna del CSV | Typesense |
| --- | --- |
| `U_Proteccion_IP` | `ip` |
| `U_Presicion_medicion` | `precision_medicion` |
| `U_Tension_asilamiento` | `tension_aislamiento` |
| `U_Corriente`, `U_Polos`, `U_Tension`, `U_Potencia`, `U_Contactos_Auxiliares`, `U_Tipo_proteccion`, `U_Cat_Empleo`, `U_Corr_Cortocircuito`, `U_Sensibilidad_fuga`, `U_Tipo_Montaje`, `U_Norma`, `U_Certificados`, `U_vida_electrica`, `U_Vida_mecanica`, `U_Ciclos_Electricos`, `U_Ciclos_Mecanicos`, `U_Tension_impulse_withstand`, `U_activacion`, `U_Nivel_contaminacion`, `U_Categoria_instalacion`, `U_Altitud`, `U_Pantalla`, `U_Humedad_relativa`, `U_Frecuencia_principal`, `U_Temperatura`, `U_Potencia_HP`, `U_Modo_conexion`, `U_Tension_arranque_out`, `U_Corriente_limite`, `U_Comunicacion`, `U_Vida_util`, `U_Corriente_admisible_corta_duracion`, `U_Seccion_cable`, `U_Tiempo_transferencia`, `U_Clase_disparo`, `U_Dimensiones`, `U_Clase_proteccion`, `U_Frecuencia_salida`, `U_Par_arranque`, `U_Entradas_Salidas`, `U_Refrigeracion`, `U_Modulo_frenado`, `U_Categoria` | el mismo nombre en minúsculas sin `U_` (`corriente`, `polos`, `tension`…) |

Los campos de filtro de nivel superior (`polos`, `corriente`, `tension`, `potencia`, `contactos_auxiliares`, `tipo_proteccion`, `cat_empleo`, `corr_cortocircuito`) vienen **normalizados** y no siempre coinciden con `especificaciones`: por ejemplo `1P+N` contra `1PN`, `3X450 VCA` contra `3x450 VCA`. `tipo_proteccion` solo trae los valores válidos (244 contra 769 en `especificaciones`).

### Columnas del CSV que no están en Typesense

- Vacías en el CSV: `Material`, `Color`, `Soporte`, `Alimentacion`, `Tension_Salida`, `Potencia_Max`, `Lumenes`, `Ancho_Banda`.
- Duplicadas de una `U_`: `Tipo_Montaje`, `IP`, `Corriente`, `Polos`, `Ciclos_Electricos`, `Ciclos_Mecanicos`, `Tension_Entrada` (= `U_Tension`), `Potencia_Nominal` (= `U_Potencia`), `Temp_Color` (= `U_Temperatura`).

### Lo que falta en Typesense

- `agrupar_como` y `serie` están en el schema; `serie` está vacía en los 1227 documentos. `grupo_accesorio` y `compatible_con` se eliminaron (2026-12-09).
- Sin campo: grupo de cada característica, productos relacionados, nombre comercial, resumen, nombre visible de familias, imagen de categoría y familia, explicación de cada característica, y otros tipos de descarga además de la ficha técnica.

## Formato de textos

`texto.js` (`sentenceCase`, `stripParent`) y `nombres.js` (`macroName`, `familyName`, `typeName`) pasan las descripciones y los nombres de categoría, familia, subfamilia y tipo a minúsculas con mayúscula inicial y sacan lo que repite el padre (decisiones 2026-12-09). Los códigos (`macro`, `family`, `sku`) quedan como vienen. Siglas nuevas: sumarlas a `KNOWN` en `texto.js`.
