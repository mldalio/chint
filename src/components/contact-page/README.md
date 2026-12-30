# chint-contact-page

> **Rediseño 2026-12-30, sin Figma:** manda el código. Lo de abajo es el punto de partida (historial).

Figma: [09 Contacto — dirección D (elegida) · 1635:4074](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1635-4074): Desktop 1440 ([1639:5903](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1639-5903)) y Mobile 390 ([1640:4621](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1640-4621)). Campos por tipo y formulario enviado: propuesta anterior [1628:6050](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1628-6050) (Garantía `1628:4031`, Trabajá con nosotros `1628:4229`, enviado `1628:4329`). Captura del sitio actual: [image 1 · 984:16605](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=984-16605).

> Composición de la página 09 Contacto (no es un componente de 00 Componentes). Usa tab/list con tab/choice `glass` (tipo de consulta), accent, field/dropdown (Provincia, Área), field/text (`1624:5192`), field/file (`1625:5143`), breadcrumbs y button.

```html
<chint-contact-page phone="0810-222-2882">
  <img slot="hero-image" src="…" alt="">
  <h1 slot="title">¿Dudas, consultas, sugerencias? ¡Escribinos!</h1>
  <p slot="lead">Elegí el tipo de consulta, completá el formulario y te respondemos a la brevedad.</p>
  <h2 slot="types" data-chint-type="tecnicas" data-chint-icon="cog">Consultas Técnicas</h2>
  <p slot="descriptions" data-chint-type="tecnicas">Consultas sobre productos, instalación, compatibilidad o documentación técnica.</p>
  <h2 slot="types" data-chint-type="comerciales" data-chint-icon="briefcase">Consultas Comerciales</h2>
  <p slot="descriptions" data-chint-type="comerciales">Precios, disponibilidad, distribuidores y pedidos.</p>
  <h2 slot="types" data-chint-type="garantia" data-chint-icon="shield-check">Proceso de Garantía</h2>
  <p slot="descriptions" data-chint-type="garantia">Completá los datos de la compra y adjuntá el ticket o la factura del producto.</p>
  <h2 slot="types" data-chint-type="trabajo" data-chint-icon="users">¡Trabajá con nosotros!</h2>
  <p slot="descriptions" data-chint-type="trabajo">Completá tus datos, elegí el área que te interesa y adjuntá tu CV.</p>
</chint-contact-page>
```

navbar y footer no son parte del componente: van en la página (demo: `demo/contacto.html`, que `npm run dev` sirve en `/contacto`).

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Foto de la portada | slot `hero-image` | `<img>` | — | Única foto de la página. `object-fit: cover` anclada abajo, velo `color/bg/brand` a `opacity/scrim` y onda de marca. Con `width` y `height`. Con `<chint-navbar overlay>` en la página, pasa por debajo del navbar desde 1024. |
| Título | slot `title` | `<h1>` | — | `role/heading-1` en `color/text/inverse`, centrado. En Mobile, alineado a la izquierda. |
| Bajada | slot `lead` | `<p>` | — | `role/body-lg` en `color/text/inverse`, debajo del título (`space/gap/sm-md`). |
| Tipos de consulta | slot `types` | un `<h2>` por tipo, con `data-chint-type` | — | Un botón tab/choice `glass` por h2, con el ícono de `data-chint-icon` (tiene que estar en `src/base/icons-glass-sm.js`). El h2 del tipo elegido va a la izquierda del formulario con accent (`role/heading-2`); en Mobile queda oculto a la vista, porque el nombre ya está en el botón. `data-chint-type` es el valor de `?tipo=`. |
| Descripción de cada tipo | slot `descriptions` | un `<p>` por tipo, mismo `data-chint-type` | — | `role/body-lg` en `color/text/secondary` (`role/body` en Mobile). Opcional. |
| — | `endpoint` | URL | `config.contactEndpoint` | Destino del envío. Sin destino, el envío falla con aviso. |
| — | `phone` | teléfono | — | Se ofrece como link si falla el envío. Sin él, el aviso solo pide probar de nuevo. |

## Campos por tipo

Los del sitio actual, con sus etiquetas (signos de apertura corregidos). Todos obligatorios. Dos campos en una fila van lado a lado desde 768; en Mobile, apilados.

| `data-chint-type` | Campos (`name`) |
| --- | --- |
| `tecnicas`, `comerciales` y cualquier otro | `nombre` · `email` + `telefono` · `ciudad` + `provincia` · `comentario` |
| `garantia` | `nombre` · `email` + `telefono` · `ciudad` + `provincia` · `comercio` · `comentario` · `ticket` (archivo) |
| `trabajo` | `nombre` · `email` + `telefono` · `domicilio` · `localidad` + `provincia` · `area` · `cv` (archivo) |

Provincia: «Seleccione» y las 24 jurisdicciones. Área: «Seleccione» y las 11 del sitio actual. Archivos: hasta 10 MB; ticket en PDF, JPG o PNG; CV en PDF o Word.

Envío por `fetch` (POST). Sin archivo, JSON (igual que antes para Técnicas y Comerciales):

```json
{ "tipo": "Consultas Técnicas", "nombre": "…", "email": "…", "telefono": "…", "ciudad": "…", "provincia": "…", "comentario": "…" }
```

