# Sincronización de datos: de SAP a la web

Cómo llega un producto desde SAP hasta el sitio, qué hace cada pieza y dónde se cambia cada cosa. Es un documento de lectura: se actualiza cada vez que cambia una pieza (la sección 7 dice cuáles cambian con lo previsto el 2026-12-04).

> **Repo público:** acá no van URLs de la API, IDs de planillas, webhooks ni claves. Cada pieza guarda los suyos (propiedades del script, credenciales de n8n). Si hace falta citar uno, se nombra («la planilla Base API»), no se pega.

- Qué lee la web de Typesense y cómo: [`src/data/README.md`](../src/data/README.md).
- Campos de la colección: [`typesense-schema.md`](./typesense-schema.md).
- Decisiones con fecha: [`decisiones.md`](./decisiones.md).

---

## 1. El recorrido completo

```mermaid
flowchart LR
  SAP["SAP<br/>(API de ítems)"] -->|"menú API SKUs<br/>manual"| A["Planilla<br/>Base API"]
  A -->|"menú Typesense → Sincronizar<br/>manual"| B["Planilla<br/>Base Typesense"]
  M["Columnas amarillas<br/>(a mano)"] --> B
  B -->|"n8n<br/>(webhook o manual)"| T["Typesense<br/>colección chint_productos"]
  T -->|"search key<br/>de solo lectura"| W["Sitio web<br/>(componentes chint-*)"]
```

| # | Pieza | Qué hace | Quién la mueve | Dónde vive el código |
| --- | --- | --- | --- | --- |
| 1 | **Base API** | Copia la API de SAP a una hoja: un producto por fila, un atributo por columna | Una persona del equipo, a mano | Script «API SKUs» (Apps Script de la planilla) |
| 2 | **Base Typesense** | Copia Base API, suma las columnas amarillas (completadas a mano), hereda valores, registra altas y bajas y avisa por email | Una persona del equipo, a mano | Archivo `Typesense.gs` (mismo proyecto de Apps Script) |
| 3 | **n8n** | Lee Base Typesense, limpia los valores de los filtros y sube todo a Typesense; borra los productos que ya no están | Se ejecuta solo (webhook) o a mano en n8n | Flujo de n8n, nodo «Transformar a Typesense» |
| 4 | **Typesense** | Guarda un documento por SKU y busca | — | Servidor de Typesense (esquema de la colección) |
| 5 | **Web** | Lee Typesense en vivo y arma listados, filtros y fichas | — | Este repo, `src/data/` |

**Nada se sincroniza solo de punta a punta.** Los pasos 1 y 2 son manuales; el paso 3 es automático solo si se cargó el webhook de n8n (sección 4).

### Uso diario, en orden

1. Planilla → menú **API SKUs → Actualizar todos los SKUs** (tarda unos minutos).
2. Planilla → menú **Typesense → Revisar antes de sincronizar** (opcional: muestra altas, bajas y cambios sin tocar nada).
3. Planilla → menú **Typesense → Sincronizar**.
4. Si llegó el email con tareas, completar las columnas amarillas que pide (sección 3).
5. Si el webhook no está cargado, correr el flujo en n8n **después** de sincronizar.
6. Recargar la web: los datos se ven sin compilar ni subir código.

---

## 2. Pieza 1 · Base API (script «API SKUs»)

**Qué hace.** Pide a la API de SAP los ítems de una marca (`chint`), página por página, y reescribe la pestaña **Base API** completa.

- **Se mueve desde el menú «API SKUs»:** *Actualizar todos los SKUs* (marca fija `chint`), *Actualizar por marca…* y *Configurar API key*.
- **Columnas de la hoja:** los campos base de la API (menos los de `EXCLUIR`) y, a continuación, **una columna por cada atributo** de `JSON_Atributos`, con el encabezado `Clave | Descripción` (por ejemplo `U_Corriente | Corriente`). Una columna nueva de SAP aparece sola.
- **Cada corrida borra y reescribe** la hoja entera (contenido y colores). Por eso nada que se escriba a mano va en esta pestaña.
- **Límites:** pausa de 200 ms entre páginas, tope de 200 páginas y corte a los 5 minutos (Apps Script corta a los 6). Si se corta, avisa y se puede probar por marca.
- **API key:** se guarda en las propiedades del script con *Configurar API key*, nunca en el código.
- **`EXCLUIR`:** lista de columnas de SAP que no se copian (precios, packaging, atributos de otras líneas como cámaras o luminarias). Para sumar o sacar una, se edita esa lista en el script.
- **`verColumnas()`:** función de diagnóstico para ver cómo nombra la API sus columnas cuando quedan de más.

