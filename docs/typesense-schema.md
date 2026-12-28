# Esquema de datos

> **Estado (2026-12-03):** Typesense está conectado (colección `chint_productos`, 1227 SKU). Los campos reales de Typesense, la tabla de equivalencias con este CSV y lo que falta están en [`src/data/README.md`](../src/data/README.md). Este archivo describe el CSV exportado de la base maestra (`demo/fixtures/source/chint-productos.csv`, 30/11/2026), que sigue siendo la fuente del fixture de la demo, y sus problemas de calidad. **No inventar campos que no estén en Typesense.**

Archivos fuente:

| Archivo | Qué es |
| --- | --- |
| `demo/fixtures/source/chint-productos.csv` | Base de productos: 1227 filas (una por SKU), 80 columnas |
| `demo/fixtures/source/chint-filtros.csv` | Análisis de filtros por subfamilia: qué columnas sirven de filtro en cada una y si la subfamilia es «Variante» o «Categoría» |

## Campos

### Identificación

| Columna CSV | Uso | Notas |
| --- | --- | --- |
| `SKU` | Identificador del documento | Único en las 1227 filas. Opaco: lleva espacios, `/`, `(` (1055 filas). No se usa como `id` HTML ni como slug |
| *(columna 2, sin nombre)* | — | Vacía en todas las filas. Se ignora |
| `CodBarra_Unitario` | Código de barras | No confiable todavía (ver Calidad de datos) |
| `Descripcion` | Nombre/descripción larga del producto | Viene en mayúsculas en muchas filas; se muestra como llega |
| `Marca` | Marca | Siempre «Chint» |

### Clasificación (navegación y filtros)

| Columna CSV | Uso |
| --- | --- |
| `Macro_Familia` | Nivel 1 (11 valores: Comando motor, Riel DIN, Interruptor caja moldeada, Señalización, Seccionador y conmutador, Medición, Fusible y base, Factor de potencia, Interruptor abierto en aire, Automatismo, Cargador de auto eléctrico) |
| `Familia` | Nivel 2 (56 valores) |
| `Sub_Familia` | Nivel 3 (228 valores) |

### Medidas

`Alto_cm`, `Ancho_cm`, `Largo_cm`, `Dimensiones_Texto`, `Peso_kg` (numéricos con punto decimal).

### Archivos y enlaces

| Columna CSV | Uso | Notas |
| --- | --- | --- |
| `URL_Imagen` | Imagen principal | 35 filas sin imagen; 84 URLs con espacios sin codificar (codificar en `src/data/`) |
| `URL_Datasheet` | Única descarga disponible hoy (PDF) | 163 filas sin datasheet |
| `URL_Web` | — | Casi siempre `https://chint.com.ar` genérico; no sirve como link. Se ignora |

### Especificaciones técnicas

Las columnas que empiezan con `U_` tienen el formato `U_clave | Etiqueta visible` (por ejemplo `U_Corriente | Corriente`). La parte después de `|` es la etiqueta que se muestra en la ficha; el componente no inventa etiquetas.

Hay columnas duplicadas entre una versión simple y una versión `U_` (por ejemplo `Tipo_Montaje` y `U_Tipo_Montaje | Tipo de Montaje`, `Polos` y `U_Polos | Polos`, `Corriente` y `U_Corriente | Corriente`). **Para la ficha se usan solo las `U_`.** `TODO` (equipo): confirmar.

Columnas vacías en todas las filas (se ignoran): `Material`, `Color`, `Soporte`, `Alimentacion`, `Tension_Salida`, `Potencia_Max`, `Lumenes`, `Ancho_Banda`.

## Campos que no salen del CSV

| Campo de Typesense | Tipo | Uso |
| --- | --- | --- |
| `destacado` | `int32`, opcional | Orden en Destacados de 01 Home (1 primero). Sin el campo, no es destacado |
| `nuevo` | `bool` | Etiqueta «Nuevo» y orden «Novedades» de 04 Productos |

Se cargan por SKU en la planilla (columnas `Destacado` y `Nuevo`) y llegan por n8n. No son filtros ni especificaciones.

## Lo que falta en la base

- `TODO` **Grupo de cada característica** (Generales, Eléctricas, Mecánicas e instalación, Normas y certificaciones, de Figma): no hay campo. Provisorio en `src/data/grupos-especificaciones.js` (decisión 2026-12-01).
- `TODO` **Variantes:** no hay campo que agrupe los SKU de un mismo producto ni que diga qué atributos los distinguen. Provisorio: se infiere de `chint-filtros.csv` (decisión 2026-12-01).
- `TODO` **Productos relacionados**, **nombre comercial** corto (Figma: «Bobina 220 VCA»), **resumen** de la ficha y **clasificación de accesorios** (Repuestos · Accesorios · Complementos): no hay campos.
- `TODO` **Explicación de cada característica** (tooltip de la fila de especificaciones): no hay campo.

- **Slug:** no hay columna. Se genera desde el SKU con `src/data/slug.js` (ver `docs/decisiones.md`).
- `TODO` **Accesorios:** no hay campo que vincule un producto con sus accesorios. Mientras tanto, para pruebas, se infieren de la descripción con `scripts/accesorios-inferidos.mjs` (provisorio, ver `docs/decisiones.md`). El equipo revisa `docs/accesorios-revision.csv` para cargar el campo real.
- `TODO` **Descargas:** solo hay un archivo por producto (`URL_Datasheet`). Faltan los demás tipos (catálogo, manual, certificados, CAD…) si el diseño los pide.
- `TODO` **Línea / serie** (NXB, NXC, NXM…): no hay columna; solo está implícita en el SKU.

## Calidad de datos (para corregir en la base, no en el código)

- **Imágenes:** 298 productos se ven sin foto (control del 2026-12-01): 35 sin `URL_Imagen` y 263 con una URL que no responde (262 devuelven 403: el archivo no existe en el bucket; casi todas de `imagescoresabucket`, con espacios o caracteres raros en el nombre). Lista en `docs/imagenes-revision.csv`. El sitio muestra placeholder/image.

- **Códigos de barras:** valores repetidos en distintos productos (`6901800838678` ×5, `6901800632269` ×3, `6941498964952` ×2, entre otros) y valores que no son códigos (`N`, `-`, `0`, `11`, `AX-M6 L`, códigos internos de 6 dígitos).
- **`U_Tipo_proteccion`:** 21 valores que no corresponden a la columna («VERDE», «ROJO», «CURVA B» en contactos auxiliares, «HONGO DE EMERGENCIA» en seccionadores, «TESTER BUSCAPOLO…», descripciones de otros productos).
- **`Certificado`:** mezcla categorías de empleo (`AC-15`), letras (`Y`, `N`) y SKU copiados.
- **Corriente `0.2083333333`** en 9 filas: es «5:00» convertido a fecha por la planilla; el valor real probablemente sea `0,47 A` o `5 A`.
- **Decimales mezclados:** `1,3 A` (coma) en las `U_` y `9.35` (punto) en las medidas.
- **Medidas sospechosas:** `NH40-3150/3CSW` ancho 472 cm, `NJR2-220D` a `NJR2-315D` largo 253 cm.
- **Productos que parecen duplicados:** `NXJ-12V-2Z1(B)` y `NXJ/2Z(B)12VDCPLU` (mismo código 829568).
- **`URL_Web`** apunta a `macroled.com.ar` en los contactores para capacitores NXCC.

Mientras la base no se corrija, `src/data/` muestra los valores como llegan (regla de AGENTS.md: si falta un dato, esa parte no se muestra; no se corrigen datos en el front).