Con archivo (Garantía y Trabajá con nosotros), `multipart/form-data` con `tipo`, los campos del tipo y el archivo (`ticket` o `cv`).

## Comportamiento

- Tipo de consulta: tab/choice, una por h2. El tipo elegido queda en la URL (`?tipo=garantia`) y el formulario toma la descripción de ese tipo. Al cambiar de tipo, los valores de los campos compartidos se conservan y los errores se limpian.
- Distribución: portada; tarjeta de tipos montada `space/section/sm` sobre ella; tarjeta con el texto del tipo (un tercio) y el formulario (dos tercios). Por debajo de 1024 el texto va arriba y los botones pasan a Layout Vertical; en Mobile, 2 × 2. Nada queda fijo al desplazar.
- En Garantía y Trabajá con nosotros, una línea separa los datos personales del resto.
- Enter envía desde cualquier campo de una línea.
- Validación al enviar: cada campo dice qué falta (`aria-invalid`, icon/alert + mensaje `role/body-sm` en `color/text/error`, vinculado al control), un aviso cuenta los que quedan y el foco va al primero. Después del primer intento, cada campo se vuelve a validar mientras se corrige y el aviso baja la cuenta. El archivo se valida apenas se elige.
- Teléfono: 6 dígitos o más, con espacios, puntos, guiones, barras o paréntesis, y un interno opcional («int. 23»).
- Provincia y Área: field/dropdown con `searchable` y `sheet`.
- field/file: la zona punteada es el `<label>` de un `<input type="file">` oculto a la vista (no al teclado; el anillo de foco se dibuja en la zona) y acepta arrastrar y soltar. Con un archivo, muestra nombre y peso y un button/icon «Quitar archivo».
- Honeypot (`website`): si un bot lo completa, se simula el envío sin mandar nada.
- Estados: enviando (button `loading`, `aria-busy`, «Enviando…»; el foco no se pierde), enviado (la confirmación reemplaza al formulario, recibe el foco y ofrece enviar otra consulta; evento `chint:contact-sent`) y error (aviso en `bg/error-subtle`, se conservan los datos y se ofrece `phone`). El aviso es una región `role="status"` que siempre está en la página.
- Demo: `?envio=ok` simula un envío correcto y `?envio=error` un error del servidor.

## Tokens

- Portada: padding `space/padding/4xl` (Mobile `space/section/padding-top`) y `layout/gutter`. Abajo se suma `space/section/sm`, que es el montaje de la tarjeta de tipos.
- Título y bajada: gap `space/gap/sm-md`, `color/text/inverse`.
- Tarjeta de tipos: `color/bg/page`, borde `color/border/subtle`, `radius/xl`, `elevation/overlay`, padding `space/padding/md`.
- Tarjeta del formulario: `color/bg/page`, borde `color/border/default`, `radius/xl`, padding `space/padding/2xl` (Mobile `space/padding/lg`), gap `space/gap/3xl` entre columnas.
- `space/gap/lg` entre filas y campos.
- field/text: control de 58 (padding `space/padding/md`, `radius/lg`, relleno gris plano de formulario (`--chint-field-fill`: `color/bg/subtle`, un escalón más oscuro que el `bg/soft` de los controles de la barra), sin borde ni sombra, `role/body`, placeholder `color/text/tertiary`), etiqueta `role/body-strong` en `color/text/primary` con gap `space/gap/sm`. Hover: fondo `color/bg/page` y anillo `border/strong` en `color/border/brand-soft`. Focus: fondo blanco, línea `border/default` en `color/border/brand` por fuera y el anillo por dentro (decisión 2026-12-15; **TODO** diseño: reflejarlo en Figma). Error `color/border/error`. Área de texto de 4 líneas como mínimo.
- field/dropdown: el mismo relleno gris y los mismos hover y foco, pisados desde la página (`::part(control)` y `::part(label)`).
- field/file: `color/bg/subtle`, borde punteado `color/border/control`, `radius/lg`, padding `space/padding/lg`; icon/upload en `color/icon/brand`; acción `role/body-strong` en `color/text/link`.
- Enviar: button Primary lg (a todo el ancho en Mobile). Nota de obligatorios `role/body-sm` debajo de la descripción.

## Pendientes (TODO)

- field/text y field/file viven dentro de este componente: pasarlos a `<chint-field-text>` y `<chint-field-file>` cuando otro componente los use.
- Textos nuevos de la propuesta (bajada, descripciones, placeholders, ayudas y mensajes): a revisar por el equipo. La descripción de Consultas Comerciales no está en Figma.
- Foto propia del encabezado (la demo usa el skyline de 05 Descargas, extendido hacia arriba con su color de cielo).
- field/dropdown: en Figma, el borde `border/control`, la sombra y la etiqueta `role/body-sm` están pisados en la instancia (el set Size=sm usa `border/default` sin sombra y `role/body`).
- Íconos glass de maletín y personas: provisorios.
- Sin token: el punteado de field/file.
- Aviso de envío sin componente en Figma.
- reCAPTCHA de la captura: no se construye (AGENTS.md pide honeypot).
- Qué campos son obligatorios (hoy todos) y destino del envío (`config.contactEndpoint`, webhook de n8n) con soporte de archivos.