**Cómo cambiarlo**

| Quiero… | Dónde |
| --- | --- |
| Que no se copie una columna de SAP | Agregarla a `EXCLUIR` y volver a actualizar |
| Traer otra marca | *Actualizar por marca…* |
| Cambiar la API key | *Configurar API key* |

---

## 3. Pieza 2 · Base Typesense (archivo `Typesense.gs`)

**Qué hace.** Convierte Base API en la hoja que lee n8n. No modifica el script de la pieza 1.

### 3.1 Qué contiene la pestaña

- **Columnas grises:** copia exacta de Base API (mismas columnas, mismo orden). Las escribe el script en cada sincronización; si SAP agrega o saca una, aparece o desaparece. **No se editan a mano** (tienen protección con aviso).
- **Columna `Imagen`:** vista previa de `URL_Imagen`, para reconocer el producto. Es una fórmula; no viene de SAP ni se sube.
- **Columnas amarillas (`MANUALES`):** las completa el equipo. Hoy: `Agrupar_Como`, `Tipo_Subfamilia`, `Grupo_accesorio`, `Serie`, `Compatible_con` (van después de `Sub_Familia`). **`Grupo_accesorio` y `Compatible_con` se eliminan** (sección 7). Cada encabezado tiene una nota que explica cómo completarla.
- **Pestañas ocultas:** `Bajas` (productos que SAP dio de baja, con sus valores amarillos) y `Registro` (una fila por corrida: fecha, usuario, cantidades y resultado).

### 3.2 Qué hace *Sincronizar*

1. Lee Base API y valida que existan `SKU`, `Familia` y `Sub_Familia` y que haya productos. Si no, no cambia nada.
2. Compara con la sincronización anterior: **altas** (SKU nuevos), **bajas** (SKU que ya no están), **columnas nuevas o quitadas** y **productos con datos cambiados**.
3. Si las bajas superan el 20 % de los productos (`MAX_BAJAS`), pide confirmación: puede ser que Base API haya quedado incompleta.
4. **Hereda valores** para no completar fila por fila: lo que se elige en una fila se copia a las vacías de su grupo. `Agrupar_Como` y `Grupo_accesorio` se copian por subfamilia; `Tipo_Subfamilia`, por familia. Si dentro de un grupo hay dos valores distintos, no copia nada y lo avisa como inconsistencia.
5. Guarda las bajas en `Bajas` (si un SKU vuelve, recupera sus valores amarillos) y reescribe la hoja con colores, notas, desplegables y protecciones.
6. Llama al webhook de n8n (si está cargado) y manda el email de aviso (si hay destinatarios).
7. Anota la corrida en `Registro`.

Menú **Typesense**: *Sincronizar*, *Revisar antes de sincronizar*, *Configuración → Ayuda · Emails de aviso · Webhook de n8n*. Si el menú desaparece (se dio de baja la cuenta que lo instaló), se corre `ts_instalarMenu` una vez desde Extensiones → Apps Script.

### 3.3 El email de aviso

Cada sección dice qué pasó y **qué hacer** (o que no hace falta nada). Primero van las que piden acción y después las informativas. Si no cambió nada, no se manda. Los avisos son:

| Aviso | ¿Hay que hacer algo? |
| --- | --- |
| SAP sacó una columna que alimenta un filtro | Sí: revisar `CAMPOS` en n8n (sección 4) |
| SAP sacó otras columnas | No: ese dato deja de verse en la ficha |
| SAP agregó columnas | No: aparecen solas en la ficha. Solo si deben ser **filtro**, hay que sumarlas (sección 6) |
| Subfamilias nuevas | Sí: completar las columnas amarillas de una fila de cada una |
| Accesorios nuevos sin `Grupo_accesorio` | Sí |
| Valores distintos dentro de una misma subfamilia o familia | Sí: dejar un solo valor |
| SKU repetidos en Base API | Sí: avisar a Sistemas |
| n8n no respondió bien | Sí: correr el flujo a mano |
| Productos nuevos, cambiados o dados de baja | No |

