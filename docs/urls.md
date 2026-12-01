# URLs de Webflow

Estructura de URLs del sitio. **Provisoria** (decisión 2026-11-30): la confirma el equipo cuando se arme el CMS.

| Página | URL | De dónde sale |
| --- | --- | --- |
| Home | `/` | |
| Productos (todas las familias) | `/productos` | Link «Productos» del navbar; «Ver todo» del Nivel 1 del drawer |
| Familia (Macro_Familia) | `/productos/<familia>` | `src/data/familias.js` · «Ver todo» del mega menú y del Nivel 2 |
| Subfamilia (Familia) | `/productos/<familia>/<subfamilia>` | `src/data/familias.js` · card/family del mega menú y del drawer |
| Ficha de producto | `TODO` (provisorio en código: `/productos/<slug>`, atributo `href-template` de `<chint-product-page>`) | El slug sale del SKU con `skuToSlug` (`src/data/slug.js`) |
| Resultados de búsqueda | `TODO` (provisorio en código: `/buscar?q=<texto>`, atributo `results-href` de `<chint-navbar>`) | «Ver todos los resultados» y Enter en el buscador del navbar |
| Descargas · Blog · Nosotros · Contacto | `/descargas` · `/blog` · `/nosotros` · `/contacto` | Links del navbar (los pone el HTML de Webflow) |

- `<familia>` y `<subfamilia>` son el código de la base (`Macro_Familia`, `Familia`) pasado por la misma regla de slug que el SKU: `RIEL DIN` → `riel-din`, `RIEL DIN-TERMICAS 6` → `riel-din-termicas-6`.
- `TODO` (equipo): si las páginas de familia y subfamilia son ítems de una colección del CMS o páginas estáticas.
