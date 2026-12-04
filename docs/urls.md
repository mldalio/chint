# URLs de Webflow

Estructura de URLs del sitio. **Provisoria** (decisión 2026-11-30): la confirma el equipo cuando se arme el CMS.

| Página | URL | De dónde sale |
| --- | --- | --- |
| Home | `/` | `<chint-home-page>` (demo: `demo/home.html`, que `npm run dev` sirve en `/`) |
| Productos (todas las familias) | `/productos` | Link «Productos» del navbar; «Ver todo» del Nivel 1 del drawer |
| Familia (Macro_Familia) | `/productos/<familia>` | `src/data/familias.js` · «Ver todo» del mega menú y del Nivel 2 |
| Subfamilia (Familia) | `/productos/<familia>/<subfamilia>` | `src/data/familias.js` · card/family del mega menú y del drawer |
| Ficha de producto | `TODO` (provisorio en código: `/productos/<slug>`, atributo `href-template` de `<chint-product-page>`) | El slug sale del SKU con `skuToSlug` (`src/data/slug.js`) |
| Resultados de búsqueda | `TODO` (provisorio en código: `/buscar?q=<texto>`, atributo `results-href` de `<chint-navbar>` y de `<chint-downloads-page>`) | «Ver todos los resultados» y Enter en el buscador del navbar; «Buscar en todo el sitio» de Descargas |
| Descargas · Blog · Nosotros · Contacto | `/descargas` · `/blog` · `/nosotros` · `/contacto` | Links del navbar (los pone el HTML de Webflow). Contacto: `<chint-contact-page>` (demo: `demo/contacto.html`, que `npm run dev` sirve en `/contacto`) |
| Detalle de artículo del blog | `TODO` (provisorio en la demo: `/blog/<publicación>`) | `<chint-article-page>` (demo: `demo/articulo.html`) |

- Listado (`<chint-products-page>`): filtros y página van en la query, para volver de una ficha al mismo estado. Clave = columna de la base sin `U_` en minúsculas (`polos`, `corriente`, `sensibilidad_fuga`…), una vez por valor; «Tipo de producto» = `tipo`; página = `pagina`; texto buscado = `q`; orden = `orden` (`codigo-asc`, `codigo-desc`, `relevancia`, `recomendados`; solo si no es el de por defecto). Ejemplo: `/productos/riel-din/riel-din-disyuntor?polos=2P&corriente=40 A&pagina=2`.
- `<familia>` y `<subfamilia>` son el código de la base (`Macro_Familia`, `Familia`) pasado por la misma regla de slug que el SKU: `RIEL DIN` → `riel-din`, `RIEL DIN-TERMICAS 6` → `riel-din-termicas-6`.
- `TODO` (equipo): si las páginas de familia y subfamilia son ítems de una colección del CMS o páginas estáticas.
- Descargas (`<chint-downloads-page>`): texto buscado = `q`; familia = `familia` (slug de Macro_Familia, como en `/productos/<familia>`); todas = `ver=todos` («Ver todos» de «Explorá por familia»); orden = `orden` (`relevancia`, `codigo-asc`, `codigo-desc`; solo si no es el de por defecto); página = `pagina`. Ejemplo: `/descargas?q=NXC-25&familia=comando-motor`.
- Resultados de búsqueda (`<chint-search-page>`): texto buscado = `q`; familia = `familia` (slug de Macro_Familia, una vez por familia elegida); orden = `orden` (`codigo-asc`, `codigo-desc`; sin él, más relevantes); página = `pagina`; pestaña Relacionados = `pestana=relacionados`. Ejemplo: `/buscar?q=contactor&familia=comando-motor`.
- Contacto (`<chint-contact-page>`): tipo de consulta = `tipo` (el `data-chint-type` de su h2: `tecnicas`, `comerciales`, `garantia`, `trabajo`). Ejemplo: `/contacto?tipo=garantia`.
- Blog (`<chint-blog-page>`, demo `demo/blog.html` en `/blog`): tipo de contenido = `tipo` (`article`, `video`, `guide`); familia = `familia` (slug de Macro_Familia); texto buscado = `q`. Ejemplo: `/blog?tipo=video&familia=comando-motor`.
