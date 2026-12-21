# Auditoría de radios (2026-12-21)

Revisión de todos los `border-radius` de `src/components/` contra la escala de DESIGN.md §5 (el radio sale de la **altura del elemento**).

| Token | Valor | Para qué |
| --- | --- | --- |
| `radius/xs` | 4 | Elementos ≤ 20 px de alto: tags, badges, checkbox |
| `radius/sm` | 8 | ~32 px (botón volver, chips) e imágenes dentro de una card |
| `radius/md` | 12 | 40–50 px: botones, buscador, inputs, ítems de menú |
| `radius/lg` | 16 | 56–64 px: filas de lista, ítems de menú mobile |
| `radius/xl` | 24 | Contenedores ≥ 80 px: cards, tarjetas, paneles |
| `radius/full` | 999 | Círculo o pastilla |

## Qué está bien

- **Ningún valor suelto:** todos los radios usan `--chint-radius-*` (los únicos fuera de la escala son `inherit` y `--hole-radius` de code-guide).
- `button-icon` escala con el tamaño (sm 8 · md 12 · lg 16), `button` usa md, y cards de producto, categoría, familia y blog usan xl con la imagen interior en sm (xl − padding). Pastillas y círculos (chips, tag-feature, carousel, control-radio) usan full.
- Los `xs` de focos y detalles internos (breadcrumbs, footer, navbar, faq, filter-group-header, filter-panel-header) son el radio del anillo de foco de links de texto: no son un problema.

## Incoherencias (las que decidir)

Medidas tomadas de DESIGN.md §8 y de los CSS; las marcadas con **?** conviene medir en Storybook antes de cambiar.

### A. Contenedores y cards grandes (la regla pide xl)

| Componente | Radio hoy | Nota |
| --- | --- | --- |
| card-download | lg | Card de ≥ 200 px: pasaría a xl como card-category y card-family |
| cta-contact | sm | Tarjeta de bloque completo: ¿xl? |
| callout-info | lg | Bloque de ≥ 80 px **?** |
| stat-item (Card) | md | Card pequeña **?** |
| product-related-group | lg | Caja contenedora de filas (≥ 80 px) |
| filter-group (Box) | lg | Caja contenedora (≥ 80 px) |
| product-spec-group | sm | Contenedor de la tabla de especificaciones; el encabezado es `bg/soft` como related-group, que usa lg: deberían coincidir |
| product-mini-card, cta-advisor | md · xl | cta-advisor xl; la mini-card (foto de 80) md **?** |
| contact-page (campos) | lg | Campos de 56–58, bien según la regla; la tarjeta xl |

### B. Filas de lista (la regla pide lg, 56–64 px)

| Componente | Radio hoy |
| --- | --- |
| download-row | lg |
| filter-menu-row | lg |
| product-related-row | sm |
| document-row | sm |
| product-compatibility-link | sm |
| search-suggestion | sm |

Las tres filas de la ficha y de Documentos (related-row, document-row, compatibility-link) miden ~64–84 px con su miniatura de `size/thumbnail`: por la regla serían lg, igual que download-row, que cumple la misma función. Es la incoherencia más visible: dos filas de descarga vecinas con radios distintos.

### C. Controles de 40–58 px

| Componente | Alto | Radio hoy | Regla |
| --- | --- | --- | --- |
| button | 40 · 48 · 56 | md | md (el de 56 sería lg, button-icon sí escala) |
| dropdown-option | 48 | sm | md |
| pagination-item | 40 | xs | md |
| badge-certification | 42 | sm | md |
| tab-choice | ~80 | md | xl o lg **?** |
| search-bar md · sm | 64 · 48 | lg · md | bien |
| field-dropdown md · sm | 58 · 48 | lg · md | bien |
| variant-option | 58 | lg | bien |
| filter-option (None) | 40 | md | bien |
| menu-primary (Desktop · Mobile) | 40–44 · ~56 | md · lg | bien |

### D. Overlays

dropdown-menu, search-results y code-guide usan lg o xl; modal-product-downloads xl (en Mobile solo arriba) y tooltip sm. Para menús desplegables lg es razonable; no cambiaría nada.

## Propuesta (para tu decisión)

1. **Filas** (related-row, document-row, compatibility-link, search-suggestion): sm → **lg**.
2. **Cards sueltas** (card-download, cta-contact): → **xl**.
3. **Contenedores de filas** (spec-group, related-group, filter-group Box): unificar en **xl** (hoy lg y sm). Si prefieren lg para cajas más bajas, unificar en lg, pero igual los tres.
4. **Controles de 40–48 px** (dropdown-option, pagination-item, badge-certification): → **md**.
5. Revisar con una medición real: callout-info, stat-item, tab-choice, product-mini-card, button lg.

Con la regla "el radio se elige por la altura", cada cambio es una línea de CSS. Los cambios 1–4 afectan 12 componentes. Nada se toca hasta que confirmes.

> Si preferís otra lógica (por ejemplo, el radio sale del tipo de elemento y no de su altura), cambia la propuesta.
