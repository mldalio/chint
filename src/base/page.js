// Piezas compartidas de las páginas <chint-*-page>.
// - pageCss: alto mínimo de la página y estilos del esqueleto de carga. Cada página lo suma a sus estilos.
// - sk.*: piezas de esqueleto con la forma de lo que va a cargar (migas, título, filtros, barra de resultados,
//   pestañas, cards, resumen de la ficha, grupo de especificaciones). Cada página las arma dentro de sus propias
//   clases de layout (crumbs, header, body, aside, main…), así el esqueleto ocupa el mismo lugar que el contenido.
//
// Alto mínimo (decisiones 2026-12-04): la página ocupa al menos la pantalla menos el navbar, así el footer no sube
// mientras carga o cuando hay poco contenido.
//
// Esqueleto (decisiones 2026-12-04, provisorio): Figma no tiene loader de página. Se usa el patrón del estado Loading de
// search/suggestion (bloques color/bg/muted, sin animación porque no hay tokens de movimiento). Los altos salen de los
// interlineados de cada rol de texto y de los controles reales (48 = 3 × space/padding/md, como results/toolbar).
// TODO (diseño): dibujar el estado de carga de las páginas en Figma.

export const pageCss = `
:host { min-block-size: calc(100dvh - var(--chint-layout-navbar-height)); }

/* Título de página con acento (como section/heading): barra accent (size/accent-width × size/accent-height) en
   gradient/brand-vertical delante del título. Va en el contenedor del slot del título (decisiones 2026-12-09). */
/* 2026-12-28: el acento se centra con el primer renglón del título, también cuando baja a dos (como section/heading y
   el sitio global de CHINT). Antes se centraba con todo el bloque y con dos renglones quedaba entre los dos. */
.accent-title { display: flex; align-items: flex-start; gap: var(--chint-space-gap-sm); min-inline-size: 0; --leading: var(--chint-type-heading-2-leading); }
.accent-title chint-accent { margin-block-start: calc((var(--leading) - var(--chint-size-accent-height)) / 2); }

/* Texto solo para lectores de pantalla (el aviso «Cargando…» mientras se ve el esqueleto). */
.visually-hidden {
  position: absolute !important;
  inline-size: 1px; block-size: 1px;
  margin: -1px; padding: 0; border: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}

.skeleton[hidden] { display: none !important; }

/* Bloques base: color/bg/muted. Barras con el alto del interlineado del rol de texto que reemplazan. */
.sk { display: block; background: var(--chint-color-bg-muted); border-radius: var(--chint-radius-xs); }
.sk-label { block-size: var(--chint-type-label-leading); }
.sk-body-sm { block-size: var(--chint-type-body-sm-leading); }
.sk-body { block-size: var(--chint-type-body-leading); }
.sk-body-lg { block-size: var(--chint-type-body-lg-leading); }
.sk-heading-2 { block-size: var(--chint-type-heading-2-leading); border-radius: var(--chint-radius-sm); }
.sk-heading-1 { block-size: var(--chint-type-heading-1-leading); border-radius: var(--chint-radius-sm); }
/* Controles de 48 (search/bar sm, field/dropdown sm, button md) y botón de ícono cuadrado. */
.sk-control { block-size: calc(3 * var(--chint-space-padding-md)); border-radius: var(--chint-radius-md); }
.sk-square { inline-size: calc(3 * var(--chint-space-padding-md)); flex: none; }
/* Opción de variante (variant/option: alto 58, se arma con control + space/padding/sm = 56). */
.sk-option { block-size: calc(3 * var(--chint-space-padding-md) + var(--chint-space-padding-sm)); border-radius: var(--chint-radius-lg); inline-size: calc(6 * var(--chint-space-padding-md)); }
.sk-w-20 { inline-size: 20%; } .sk-w-30 { inline-size: 30%; } .sk-w-40 { inline-size: 40%; } .sk-w-50 { inline-size: 50%; }
.sk-w-60 { inline-size: 60%; } .sk-w-70 { inline-size: 70%; } .sk-w-90 { inline-size: 90%; } .sk-grow { flex: 1 1 0; min-inline-size: 0; }

.sk-row { display: flex; align-items: center; gap: var(--chint-space-gap-sm); }
.sk-stack { display: flex; flex-direction: column; gap: var(--chint-space-gap-sm); }

/* Migas: niveles cortos separados. */
.sk-crumbs { display: flex; gap: var(--chint-space-gap-sm); }
.sk-crumbs .sk { inline-size: calc(4 * var(--chint-space-padding-md)); }

/* Grupo de filtros: como filter/group Type=Box (bg/soft, radius/lg, padding space/padding/md). */
.sk-group { display: flex; flex-direction: column; gap: var(--chint-space-gap-sm-md); padding: var(--chint-space-padding-md); border-radius: var(--chint-radius-lg); background: var(--chint-color-bg-soft); }
.sk-group.plain { background: none; padding-inline: 0; }
.sk-groups { display: flex; flex-direction: column; gap: var(--chint-space-gap-sm-md); }

/* Barra de resultados: buscador; debajo, cantidad · orden · vista (results/toolbar). */
.sk-toolbar { display: flex; flex-direction: column; gap: var(--chint-space-gap-md); }
.sk-sort { inline-size: calc(var(--chint-size-menu-column) - 4 * var(--chint-space-padding-sm)); flex: none; }

/* Pestañas (tab/list): etiquetas sobre la línea inferior de la página. */
.sk-tabs { display: flex; gap: var(--chint-space-gap-xl-2xl); padding-block: var(--chint-space-padding-md); }
.sk-tabs .sk { inline-size: calc(7 * var(--chint-space-padding-md)); }

/* Cards: como card/product (bg/page, borde border/subtle, radius/xl, elevation/card). */
.sk-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--chint-layout-card-min), 1fr)); gap: var(--chint-space-gap-xl); }
.sk-card { display: flex; flex-direction: column; overflow: hidden; background: var(--chint-color-bg-page); border: var(--chint-border-default) solid var(--chint-color-border-subtle); border-radius: var(--chint-radius-xl); box-shadow: var(--chint-elevation-card); }
/* TODO (diseño): proporción de imagen de card sin definir (DESIGN.md §5); se usa 4:3. */
.sk-media { aspect-ratio: 4 / 3; background: var(--chint-color-bg-muted); }
.sk-card-body { display: flex; flex-direction: column; gap: var(--chint-space-gap-sm); padding: var(--chint-space-padding-lg); }
.sk-family { flex-direction: row; align-items: center; gap: var(--chint-space-gap-md); padding: var(--chint-space-padding-lg); }
.sk-square-sm { inline-size: var(--chint-type-body-leading); flex: none; }
.sk-card-actions { display: flex; gap: var(--chint-space-gap-sm); padding-block-start: var(--chint-space-padding-sm); }

/* Resumen de la ficha: como product/summary (migas; foto 1:1 y datos en dos columnas desde 1024). */
.sk-summary {
  box-sizing: border-box;
  padding: var(--chint-space-section-padding-top) var(--chint-layout-gutter) var(--chint-space-section-padding-bottom);
}
.sk-summary-inner { display: flex; flex-direction: column; gap: var(--chint-space-gap-xl); max-inline-size: var(--chint-layout-max-width); margin-inline: auto; }
.sk-summary-content { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--chint-space-gap-3xl); align-items: start; }
.sk-summary .sk-media { aspect-ratio: 1 / 1; border-radius: var(--chint-radius-xl); }
.sk-info { display: flex; flex-direction: column; gap: var(--chint-space-gap-lg); }
.sk-divider { border-block-start: var(--chint-border-default) solid var(--chint-color-border-default); }

/* Grupo de especificaciones: como product/spec-group (borde border/default, radius/sm, encabezado bg/soft). */
.sk-spec { border: var(--chint-border-default) solid var(--chint-color-border-default); border-radius: var(--chint-radius-sm); overflow: hidden; }
.sk-spec-head { padding: var(--chint-space-padding-md) var(--chint-space-padding-lg); background: var(--chint-color-bg-soft); }
.sk-spec-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--chint-space-gap-lg); padding: var(--chint-space-padding-md) var(--chint-space-padding-lg); border-block-start: var(--chint-border-default) solid var(--chint-color-border-default); }

@media (max-width: 1023px) {
  .sk-summary-content { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 767px) {
  .sk-sort { inline-size: auto; flex: 1 1 0; }
  .sk-grid.bleed { padding-inline: var(--chint-layout-gutter); }
}
`;

