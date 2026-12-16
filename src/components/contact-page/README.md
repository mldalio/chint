# chint-contact-page

Figma: [09 Contacto — dirección D (elegida) · 1635:4074](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1635-4074): Desktop 1440 ([1639:5903](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1639-5903)) y Mobile 390 ([1640:4621](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1640-4621)). Banda con título y bajada; la tarjeta se monta `space/section/lg`. Campos por tipo y formulario enviado: propuesta anterior [1628:6050](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1628-6050) (Garantía `1628:4031`, Trabajá con nosotros `1628:4229`, enviado `1628:4329`). Captura del sitio actual: [image 1 · 984:16605](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=984-16605).

> Composición de la página 09 Contacto (no es un componente de 00 Componentes). Usa tab/list con tab/choice (tipo de consulta), field/dropdown (Provincia, Área), field/text (`1624:5192`), field/file (`1625:5143`), breadcrumbs y button.

```html
<chint-contact-page>
  <img slot="hero-image" src="…" alt="">
  <h1 slot="title">¿Dudas, consultas, sugerencias? ¡Escribinos!</h1>
  <p slot="lead">Elegí el tipo de consulta, completá el formulario y te respondemos a la brevedad.</p>
  <chint-breadcrumbs slot="breadcrumbs"><a href="/">Inicio</a><span>Contacto</span></chint-breadcrumbs>
  <h2 slot="types" data-chint-type="tecnicas" data-chint-icon="wrench">Consultas Técnicas</h2>
  <p slot="descriptions" data-chint-type="tecnicas">Consultas sobre productos, instalación, compatibilidad o documentación técnica.</p>
  <h2 slot="types" data-chint-type="comerciales">Consultas Comerciales</h2>
  <p slot="descriptions" data-chint-type="comerciales">Precios, disponibilidad, distribuidores y pedidos.</p>
  <h2 slot="types" data-chint-type="garantia">Proceso de Garantía</h2>
  <p slot="descriptions" data-chint-type="garantia">Completá los datos de la compra y adjuntá el ticket o la factura del producto.</p>
  <h2 slot="types" data-chint-type="trabajo">¡Trabajá con nosotros!</h2>
  <p slot="descriptions" data-chint-type="trabajo">Completá tus datos, elegí el área que te interesa y adjuntá tu CV.</p>
</chint-contact-page>
```

navbar y footer no son parte del componente: van en la página (demo: `demo/contacto.html`, que `npm run dev` sirve en `/contacto`).

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Foto del encabezado | slot `hero-image` | `<img>` | — | Banda detrás del título, `object-fit: cover` anclada abajo, velo `color/bg/brand` a `opacity/scrim`, sin onda. La tarjeta se monta `space/section/lg` sobre esa banda; debajo el fondo es `color/bg/page`. Con `width` y `height`. |
| Título | slot `title` | `<h1>` | — | `role/heading-1` en `color/text/inverse`, centrado. En Mobile, alineado a la izquierda. |
| Bajada | slot `lead` | `<p>` | — | `role/body-lg` en `color/text/inverse`, debajo del título (`space/gap/sm-md`). |
| Migas | slot `breadcrumbs` | `<chint-breadcrumbs>` | — | Arriba de la foto, en el gutter. |
| Tipos de consulta | slot `types` | un `<h2>` por tipo, con `data-chint-type` | — | Una pestaña tab/choice por h2, con el ícono de Lucide de `data-chint-icon`. En Mobile el h2 del tipo elegido se muestra arriba del formulario (`role/heading-2`); en Desktop queda en el HTML, oculto a la vista, porque el nombre ya está en la pestaña. `data-chint-type` es el valor de `?tipo=`. |
| Descripción de cada tipo | slot `descriptions` | un `<p>` por tipo, mismo `data-chint-type` | — | `role/body` en `color/text/secondary`. Opcional. |
| — | `endpoint` | URL | `config.contactEndpoint` | Destino del envío. Sin destino, el envío falla con aviso. |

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
- Distribución: banda con el título y, montada `space/section/lg`, la tarjeta (hasta 2 × `layout/measure-wide`). Pestañas en fila desde 1200; Layout Vertical por debajo; 2 × 2 en Mobile.
- Validación al enviar: cada campo marca su error (`aria-invalid`, icon/alert + mensaje `role/body-sm` en `color/text/error`, con `aria-describedby`) y el foco va al primero con error. Después del primer intento, cada campo se vuelve a validar mientras se corrige.
- field/file: la zona punteada es el `<label>` de un `<input type="file">` oculto a la vista (no al teclado; el anillo de foco se dibuja en la zona) y acepta arrastrar y soltar. Con un archivo, muestra nombre y peso y un button/icon «Quitar archivo».
- Honeypot (`website`): si un bot lo completa, se simula el envío sin mandar nada.
- Estados: enviando (button `disabled`, `aria-busy`, «Enviando…»), enviado (aviso con título y texto en `bg/success-subtle`; en Trabajá con nosotros, «¡Recibimos tu CV! Muchas gracias.»; el form se vacía; evento `chint:contact-sent`) y error (aviso en `bg/error-subtle`, se conservan los datos). El aviso es una región `role="status"` que siempre está en la página.
- Demo: `?envio=ok` simula un envío correcto y `?envio=error` un error del servidor.