### 3.4 `COLUMNAS_FILTRO`

Lista de columnas de Base API que alimentan los filtros de la web. Sirve solo para el email: si SAP saca o renombra una, avisa que hay que revisar n8n. **Tiene que mantenerse igual que `CAMPOS` y `FILTROS` de n8n** (ver «Tres lugares» en la sección 6).

---

## 4. Pieza 3 · n8n (nodo «Transformar a Typesense»)

**Qué hace.** Lee todas las filas de Base Typesense (una por ítem), arma un documento por SKU con la forma de Typesense y los envía en **lotes de 20** al *Bulk Upsert* de la colección `chint_productos`. Después, el nodo «Verificar subida» **borra de Typesense los documentos que no se subieron en esta corrida**, que son los productos que ya no están en la hoja; si la subida falló, no borra nada.

> Esta sección describe el nodo «Transformar a Typesense», que es el que tiene la lógica. Los nodos que leen la hoja, hacen el *Bulk Upsert* y «Verificar subida» solo se conocen por los comentarios del código; si cambian, se actualiza acá.

**Disparo:** con el webhook cargado en el menú Typesense (*Configuración → Webhook de n8n*), el flujo corre al sincronizar. Sin webhook, se ejecuta a mano en n8n, siempre después de sincronizar.

### 4.1 Cómo se arma cada documento

- **`id` = SKU**, y todos los documentos de una corrida llevan `sincronizado` (la hora de la corrida): así se detectan las bajas.
- **Columnas fijas (`FIJAS`):** nombre en la hoja → campo de Typesense (`Descripcion` → `descripcion`, `Familia` → `familia`, `URL_Imagen` → `url_imagen`…). Los medidas (`alto_cm`, `ancho_cm`, `largo_cm`, `peso_kg`) van como número. `macro_familia`, `familia`, `sub_familia`, `agrupar_como` y `compatible_con` son listas (valores separados por `;`; `compatible_con` también acepta coma).
- **Atributos automáticos:** **toda columna que no es fija ni está en `SKIP` pasa a ser un campo propio**, con nombre limpio (sin `U_`, sin tildes, en minúsculas): `U_Norma | Norma` → `norma`. Una columna nueva de SAP entra sola, sin tocar n8n.
- **`especificaciones`:** además, todos los atributos van juntos en una lista `{ campo, nombre, valor }` con el texto tal cual SAP. Es lo que muestra la ficha técnica. No se indexa (no se busca ni se filtra por ahí).
- **Valores vacíos o `-`:** el campo no se envía.

### 4.2 Lo que se puede tocar en el nodo

| Constante | Para qué | Ejemplo |
| --- | --- | --- |
| `CAMPOS` | SAP trae un mismo dato en dos columnas: cuál se usa primero | `corriente: ['Corriente', 'U_Corriente | Corriente']` |
| `RENOMBRAR` | Nombre de campo distinto al automático (corregir un typo de SAP) | `presicion_medicion` → `precision_medicion` |
| `ETIQUETAS` | Nombre con que se ve el atributo en la ficha si el de SAP no sirve | `ip` → «Protección IP» |
| `FILTROS` | Cómo se limpia el valor de cada campo que es filtro | `polos`: «Bipolar», «2 polos» y «2P» → `2P` |
| `FIJAS` · `LISTAS` · `NUMEROS` | Columnas con nombre fijo, listas y números | — |
| `SKIP` | Columnas que no se envían | `Imagen` |

### 4.3 `FILTROS`: por qué existen

Los filtros de la web se arman con los valores que hay en Typesense, así que tienen que ser parejos («16 A», no «16A» / «16 A» / «0.2083333333»). Para cada campo con función en `FILTROS` (hoy: `polos`, `corriente`, `tension`, `potencia`, `ip`, `corr_cortocircuito`, `sensibilidad_fuga`, `contactos_auxiliares`, `cat_empleo`, `tipo_proteccion`) el valor se normaliza; **si no tiene la forma esperada, el campo no se envía** y el producto simplemente no aparece en ese filtro. La ficha sigue mostrando el texto original de SAP. Un campo sin función en `FILTROS` se envía tal cual.

---

## 5. Typesense y la web

### 5.1 El esquema de la colección

