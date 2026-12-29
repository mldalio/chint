---
name: auditoria-wc
description: Audita web components nativos con Shadow DOM, Vite, Storybook y design tokens que se publican en Webflow como custom code. Usar cuando se pida auditar o revisar componentes, tokens, stories, build o integración con Webflow.
---

# Alcance
- Proyecto: sitio de Chint Argentina, en Webflow con custom code servido por jsDelivr y datos en Typesense.
- Las páginas a auditar se indican en cada pedido. Si no se indican, preguntar antes de empezar.
- Auditar los componentes que usan esas páginas, más sus dependencias: tokens, estilos base, utilidades, íconos (Lucide) y datos.
- Listar los demás componentes como "fuera de alcance", sin auditarlos.
- Cada auditoría va en su carpeta: auditoria/<AAAA-MM-DD>-<nombre>/ (por ejemplo auditoria/2026-12-28-productos-ficha/). Si un pedido menciona auditoria/01-mapa.md u otro informe, usar el de esa carpeta.
- No sobrescribir auditorías anteriores. Antes de empezar, leer los informes finales anteriores (auditoria/*/00-informe-final.md). Si un componente ya fue auditado, revisar qué cambió desde el commit de esa auditoría (git diff <commit>) y si sus hallazgos siguen abiertos.
- El código no debe afectar al resto del sitio. Si un componente compartido cambió, indicar qué otras páginas lo usan.

# Reglas
- Solo auditar. No modificar código, configuración ni dependencias.
- Escribir únicamente dentro de la carpeta de la auditoría en curso. Si un comando genera otros archivos, avisar antes de correrlo.
- auditoria/ no se sube a GitHub: el repo es público y está en .gitignore. Los informes se comparten por un canal privado.
- Leer primero AGENTS.md, CLAUDE.md y README si existen.
- Revisar todos los archivos del alcance. Al final, listar qué se revisó, qué no y por qué.
- Cada hallazgo lleva: ID, severidad, archivo y línea, evidencia, impacto, solución propuesta y esfuerzo (S/M/L).
- Severidad: Crítica (rompe producción o expone datos), Alta (falla funcional o bloquea accesibilidad), Media (deuda con impacto real), Baja (mejora).
- Marcar cada hallazgo como Confirmado (reproducido o visible en el código) o A verificar.
- No inventar resultados. Si algo no se pudo ejecutar, decirlo.
- No copiar claves ni secretos en el informe: indicar solo su ubicación.
- El informe final (00-informe-final.md) anota la fecha y el commit auditado.
- Si hay auditorías anteriores de las mismas páginas o componentes, el informe final lleva una sección "Hallazgos anteriores" con cada ID y su estado: resuelto, abierto o ya no aplica.
- Typesense: usar solo la clave de búsqueda. No crear, modificar ni borrar documentos, colecciones, aliases ni claves. Pedir autorización antes de cualquier prueba de permisos.

# Checklist de Shadow DOM
- Registro: customElements.define protegido contra doble carga; nombres con prefijo propio.
- Constructor: sin leer atributos ni hijos, y sin agregar atributos o hijos al host.
- Ciclo de vida: connectedCallback soporta reconexiones; disconnectedCallback limpia listeners globales, observers, timers y fetch.
- API: observedAttributes completo, sincronización atributo/propiedad sin bucles, booleanos por presencia, propiedades asignadas antes del upgrade.
- Eventos: bubbles y composed según corresponda; detail documentado; uso correcto de composedPath().
- Estilos: tokens por custom properties con fallback justificado, :host con display definido, :host([hidden]), ::part y ::slotted.
- Hojas de estilo compartidas con adoptedStyleSheets cuando evite duplicación.
- @font-face y @property declarados en el documento, no solo dentro del shadow root.
- Slots: contenido por defecto, slotchange y slots vacíos.
- Accesibilidad: foco visible, delegatesFocus, teclado, y referencias por ID (aria-labelledby, label for) que no cruzan shadow roots.
- Formularios: formAssociated, ElementInternals, validación, reset y envío.
- Seguridad: innerHTML con datos externos, URLs sin validar.
- Carga: contenido antes del upgrade, :not(:defined) y saltos de layout.

# Checklist de Webflow
- Límite de 50.000 caracteres por bloque de custom code: medir cada salida real.
- Definir qué va inline y qué va como archivo externo, con versión fija y estrategia de caché.
- Formato del bundle compatible con la forma de carga (type="module" o IIFE).
- Sin rutas absolutas locales, chunks rotos ni variables de entorno sin resolver.
- Orden de carga, y doble carga entre código global y de página.
- Las clases de Webflow no aplican dentro del shadow root; sí pasan las propiedades heredadas y las custom properties.
- Interacciones y formularios nativos de Webflow no deben depender de elementos internos del shadow root.
- Datos del CMS por atributos o slots, con escape de comillas, campos vacíos y HTML.
- Contenido importante para SEO presente en el HTML inicial.
- Código inline sin la secuencia de cierre de script dentro de strings.