const h = (tag, cls, ...children) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.append(...children);
  return e;
};
const div = (cls, ...children) => h('div', cls, ...children);
const bar = (cls) => h('span', ['sk', ...cls.split(' ').map((c) => `sk-${c}`)].join(' '));
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

/** Raíz del esqueleto: decorativa (el aviso para lectores de pantalla lo da el status de la página). */
export function skeleton(tag, cls, ...children) {
  const root = h(tag, `skeleton ${cls ?? ''}`.trim(), ...children);
  root.setAttribute('aria-hidden', 'true');
  root.hidden = true;
  return root;
}

export const sk = {
  crumbs: (levels = 3) => div('sk-crumbs', ...times(levels, () => bar('body-sm'))),
  title: (role = 'heading-2', width = 'w-30') => bar(`${role} ${width}`),
  /** Columna de filtros: navegación sin caja y grupos con caja. */
  filters: (groups = 2, { nav = true } = {}) => div('sk-groups',
    ...times(groups, (g) => div(`sk-group${nav && g === 0 ? ' plain' : ''}`,
      bar('body-lg w-50'),
      ...times(6, (i) => div('sk-row', bar(`body-sm ${['w-70', 'w-50', 'w-60', 'w-40', 'w-70', 'w-50'][i]}`), h('span', 'sk-grow'), bar('label w-20')))))),
  /** results/toolbar (count-below): buscador (si hay); cantidad · Ordenar por · vista. */
  toolbar: ({ search = true } = {}) => div('sk-toolbar',
    ...(search ? [div('sk-row', bar('control grow'))] : []),
    div('sk-row', bar('body w-20'), h('span', 'sk-grow'), bar('control sort'), bar('control square'))),
  tabs: (count = 3) => div('sk-tabs', ...times(count, () => bar('body'))),
  /** Grilla de cards de producto. */
  cards: (count = 6, { bleed = false, actions = true } = {}) => div(`sk-grid${bleed ? ' bleed' : ''}`,
    ...times(count, () => div('sk-card', div('sk-media'), div('sk-card-body',
      bar('label w-30'), bar('body-lg w-90'), bar('body-sm w-70'),
      actions ? div('sk-card-actions', bar('control grow'), bar('control grow')) : bar('body-sm w-40'))))),
  /** card/family md: nombre y flecha en una fila (Nosotros, «Explorá por familia»). */
  familyCards: (count = 6) => div('sk-grid', ...times(count, () => div('sk-card sk-family', bar('body-lg grow'), bar('body square-sm')))),
  /** product/summary: migas, foto y datos (categoría, nombre, resumen, variantes y acción). */
  summary: () => div('sk-summary', div('sk-summary-inner', sk.crumbs(4),
    div('sk-summary-content', div('sk-media'), div('sk-info',
      div('sk-stack', bar('body w-20'), bar('heading-1 w-90'), bar('heading-1 w-50'), bar('body-lg w-90'), bar('body-lg w-70')),
      div('sk-divider'),
      div('sk-stack', bar('body w-30'), div('sk-row', ...times(4, () => bar('option')))),
      div('sk-divider'),
      div('sk-row', bar('control w-30')))))),
  /** product/spec-group abierto con `rows` filas. */
  specGroup: (rows = 6) => div('sk-spec', div('sk-spec-head', bar('body-lg w-30')),
    ...times(rows, (i) => div('sk-spec-row', bar(`body ${i % 2 ? 'w-40' : 'w-60'}`), bar(`body ${i % 2 ? 'w-30' : 'w-50'}`)))),
};

/** Muestra u oculta el esqueleto y deja el texto del status solo para lectores de pantalla mientras carga. */
export function setLoading(skeletonEl, status, loading) {
  skeletonEl.hidden = !loading;
  status?.classList.toggle('visually-hidden', loading);
}