La colección `chint_productos` tiene un **esquema explícito** (no detecta campos solos). Resumen, de la exportación del 2026-12-04:

| Grupo | Campos | Notas |
| --- | --- | --- |
| **Obligatorios** | `sku`, `descripcion`, `macro_familia`, `familia`, `sincronizado` | Un producto sin alguno de estos **es rechazado** por el *Bulk Upsert* y no llega a la web. Hay que vigilar que SAP no mande un producto sin familia |
| **Navegación** (facet, listas `string[]`) | `macro_familia`, `familia`, `sub_familia`, `agrupar_como` | `sub_familia` y `agrupar_como` opcionales |
| **Filtros de atributos** (facet, `string`) | `polos`, `corriente`, `tension`, `potencia`, `ip`, `contactos_auxiliares`, `tipo_proteccion`, `cat_empleo`, `corr_cortocircuito`, `sensibilidad_fuga` | Son los mismos de `FILTROS` en n8n y de `typesense.facets` en el repo |
| **Accesorios** | `grupo_accesorio` (facet), `compatible_con` (`string[]`, no facet), `serie` (`string`, no facet) | Los tres hoy sin datos en la web (ver sección 7) |
| **Decisión de navegación** | `tipo_subfamilia` (`string`, no facet) | «Categoría» o «Filtros» |
| **Atributos para buscar o mostrar** (`string`, sin facet) | `tipo_montaje`, `temperatura`, `norma`, `certificado`, `vida_mecanica`… (unos 35) | Se indexan para la búsqueda de texto |
| **Medidas** (`float`, ordenables) | `alto_cm`, `ancho_cm`, `largo_cm`, `peso_kg` | |
| **Sin indexar** (`index: false`) | `marca`, `url_imagen`, `url_datasheet`, `url_web`, `especificaciones` (`object[]`) | Se guardan y se leen, pero no se buscan ni se filtran |

- **El esquema es una lista cerrada.** Un atributo nuevo de SAP que n8n envía y **no está en el esquema** se guarda y la web puede leerlo, pero **no se puede filtrar, contar ni buscar**. Para que sea filtro hay que agregarlo al esquema con `facet: true`.
- **Búsqueda de texto:** `token_separators` es `-` y `/`, así que «NXB-63» se busca también como «NXB» y «63». Los campos donde busca la web están en `typesense.queryBy` del repo (`descripcion`, `sku`, `sub_familia`, `familia`, `serie`).
- **Eliminar un campo del esquema** (`serie`, `agrupar_como`…): antes hay que sacarlo de `typesense.queryBy` y `typesense.facets` en `src/data/typesense.config.js`; si no, la web pide un campo que ya no existe y Typesense responde con error. `serie` está en `queryBy` hoy.

### 5.2 Cómo lee la web

- La web consulta Typesense en vivo con una **search key de solo lectura** (limitada a `chint_productos`); nunca usa la admin key. Los cambios de datos se ven recargando la página.
- Qué campos usa cada pantalla, qué regla muestra un filtro y cómo se arman variantes y accesorios: [`src/data/README.md`](../src/data/README.md).
- Los filtros que la web ofrece son los de `typesense.facets` en `src/data/typesense.config.js`. Un campo de Typesense que no esté ahí no es filtro, aunque llegue.

---

## 6. Cómo cambiar cada cosa

### Tres lugares (más uno) donde se definen los filtros

| # | Dónde | Qué define |
| --- | --- | --- |
| 1 | `COLUMNAS_FILTRO` en `Typesense.gs` | Solo el aviso por email |
| 2 | `CAMPOS` y `FILTROS` en n8n | Qué columna alimenta el campo y cómo se limpia el valor |
| 3 | Esquema de Typesense (`facet: true`) | Qué campos se pueden filtrar y contar; un campo fuera del esquema no es filtro |
| 4 | `typesense.facets` en este repo | Qué campos muestra la web como filtro |

Hoy un filtro nuevo hay que sumarlo en los cuatro. Es el punto más frágil del recorrido.

### Recetas