## Tokens

- Banda: padding `space/padding/4xl` (Mobile `space/section/padding-top`) y `layout/gutter`. Abajo se suma `space/section/lg`, que es el montaje de la tarjeta.
- Título y bajada: gap `space/gap/sm-md`, `color/text/inverse`.
- Tarjeta: `color/bg/page`, borde `color/border/subtle`, `radius/xl`, `elevation/overlay`, padding `space/padding/xl-2xl` (Mobile `space/padding/lg`), gap `space/gap/xl`.
- `space/gap/lg` entre filas y campos.
- field/text: control de 58 (padding `space/padding/md`, `radius/lg`, relleno gris plano —mezcla 50 % de `color/bg/soft` y `color/bg/subtle`, sin token: **TODO** tokens—, sin borde ni sombra, `role/body`, placeholder `color/text/tertiary`), etiqueta `role/body` en `color/text/secondary` con gap `space/gap/sm`. Hover: fondo `color/bg/page` y anillo `border/strong` en `color/border/brand-soft`. Focus: fondo blanco, línea `border/default` en `color/border/brand` por fuera y el anillo por dentro (decisión 2026-12-15; **TODO** diseño: reflejarlo en Figma). Error `color/border/error`. Área de texto de 4 líneas como mínimo.
- field/dropdown: el mismo relleno gris y los mismos hover y foco, pisados desde la página (`::part(control)` y `::part(label)`).
- field/file: `color/bg/subtle`, borde punteado `color/border/control`, `radius/lg`, padding `space/padding/lg`; icon/upload en `color/icon/brand`; acción `role/body-strong` en `color/text/link`.
- Enviar: button Primary lg (a todo el ancho en Mobile) y nota `role/body-sm` en `color/text/tertiary`.

## Pendientes (TODO)

- field/text y field/file viven dentro de este componente: pasarlos a `<chint-field-text>` y `<chint-field-file>` cuando otro componente los use.
- Textos nuevos de la propuesta (bajada, descripciones, placeholders, ayudas y mensajes): a revisar por el equipo. La descripción de Consultas Comerciales no está en Figma.
- Foto propia del encabezado (la demo usa el skyline de 05 Descargas, extendido hacia arriba con su color de cielo).
- field/dropdown: en Figma, el borde `border/control`, la sombra y la etiqueta `role/body-sm` están pisados en la instancia (el set Size=sm usa `border/default` sin sombra y `role/body`).
- Garantía y Trabajá con nosotros no entran en 1440 × 900 (zona del archivo).
- Sin token: el punteado de field/file.
- Aviso de envío sin componente en Figma.
- reCAPTCHA de la captura: no se construye (AGENTS.md pide honeypot).
- Qué campos son obligatorios (hoy todos) y destino del envío (`config.contactEndpoint`, webhook de n8n) con soporte de archivos.