| Quiero… | Qué tocar |
| --- | --- |
| **Una columna manual nueva** | Sumarla a `MANUALES` y a `TS_NOTAS` en `Typesense.gs`, sincronizar (aparece en amarillo). Si debe llegar a la web, sumarla a `FIJAS` en n8n y al esquema de Typesense. *Una columna creada a mano sin estar en `MANUALES` se borra en la próxima sincronización; renombrar una de la lista borra sus datos.* |
| **Que SAP mande un dato nuevo y se vea en la ficha** | Nada: columna nueva → atributo automático → `especificaciones` |
| **Que ese dato nuevo sea un filtro** | Los cuatro lugares de arriba. Si el valor viene sucio, sumar su función a `FILTROS` |
| **SAP renombró una columna de un filtro** | Poner el nombre nuevo en `CAMPOS` (n8n) y en `COLUMNAS_FILTRO` (`Typesense.gs`) |
| **Corregir un nombre de campo mal escrito por SAP** | `RENOMBRAR` en n8n (y, si es un filtro, el nombre en el esquema y en `typesense.facets`) |
| **Cambiar cómo se ve el nombre de un atributo en la ficha** | `ETIQUETAS` en n8n |
| **Que un producto deje de verse** | Que SAP lo dé de baja: la sincronización lo saca de Base Typesense y n8n lo borra de Typesense |
| **Recuperar un SKU dado de baja** | Si vuelve en Base API, recupera sus valores amarillos desde `Bajas` |
| **Cambiar el tope de bajas, los destinatarios o el webhook** | `MAX_BAJAS` en `Typesense.gs`; menú *Typesense → Configuración* |

---

## 7. Cambios previstos (decisiones del 2026-12-04)

> **Previsto, todavía sin hacer.** Esta sección es el plan; las secciones 2 a 6 describen cómo funciona hoy. Cuando se haga cada paso se tacha acá y se actualiza el resto del documento.

### 7.1 Qué cambia

| Dato | Hoy | Decisión |
| --- | --- | --- |
| `Grupo_accesorio` (amarilla) | Título bajo el que sale cada accesorio en la ficha | **Se elimina** |
| `Compatible_con` (amarilla, por serie) | Qué series acepta cada accesorio | **Se elimina** |
| `Acc_1`, `Acc_2`, `Acc_3`… (de SAP) | No existen | **Nuevas, vienen de SAP.** Una columna por accesorio vinculado, con su SKU. Reemplazan a las dos de arriba: el vínculo pasa a ser **por SKU y no por serie**. No traen el nombre del tipo de accesorio |
| Nombre del tipo de accesorio («Bobinas», «Contactos auxiliares»…) | Lista cerrada en `GRUPOS_ACCESORIO` (`Typesense.gs`) | **Se define aparte, a mano, más adelante.** `TODO` (equipo): dónde vive (en el código de la web, en una planilla o en n8n) |
| `Agrupar_Como` (amarilla, por subfamilia) | Nombre del tipo de producto en el nivel 3 | **Se conserva mientras SAP no lo mande.** Cuando SAP envíe la distinción como atributo, se elimina |
| `Tipo_Subfamilia` (amarilla, por familia) | «Categoría» o «Filtros» | **Se conserva** |
| `Serie` (amarilla) | Hoy sin datos | **Se conserva.** Ya no se usa para accesorios; sirve para decidir qué productos son variantes entre sí en la ficha (los atributos dicen *qué cambia*; la serie, *quién va con quién*). A cargar cuando haya datos |
| 3 atributos por producto (de SAP) | No existen | **Nuevos, vienen de SAP.** Distinguen las versiones de un mismo producto. Entran solos como atributos y son los selectores de la ficha. Si deben ser filtros, hay que sumarlos (sección 6) |

`MANUALES` pasa de `['Agrupar_Como', 'Tipo_Subfamilia', 'Grupo_accesorio', 'Serie', 'Compatible_con']` a `['Agrupar_Como', 'Tipo_Subfamilia', 'Serie']`.

### 7.2 Qué borrar de `Grupo_accesorio` y `Compatible_con`, y dónde

**Orden importante:** primero el código que las usa, después las columnas y por último los campos. Si se borran las columnas de la hoja antes de editar `Typesense.gs`, el script falla (usa esas columnas sin comprobar que existan).

**1 · Este repo** (`src/data/typesense.config.js`)
- [ ] Sacar `'grupo_accesorio'` de `typesense.facets`. Si no, después de borrar el campo de Typesense, la web pide un facet que no existe. `compatible_con` no está en la configuración.
- [ ] Más adelante, al leer `Acc_N`: reemplazar los puntos marcados `REEMPLAZO` (`catalogo.js · loadAccessories`, `productos.js · getProductPage`, `buscar.js · searchResults`) y borrar `accesorios-inferidos.json` y su script.

**2 · `Typesense.gs`** (Apps Script de la planilla). Sacar de:
- [ ] `TS_CFG.MANUALES`: `'Grupo_accesorio'` y `'Compatible_con'`.
- [ ] `TS_NOTAS`: las dos notas.
- [ ] `TS_CFG.GRUPOS_ACCESORIO` (la lista completa) y `PREFIJO_ACCESORIO`.
- [ ] `ts_calcular_`: la herencia de `Grupo_accesorio` (`ts_heredar_(… 'Grupo_accesorio' …)`), `accesoriosSinGrupo`, `accesoriosSinCompat`, `altasSinGrupo` y sus campos en `resumen` y en el objeto que devuelve.
- [ ] `ts_formato_`: el desplegable de `Grupo_accesorio` y la regla naranja de `Grupo_accesorio` y `Compatible_con` (el bloque de `reglas`).
- [ ] `ts_textoResumen_`, `ts_enviarAviso_` (secciones «Accesorios nuevos sin Grupo_accesorio» y la mención de `Grupo_accesorio` en «Subfamilias nuevas») y `ts_anotarRegistro_` (columnas «Accesorios sin grupo» y «Accesorios sin compatibilidad»).
- [ ] `COLUMNAS_FILTRO` no cambia.
- [ ] Después, sincronizar: las dos columnas desaparecen de Base Typesense (el encabezado sale de Base API + `MANUALES`). En la pestaña oculta `Bajas` pueden quedar sus columnas viejas; no molestan y se pueden borrar a mano.
- [ ] Las columnas `Acc_N` aparecen solas, en gris, como cualquier columna de SAP.

**3 · n8n** (nodo «Transformar a Typesense»)
- [ ] `FIJAS`: sacar `Grupo_accesorio: 'grupo_accesorio'` y `Compatible_con: 'compatible_con'`.
- [ ] `LISTAS`: sacar `'compatible_con'`, y en el armado de listas la línea especial de `compatible_con` (`const sep = nombre === 'compatible_con' ? … `).
- [ ] Si se deja sin hacer no rompe: sin columna, el campo no se envía. Pero conviene limpiarlo.
- [ ] ⚠️ **`Acc_N` entra como atributo automático** (`acc_1`, `acc_2`…) y aparecería como filas de la ficha técnica y como campos fuera del esquema. Antes de que SAP las mande hay que decidir: excluirlas (`SKIP` solo acepta nombres exactos: hay que agregar una regla para `/^Acc_\d+$/`) o enviarlas como un campo propio de accesorios (por ejemplo `accesorios: ['SKU', …]`). `TODO`: forma del campo y máximo de columnas `Acc_N`.

**4 · Typesense** (esquema de `chint_productos`; se hace con la admin key, fuera del repo)
- [ ] Quitar los dos campos, **después** de los pasos 1 a 3:

```json
PATCH /collections/chint_productos
{ "fields": [ { "name": "grupo_accesorio", "drop": true }, { "name": "compatible_con", "drop": true } ] }
```

- [ ] Si se manda un campo de accesorios nuevo, agregarlo al esquema (por ejemplo `string[]` sin indexar; el esquema ya tiene `enable_nested_fields`).
- [ ] Los documentos ya cargados se reemplazan en la próxima corrida de n8n (el *upsert* pisa el documento completo).

**5 · Documentación** (cuando se haga): este documento (secciones 3, 4, 5 y 6), `src/data/README.md` y `docs/typesense-schema.md`.

### 7.3 Lo que sigue abierto

- Dónde se define el nombre del tipo de accesorio.
- Forma del campo de accesorios en Typesense y cuántos `Acc_N` habrá.
- Dirección del vínculo: si `Acc_N` está en el producto principal (lista sus accesorios) o en el accesorio (lista los productos a los que va). `TODO`: confirmar con SAP.
- Qué atributos son los 3 de SAP y si alguno es filtro.
- Cuándo se elimina `Agrupar_Como` (cuando SAP mande la distinción) y si `Tipo_Subfamilia` se puede derivar.
