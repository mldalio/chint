// <chint-downloads-page> · Figma: página 05 Descargas (78:673), «Descargas — Propuesta unificada con el buscador (03)»
// (493:348): Estado inicial (Desktop 1440 494:495), Con resultados (1920 500:1111), Sin resultados (1920 500:1481),
// Tablet y Mobile. «Explorá por familia»: propuesta A (card/family Leading), elegida por el equipo el 2026-12-02.
// Ver README.md.
// Tres estados, según la URL (?q, ?familia, ?ver=todos, ?tipo):
//   inicial (sin búsqueda): «Explorá por familia» + preguntas frecuentes
//   con resultados: filtro de familia + results/toolbar + lista de filas (EXPLORACIÓN 2026-12-17, rama
//                   explore/descargas-fila: sin grilla ni selector de vista). Dos modos:
//                   · producto (?q, ?familia, ?ver=todos): una fila por producto, «Ver descargas» abre modal/product-downloads
//                   · documento (?tipo=ficha-tecnica, desde las cards de tipo de documento): una fila por documento,
//                     «Descargar ficha» baja el PDF directo, sin modal ni pestaña nueva (2026-12-30)
//                   «Descargar todo» arma un ZIP; el avance y Cancelar van en download-progress, fijo abajo
//                   Tipo de documento y Familia se eligen en la columna (no son filtros aplicados: sin chips ni
//                   «Borrar filtros» en la barra; en Mobile y Tablet, el botón Filtros abre el drawer). 2026-12-18.
//   sin resultados: aviso con búsqueda sugerida + «O explorá por familia»
// cta/contact (slot cta) va en los tres. navbar y footer no son parte de este componente: van en la página.
import { ChintElement } from '../../base/chint-element.js';
import { pageCss, skeleton, sk, setLoading } from '../../base/page.js';
import { icon, iconStyles } from '../../base/icons.js';
import { getView, setView } from '../../base/view-preference.js';
import { getDownloadFamilies, searchDownloads, DOWNLOAD_SORTS } from '../../data/descargas.js';
import { getProductDownloads, getFichaSheets } from '../../data/productos.js';
import { bindFichaDownload, fichaPdfFile } from '../../data/ficha-tecnica.js';
import { zipBlob } from '../../base/zip.js';
import '../button/button.js';
import '../document-row/document-row.js';
import '../search-bar/search-bar.js';
import { attachSuggestions, suggestionsCss } from '../search-results/suggestions.js';
import '../card-family/card-family.js';
import { heroCrumbsCss, homeCrumb } from '../breadcrumbs/hero-crumbs.js';
import '../download-tile/download-tile.js';
import '../icon-glass/icon-glass.js';
import '../section-related-products/section-related-products.js';
import '../filter-group/filter-group.js';
import '../filter-option/filter-option.js';
import '../filter-menu-row/filter-menu-row.js';
import { searchablePane, sheetCss } from '../filter-drawer/sheet.js';
import '../chip-filter/chip-filter.js';
import '../results-toolbar/results-toolbar.js';
import '../field-dropdown/field-dropdown.js';
import '../dropdown-option/dropdown-option.js';
import '../button-icon/button-icon.js';
import '../pagination/pagination.js';
import '../modal-product-downloads/modal-product-downloads.js';
import '../download-progress/download-progress.js';
import wave from './wave.svg?raw';
import css from './downloads-page.css?inline';
import familyCss from './family-card.css?inline';
import { familyCard } from './family-card.js';

/** Productos por página: los de 04 Productos. */
const PAGE_SIZE = 24;
/** Opciones visibles de un filtro largo antes de «Ver más (n)»: «Todas…» y 6 más, como Familia en 04 Productos. */
const MAX_FILTER_OPTIONS = 7;
/** Ícono glass de cada filtro: los de 04 Productos y 08 Blog. */
const FILTER_ICONS = { type: 'file-text', family: 'layout-grid', subfamily: 'layers', productType: 'package' };

const fmt = new Intl.NumberFormat('es-AR');

// Textos de interfaz: los de Figma (05 Descargas, propuesta Unificada).
const T = {
  searchPlaceholder: 'Buscá por código, modelo o familia',
  searchPlaceholderShort: 'Código o modelo',
  searchLabel: 'Buscar documentos',
  families: 'Familia',
  subfamilies: 'Subfamilia',
  productTypes: 'Tipo de producto',
  allSubfamilies: 'Todas las subfamilias',
  allProductTypes: 'Todos los tipos',
  noDocuments: 'Todavía no publicamos estos documentos. Pedíselos a un asesor.',
  zipBusy: 'Preparando ZIP…',
  // Descarga de una ficha: el botón de la fila dice qué está pasando.
  sheetBusy: 'Preparando…',
  sheetDone: (sku) => `Ficha de ${sku} descargada.`,
  sheetError: 'Falló. Reintentar',
  docTypes: 'Tipo de documento',
  allTypes: 'Todos',
  allFamilies: 'Todas las familias',
  filters: 'Filtros',
  sort: 'Ordenar por',
  downloadShort: 'Descargar',
  chip: (label, value) => `${label}: ${value}`,
  removeChip: (label, value) => `Quitar filtro ${label}: ${value}`,
  back: 'Volver',
  clear: 'Borrar filtros',
  apply: (n) => `Ver ${fmt.format(n)} ${n === 1 ? 'resultado' : 'resultados'}`,
  applyMissing: 'Ver resultados',
  count: (n) => `${fmt.format(n)} ${n === 1 ? 'producto' : 'productos'}`,
  countDocs: (n, type) => `${fmt.format(n)} ${n === 1 ? type.one : type.many}`,
  viewDownloads: 'Ver descargas',
  downloadAll: 'Descargar todo',
  // PROVISORIO (exploración): textos sin Figma. TODO (equipo).
  rowLabel: (action, sku) => `${action}: ${sku}`,
  // Cantidad de descargas de la familia. Hoy cada producto tiene un solo archivo (la ficha técnica generada), así que es
  // la cantidad de productos. TODO (datos): contar archivos cuando haya más tipos (catálogos, manuales, certificados, CAD).
  familyDetail: (n) => `${fmt.format(n)} ${n === 1 ? 'descarga' : 'descargas'}`,
  results: 'Productos con documentos',
  empty: 'No hay productos con documentos en esta familia.',
  emptyIn: (q, where) => `Sin resultados para «${q}» en ${where}.`,
  searchEverywhere: (n) => `Buscar en todas las familias (${fmt.format(n)})`,
  emptyTitle: (q) => `No encontramos documentos para «${q}»`,
  didYouMean: '¿Quisiste decir ',
  ideasTitle: 'Algunas ideas:',
  ideas: [
    'Revisá que el código esté bien escrito.',
    'Probá solo con el modelo, sin tensión ni variante (ej.: NXC-25).',
    'Usá menos palabras o elegí una familia más abajo.',
  ],
  downloads: 'Descargas',
  resultsFor: (q) => `Resultados para «${q}»`,
  allDocuments: 'Todos los documentos',
  // Bajadas de las portadas de familia y de «Todos los documentos». TODO (equipo): textos.
  familyLead: 'Documentos de cada producto de esta familia',
  subfamilyLead: 'Documentos de cada producto de esta subfamilia',
  productTypeLead: 'Documentos de cada producto de este tipo',
  // Tipo de documento + el nivel más específico elegido (2026-12-30).
  typeOf: (type, level) => `${type} de ${level}`,
  resultsIn: (q, where) => `Resultados para «${q}» en ${where}`,
  allLead: 'Fichas, manuales, certificados y planos de cada producto',
  searchSuggestion: (s) => `Buscar «${s}»`,
  advisor: 'Consultar con un asesor',
  siteSearch: (q) => `¿Buscabas un producto? Buscar «${q}» en todo el sitio`,
  seeType: (name) => `Ver ${name}`,
  loading: 'Cargando…',
  error: 'No se pudieron cargar los documentos.',
};

// «Explorá por tipo de documento»: un ícono glass plano por tipo (src/base/icons-glass.js). Sin nodo en Figma todavía.
// TODO (diseño): nodo de la sección. TODO (equipo): textos de cada tipo. TODO (datos): la base solo tiene la ficha técnica
// (real). Los demás tipos se pueden elegir, pero no listan productos: muestran que todavía no vienen de la base.
// Catálogos y Folletos van al final (2026-12-29).
const DOC_TYPES = [
  // one · many · kind · action · all: textos del modo documento.
  { slug: 'ficha-tecnica', name: 'Fichas técnicas', detail: 'Datos y medidas de cada producto', icon: 'datasheet', real: true,
    one: 'ficha técnica', many: 'fichas técnicas', kind: 'Ficha técnica', action: 'Descargar ficha', all: 'Descargar todas las fichas' },
  { slug: 'manual', name: 'Manuales de instalación', detail: 'Montaje y puesta en marcha', icon: 'manual',
    one: 'manual', many: 'manuales', kind: 'Manual de instalación', action: 'Descargar manual', all: 'Descargar todos los manuales' },
  { slug: 'certificado', name: 'Certificados', detail: 'Conformidad IRAM y CE', icon: 'iram',
    one: 'certificado', many: 'certificados', kind: 'Certificado', action: 'Descargar certificado', all: 'Descargar todos los certificados' },
  { slug: 'plano-cad', name: 'Planos CAD', detail: 'Dimensiones y modelos 2D y 3D', icon: 'cad',
    one: 'plano CAD', many: 'planos CAD', kind: 'Plano CAD', action: 'Descargar plano', all: 'Descargar todos los planos' },
  { slug: 'catalogo', name: 'Catálogos', detail: 'Cada línea de producto completa', icon: 'catalog',
    one: 'catálogo', many: 'catálogos', kind: 'Catálogo', action: 'Descargar catálogo', all: 'Descargar todos los catálogos' },
  { slug: 'folleto', name: 'Folletos', detail: 'Resumen comercial de cada línea', icon: 'document',
    one: 'folleto', many: 'folletos', kind: 'Folleto', action: 'Descargar folleto', all: 'Descargar todos los folletos' },
];

const download = (blob, name) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};
const fileSafe = (text) => text.replace(/[\\/:*?"<>|]+/g, '-');

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === true) n.setAttribute(k, '');
    else if (v != null && v !== false) n.setAttribute(k, v);
  }
  n.append(...children.flat().filter((c) => c != null));
  return n;
};

const slot = (name) => el('slot', { name });

// Imagen de la base que no carga (URL rota): se quita y la card muestra placeholder/image.
const img = (attrs) => {
  const i = el('img', attrs);
  i.addEventListener('error', () => i.remove(), { once: true });
  return i;
};

export class ChintDownloadsPage extends ChintElement {
  static styles = `${pageCss}\n${iconStyles}\n${heroCrumbsCss}\n${suggestionsCss}\n${sheetCss}\n${css}\n${familyCss}`;
  static observedAttributes = ['href-template', 'contact-href', 'results-href'];

  render() {
    this._mobile = matchMedia('(max-width: 767px)');
    this._mobile.addEventListener('change', () => { this._layoutSearch(); this._renderResults(); });
    const inner = (cls, ...children) => el('div', { class: `inner ${cls ?? ''}`.trim() }, ...children);

    // ── Encabezado de búsqueda: foto + velo de marca + onda decorativa, título, bajada y search/bar md.
    this._search = el('chint-search-bar', { name: 'q', 'aria-label': T.searchLabel });
    const waveEl = el('div', { class: 'wave', 'aria-hidden': 'true' });
    waveEl.innerHTML = wave;
    const hero = this._hero = el('section', { class: 'hero' },
      el('div', { class: 'hero-bg' }, slot('hero-image')),
      waveEl,
      el('div', { class: 'hero-content' },
        this._heroCrumbs = el('div', { class: 'hero-crumbs' }),
        el('div', { class: 'hero-text' }, slot('title'), slot('lead'), this._sectionLead = el('p', { class: 'section-lead role-body-lg', hidden: true })),
        this._searchBox = el('div', { class: 'hero-search' })));
    // Escribir muestra sugerencias, como el buscador del navbar; la lista cambia recién con Enter o «Ver todos los
    // resultados» (2026-12-30: antes filtraba con cada letra).
    const search = async () => {
      this._suggestions.close();
      if (this._search.value.trim() === this._query.trim()) return;
      const before = this._query.trim();
      this._query = this._search.value;
      // El texto busca en todas las familias; la familia queda como filtro de lo encontrado (2026-12-30, la misma regla
      // que 04 Productos). Al vaciar el buscador vuelven los filtros que había.
      if (this._query.trim()) {
        if (!before) this._beforeSearch = { _family: this._family, _subfamily: this._subfamily, _productType: this._productType, _all: this._all };
        this._family = this._subfamily = this._productType = null;
      } else if (this._beforeSearch) {
        if (!this._family) Object.assign(this, this._beforeSearch); // salvo que haya elegido otra familia mientras buscaba
        this._beforeSearch = null;
      }
      // Buscar el nombre de un tipo de documento («ficha técnica», «fichas») aplica el filtro Tipo de documento.
      const type = this._matchType(this._query);
      if (type) {
        this._type = type.slug;
        this._query = '';
        this._search.value = '';
      }
      this._page = 1;
      this._writeState({ push: true });
      await this._refresh();
      // Al buscar, el foco pasa a la lista (en celular, además, se va el teclado). Al vaciar queda en el buscador.
      if ((this._query.trim() || type) && !this._results.hidden) this._list.focus({ preventScroll: true });
    };
    this._suggestions = attachSuggestions({
      bar: this._search,
      allHref: (q) => this._searchHref(q),
      itemHref: (item) => this._searchHref(item.sku),
      shortcut: (q) => { const t = this._matchType(q); return t ? T.seeType(t.name) : null; },
      onSearch: (q) => { this._search.value = q; search(); },
      // La sugerencia abre las descargas de ese producto, sin pasar por la lista.
      onPick: (item, e) => {
        // Con teclado, al cerrar el modal el foco vuelve al buscador.
        if (e.detail === 0) this._search.focus();
        this._openDownloads(item.slug);
      },
    });
    this._searchBox.append(this._suggestions.box);
    this.listenWhileConnected(document, 'pointerdown', this._suggestions.outside, { capture: true });

    this._status = el('p', { class: 'status role-body', role: 'status' });

    // ── Sin resultados: aviso con la búsqueda sugerida y acciones.
    this._emptyTitle = el('p', { class: 'empty-title' });
    this._suggestBtn = el('button', { type: 'button', class: 'suggest-term' });
    this._suggestBtn.addEventListener('click', () => this._setQuery(this._suggestion));
    this._suggestLine = el('p', { class: 'suggest role-body-lg' }, T.didYouMean, this._suggestBtn, '?');
    this._suggestAction = el('chint-button', { 'show-right-icon': true });
    this._suggestAction.addEventListener('click', () => this._setQuery(this._suggestion));
    this._advisor = el('chint-button', { type: 'secondary', 'show-right-icon': true }, T.advisor);
    this._siteSearch = el('a', { class: 'site-search role-body-strong' });
    this._empty = el('section', { class: 'empty', hidden: true }, inner('',
      el('div', { class: 'empty-card' },
        this._emptyTitle,
        this._suggestLine,
        el('div', { class: 'ideas' },
          el('p', { class: 'role-body-strong' }, T.ideasTitle),
          el('ul', { class: 'role-body', role: 'list' }, T.ideas.map((t) => el('li', {}, t)))),
        el('div', { class: 'empty-actions' }, this._suggestAction, this._advisor),
        this._siteSearch)));

    // ── Accesos a catálogo general y lista de productos (estado inicial): download-tile horizontal, apenas debajo
    // del buscador (2026-12-28). Llegan de la página (slot downloads).
    this._downloads = el('section', { class: 'downloads', hidden: true }, inner('', el('div', { class: 'downloads-grid' }, slot('downloads'))));

    // ── Migas (con resultados y sin resultados): para volver a la página principal de Descargas.
    this._breadcrumbs = el('chint-breadcrumbs');
    this._crumbs = el('div', { class: 'crumbs', hidden: true }, this._crumbsInner = inner('', this._breadcrumbs));

    // ── Tipos de documento (estado inicial): título y card/family md con el ícono glass de cada tipo.
    this._types = el('section', { class: 'types', hidden: true }, inner('',
      slot('types-heading'),
      el('div', { class: 'family-grid' }, DOC_TYPES.map((t) => {
        return el('chint-card-family', { size: 'md', layout: 'leading', 'show-image': true, 'show-arrow': true, href: `/descargas?tipo=${t.slug}` },
          el('chint-icon-glass', { slot: 'image', icon: t.icon, size: 'lg', simple: true }), t.name, el('span', { slot: 'detail' }, t.detail));
      }))));

    // ── Explorá por familia (estado inicial) / O explorá por familia (sin resultados).
    // Carrusel de familias (section/related-products sin su encabezado, que es el de la página). PROVISORIO: cards
    // propias sin nodo en Figma (fondo gris y forma suave detrás de la foto). TODO (diseño).
    this._familyGrid = el('chint-section-related-products', { class: 'family-carousel', bleed: true, 'max-dots': '3' });
    // El carrusel va fuera de .inner para ocupar todo el ancho de la pantalla (bleed): la siguiente card asoma y se corta.
    this._families = el('section', { class: 'families', hidden: true },
      inner('',
        el('div', { class: 'heading heading-default' }, slot('families-heading')),
        el('div', { class: 'heading heading-empty' }, slot('families-empty-heading'))),
      this._familyGrid);

    // ── Con resultados: columna con el filtro de familia (≥ 1024) + barra, grilla y paginación.
    this._asideGroups = el('div', { class: 'aside-groups' });
    this._asideCache = new Map();
    // Sin «Ordenar por» (2026-12-29): los resultados salen por código A–Z o, con texto buscado, por relevancia.
    this._countText = el('p', { class: 'bulk-count role-body' });
    // Tablet y Mobile (2026-12-30): la barra de 04 Productos (cantidad, vista, Filtros, Ordenar por y los chips debajo).
    // Filtros abre filter/drawer en dos pantallas (Lista y Detalle). Nada se aplica al tocar una opción: cambia un
    // borrador (this._draft) y «Ver N resultados» lo aplica. En Desktop no hay orden ni vista (2026-12-29).
    this._compact = matchMedia('(max-width: 1023px)');
    this.listenWhileConnected(this._compact, 'change', () => { if (this._data) this._refresh(); });
    this._view = getView('list');
    this._toolbarCount = el('span', { slot: 'count' });
    this._sortField = el('chint-field-dropdown', { slot: 'sort', name: 'orden' }, el('span', { slot: 'label' }, T.sort));
    this._sortField.addEventListener('change', () => {
      this._sort = this._sortField.value;
      this._page = 1;
      this._writeState();
      this._refresh();
    });
    this._toolbar = el('chint-results-toolbar', { class: 'toolbar', 'show-search': true, 'count-below': true, 'show-filters': true, 'sort-type': 'text', 'active-view': this._view }, this._toolbarCount, this._sortField);
    this._toolbar.addEventListener('chint:filters', () => this._openDrawer());
    // «Borrar filtros» junto a los chips (Desktop, 2026-12-30).
    this._toolbar.addEventListener('chint:clear', () => {
      this._apply({ type: null, family: null, subfamily: null, productType: null });
      this._list.focus({ preventScroll: true });
    });
    this._toolbar.addEventListener('chint:view', (e) => {
      this._view = e.detail.view;
      setView(this._view);
      this._renderResults();
    });
    this._draft = null;
    this._sheetRows = new Map();
    this._sheetBack = el('chint-button-icon', { type: 'secondary', size: 'sm', icon: 'chevron-left', 'aria-label': T.back, class: 'sheet-back', hidden: true });
    this._sheetBack.addEventListener('click', () => this._showSheet(null));
    this._sheetTitle = el('span', {}, T.filters);
    this._sheetList = el('div', { class: 'sheet-list' });
    this._sheetDetail = el('div', { class: 'sheet-detail', hidden: true });
    this._drawerApply = el('span', { slot: 'apply-label' });
    this._drawer = el('chint-filter-drawer', { 'show-footer': true },
      el('span', { slot: 'title', class: 'sheet-title' }, this._sheetBack, this._sheetTitle),
      el('div', { slot: 'groups', class: 'drawer-groups' }, this._sheetList, this._sheetDetail),
      el('span', { slot: 'clear-label' }, T.clear), this._drawerApply);
    this._drawer.addEventListener('chint:clear', () => {
      this._draft = { type: null, family: null, subfamily: null, productType: null };
      this._renderSheet();
    });
    this._drawer.addEventListener('chint:apply', () => {
      const draft = this._draft;
      const current = this._currentFilters();
      this._draft = null;
      if (draft && Object.keys(draft).some((k) => draft[k] !== current[k])) this._commit(draft);
    });
    // Cerrar con ×, Esc o el velo descarta el borrador.
    this._drawer.addEventListener('toggle', (e) => {
      if (e.detail.open) return;
      this._draft = null;
      this._sheetKey = null;
    });
    // Descargar todo: aparece con un tipo de documento y una familia (o una búsqueda) elegidos.
    this._zipButton = el('chint-button', { type: 'primary', size: 'md', 'show-right-icon': true, 'right-icon': 'download' });
    // Con un ZIP en curso, el botón lleva al aviso (Cancelar) en lugar de empezar otro.
    this._zipButton.addEventListener('click', () => (this._zipJob?.running ? this._zipPanel.focus() : this._downloadZip()));
    this._bulk = el('div', { class: 'bulk' }, this._countText, this._zipButton);
    // Aviso del ZIP: fijo abajo, sigue a la vista al desplazar, filtrar o buscar otra cosa.
    this._zipPanel = el('chint-download-progress', { class: 'zip-panel' });
    this._zipPanel.addEventListener('chint:cancel', () => this._cancelZip());
    this._zipPanel.addEventListener('chint:retry', () => this._runZip(this._zipJob));
    this._zipPanel.addEventListener('chint:save', () => download(this._zipJob.blob, this._zipJob.name));
    this._zipPanel.addEventListener('close', (e) => {
      this._zipJob = null; // suelta los archivos
      if (e.detail.focused) (this._results.hidden || this._zipButton.hidden ? this._search : this._zipButton).focus({ preventScroll: true });
    });
    // Salir de la página corta el ZIP: el navegador pregunta antes.
    this.listenWhileConnected(window, 'beforeunload', (e) => { if (this._zipJob?.running) e.preventDefault(); });
    // Cantidad de resultados para lectores de pantalla: siempre en la página, cambia solo el texto.
    this._live = el('p', { class: 'visually-hidden', role: 'status' });
    this._list = el('div', { class: 'list', role: 'region', 'aria-label': T.results, tabindex: '-1' });
    this._list.addEventListener('click', (e) => this._onRowAction(e));
    this._pagination = el('chint-pagination');
    this._pagination.addEventListener('chint:page', (e) => {
      this._page = e.detail.page;
      this._writeState({ push: true });
      this._renderResults();
      this._list.scrollIntoView({ block: 'start' });
      this._list.focus({ preventScroll: true });
    });
    this._paging = el('div', { class: 'paging' }, this._pagination);
    this._results = el('section', { class: 'results', hidden: true }, inner('results-body',
      el('aside', { class: 'aside', 'aria-label': T.filters }, this._asideGroups),
      el('div', { class: 'main' }, this._toolbar, this._bulk, this._list, this._paging)));

    // ── Preguntas frecuentes (estado inicial): intro + faq/item.
    this._faq = el('section', { class: 'faq', hidden: true }, inner('faq-grid',
      el('div', { class: 'faq-intro' }, slot('faq-heading'), slot('faq-body'), slot('faq-link')),
      el('div', { class: 'faq-list' }, slot('faq'))));

    // ── cta/contact (los tres estados): llega de la página (slot cta).
    const cta = el('section', { class: 'cta' }, inner('', slot('cta')));

    // Modal de descargas: lo abre «Ver descargas» de cada fila (modo producto).
    this._modal = el('chint-modal-product-downloads', { 'show-image': true });

    // Esqueleto con el layout de los resultados: filtro Familia y filas (miniatura, textos y acción).
    const skRow = () => el('div', { class: 'drow' }, el('div', { class: 'drow-thumb' }),
      el('div', { class: 'drow-texts' }, el('span', { class: 'sk sk-body-lg sk-w-30' }), el('span', { class: 'sk sk-body sk-w-70' })), el('span', { class: 'sk sk-control sk-act' }));
    this._skeleton = skeleton('section', 'results', inner('results-body',
      el('div', { class: 'aside' }, sk.filters(2, { nav: false })),
      el('div', { class: 'main' }, sk.toolbar(), el('div', { class: 'list' }, Array.from({ length: 6 }, skRow)))));
    this.shadowRoot.append(this._crumbs, hero, this._status, this._skeleton, this._empty, this._results, this._downloads, this._types, this._families, this._faq, cta, this._drawer, this._modal, this._zipPanel, this._live);
    this._readState();
    this._search.value = this._query;
    this._layoutSearch();
    this.listenWhileConnected(window, 'popstate', () => {
      this._suggestions.close();
      this._beforeSearch = null;
      this._readState();
      this._search.value = this._query;
      this._refresh();
    });
    this._loadFamilies();
    this._refresh();
  }

  update(name) {
    if (!name) return;
    if (name === 'contact-href' || name === 'results-href') this._syncEmpty();
    else if (this._data) this._renderResults();
  }

  /** URL de la ficha. TODO (equipo): estructura de URL de la ficha (docs/urls.md). */
  _href(slug) {
    return (this.getAttribute('href-template') || '/productos/{slug}').replace('{slug}', encodeURIComponent(slug));
  }

  /** Resultados de una búsqueda en esta página, conservando el tipo de documento. */
  _searchHref(q) {
    const type = this._matchType(q);
    return `${location.pathname}?${new URLSearchParams({ ...(type ? {} : { q }), ...(type || this._type ? { tipo: type?.slug ?? this._type } : {}) })}`;
  }

  // ---------- Estado (URL: q, familia, ver, tipo, orden, pagina) ----------

  _readState() {
    const q = new URLSearchParams(location.search);
    this._query = q.get('q') ?? '';
    this._family = q.get('familia') || null;
    this._subfamily = q.get('subfamilia') || null;
    this._productType = q.get('producto') || null;
    this._all = q.get('ver') === 'todos';
    this._type = DOC_TYPES.find((t) => t.slug === q.get('tipo'))?.slug ?? null;
    // Un link con ?q=ficha técnica también llega con el filtro aplicado.
    const typed = this._matchType(this._query);
    if (typed) { this._type = typed.slug; this._query = ''; }
    this._page = Math.max(1, parseInt(q.get('pagina'), 10) || 1);
    this._sort = q.get('orden');
  }

  /** @param {{ push?: boolean }} [options] push: entrada nueva en el historial, para que Atrás deshaga el cambio. */
  _writeState({ push = false } = {}) {
    const q = new URLSearchParams(location.search);
    const set = (k, v) => (v ? q.set(k, v) : q.delete(k));
    set('q', this._query.trim());
    set('familia', this._family);
    set('subfamilia', this._subfamily);
    set('producto', this._productType);
    set('ver', this._all && !this._query.trim() && !this._family && !this._type ? 'todos' : null);
    set('tipo', this._type);
    set('orden', this._sort && this._currentSort() === this._sort && this._sort !== this._defaultSort() ? this._sort : null);
    set('pagina', this._page > 1 ? this._page : null);
    const s = q.toString();
    const url = `${location.pathname}${s ? `?${s}` : ''}${location.hash}`;
    if (push && url !== `${location.pathname}${location.search}${location.hash}`) history.pushState(null, '', url);
    else history.replaceState(history.state, '', url);
  }

  _searching() { return Boolean(this._query.trim() || this._family || this._all || this._type); }

  /** Tipo de documento con archivos cuyo nombre coincide con el texto buscado (sin tildes ni mayúsculas). */
  _matchType(q) {
    const norm = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
    const text = norm(q);
    if (!text) return null;
    return DOC_TYPES.find((t) => [t.name, t.kind, t.one, t.many, t.slug.replace(/-/g, ' ')].some((n) => norm(n) === text)) ?? null;
  }

  _setType(slug) {
    this._apply({ type: slug });
  }

  /**
   * Aplica cambios de filtros. Cambiar un nivel borra los que dependen de él. «Todos» deja la lista completa: no vuelve
   * al estado inicial (2026-12-18).
   */
  _apply(changes) {
    this._commit(this._merge(this._currentFilters(), changes));
  }

  _commit(next) {
    this._type = next.type;
    this._family = next.family;
    this._subfamily = next.subfamily;
    this._productType = next.productType;
    this._all = true;
    this._page = 1;
    this._writeState({ push: true });
    this._refresh();
  }

  _merge(current, changes) {
    const next = { ...current, ...changes };
    if ('family' in changes && changes.family !== current.family) {
      next.productType = null;
      // Elegir una subfamilia sin familia manda las dos juntas: ahí la subfamilia no se borra.
      if (!('subfamily' in changes)) next.subfamily = null;
    }
    if ('subfamily' in changes && changes.subfamily !== current.subfamily) next.productType = null;
    return next;
  }

  /** Tipo de documento elegido (modo documento) o null (modo producto). */
  _docType() { return DOC_TYPES.find((t) => t.slug === this._type) ?? null; }

  /** Tipo elegido que todavía no tiene archivos en la base: se avisa en lugar de listar productos. */
  _missing(slug = this._type) { const t = DOC_TYPES.find((d) => d.slug === slug); return Boolean(t) && !t.real; }

  _defaultSort() { return this._query.trim() ? 'relevancia' : 'codigo-asc'; }

  _sorts() { return DOWNLOAD_SORTS.filter((s) => !s.needsQuery || this._query.trim()); }

  /** El orden elegido vale donde se ve el control (Tablet y Mobile); en Desktop, siempre el de por defecto. */
  _currentSort() {
    return this._compact.matches && this._sorts().some((s) => s.value === this._sort) ? this._sort : this._defaultSort();
  }

  _setQuery(q) {
    if (!q) return;
    this._query = q;
    this._search.value = q;
    this._page = 1;
    this._writeState({ push: true });
    this._refresh();
  }

  /** search/bar: Layout=Compact y placeholder corto en Mobile (descripción de search/bar en Figma). */
  _layoutSearch() {
    const compact = this._mobile.matches;
    this._search.setAttribute('layout', compact ? 'compact' : 'horizontal');
    this._search.setAttribute('placeholder', compact ? T.searchPlaceholderShort : T.searchPlaceholder);
  }

  // ---------- Datos ----------

  async _loadFamilies() {
    try {
      const families = await getDownloadFamilies();
      // Card de familia con foto (family-card.js). La familia no tiene imagen en la base: se usa
      // la foto de un producto representativo (demo/assets/familias/). TODO (equipo/datos): imagen de familia en la base.
      this._familyGrid.replaceChildren(...families.map((f) => familyCard(f, T.familyDetail)));
    } catch (err) {
      console.error('[chint] downloads-page:', err);
    }
  }

  async _refresh() {
    const ticket = (this._ticket = Symbol());
    if (!this._searching()) {
      this._data = null;
      this._show('initial');
      return;
    }
    this.setAttribute('aria-busy', 'true');
    if (this._results.hidden) {
      this._families.hidden = true;
      this._types.hidden = true;
      this._empty.hidden = true;
      this._syncHero(true, { loading: true });
      this._status.textContent = T.loading;
      this._status.hidden = false;
      setLoading(this._skeleton, this._status, true);
    }
    let data;
    try {
      data = await searchDownloads({ query: this._query, family: this._family, subfamily: this._subfamily, productType: this._productType, sort: this._currentSort() });
    } catch (err) {
      if (ticket !== this._ticket) return;
      console.error('[chint] downloads-page:', err);
      this.removeAttribute('aria-busy');
      setLoading(this._skeleton, this._status, false);
      this._status.textContent = T.error;
      this._show('error');
      return;
    }
    if (ticket !== this._ticket) return;
    this.removeAttribute('aria-busy');
    setLoading(this._skeleton, this._status, false);
    this._data = data;
    // Sin resultados en ninguna familia: aviso. Si los hay fuera de los filtros, se queda en la lista, que ofrece
    // buscar en todas las familias.
    this._everywhere = !data.products.length && this._query.trim() ? data.view({ sort: this._currentSort() }).products.length : 0;
    if (!data.products.length && this._query.trim() && !this._everywhere) {
      this._suggestion = data.suggestion;
      this._syncEmpty();
      this._show('empty');
      this._announce(T.emptyTitle(this._query.trim()));
      return;
    }
    this._renderFilters();
    this._renderResults();
    this._show('results');
    this._announce(this._missing() ? T.noDocuments : this._list.querySelector('.list-empty')?.textContent ?? this._countText.textContent);
  }

  _announce(text) {
    if (this._live.textContent !== text) this._live.textContent = text;
  }

  /** Muestra las secciones de cada estado. */
  _show(state) {
    this._status.hidden = state !== 'error';
    this._results.hidden = state !== 'results';
    this._empty.hidden = state !== 'empty';
    this._types.hidden = state !== 'initial';
    this._downloads.hidden = state !== 'initial';
    this._syncHero(state === 'results' || state === 'empty', { empty: state === 'empty' });
    this._families.hidden = !(state === 'initial' || state === 'empty');
    this._families.toggleAttribute('data-empty', state === 'empty');
    this._faq.hidden = state !== 'initial';
  }

  /**
   * Encabezado según lo que se ve. Inicial: la foto con «Centro de descargas». Con un tipo de documento (2026-12-30):
   * la portada de esa sección, con migas, nombre y bajada; sin tipo, la de la familia o «Todos los documentos»; con texto,
   * «Resultados para …». El buscador pasa a la barra de resultados, como 04 Productos y 08 Blog (2026-12-30).
   * `empty` (sin resultados en ninguna familia): sin portada, el buscador debajo de las migas. `loading`: el nombre de la familia todavía no llegó.
   * El h1 de la página (slot title) toma el nombre de la portada, como en 04 Productos; sin portada vuelve a su texto.
   */
  _syncHero(searching, { loading = false, empty = false } = {}) {
    const section = searching && !empty ? this._section(loading) : null;
    const compact = empty;
    this._placeSearch(Boolean(section), loading);
    this._hero.toggleAttribute('data-section', Boolean(section));
    this._hero.toggleAttribute('data-compact', compact);
    this._sectionLead.hidden = !section?.detail;
    this._heroCrumbs.hidden = compact;
    this._crumbs.hidden = !compact;
    this._sectionLead.textContent = section?.detail ?? '';
    const h1 = this.querySelector(':scope > [slot="title"]');
    if (h1) {
      this._h1Text ??= h1.textContent;
      const text = section?.name ?? this._h1Text;
      if (h1.textContent !== text) h1.textContent = text;
    }
    const box = compact ? this._crumbsInner : this._heroCrumbs;
    if (this._breadcrumbs.parentNode !== box) box.append(this._breadcrumbs);
    // Con foto, el navbar en cápsula va transparente sobre ella; sin foto, blanca. Solo si la página usa overlay.
    const navbar = document.querySelector('chint-navbar[overlay]');
    navbar?.setAttribute('overlay', compact ? 'light' : '');
    this._hero.toggleAttribute('data-under-navbar', Boolean(navbar));
    if (searching) this._renderCrumbs(loading);
    else this._breadcrumbs.replaceChildren(homeCrumb(), el('span', {}, T.downloads));
  }

  /** Buscador en la barra de resultados (inBar) o en la portada. Al moverlo conserva el foco. */
  _placeSearch(inBar, loading) {
    const box = this._suggestions.box;
    const parent = inBar ? this._toolbar : this._searchBox;
    if (box.parentNode === parent) return;
    const focused = box.matches(':focus-within');
    // Mientras carga, la barra no se ve: con el foco adentro se mueve recién al mostrar los resultados.
    if (focused && loading) return;
    box.slot = inBar ? 'search' : '';
    this._search.setAttribute('size', inBar ? 'sm' : 'md');
    parent.append(box);
    if (focused) this._search.focus({ preventScroll: true });
  }

  /** Nivel más específico elegido: tipo de producto, subfamilia o familia. */
  _level() {
    const { family, subfamily, type } = this._data ?? {};
    if (type) return { label: type.label, lead: T.productTypeLead };
    if (subfamily) return { label: subfamily.label, lead: T.subfamilyLead };
    return family ? { label: family.label, lead: T.familyLead } : null;
  }

  /** Nombre y bajada de la portada. */
  _section(loading) {
    const type = this._docType();
    const level = loading ? null : this._level();
    const q = this._query.trim();
    if (q) {
      const where = [type?.name, level?.label].filter(Boolean).join(' · ');
      return { name: where ? T.resultsIn(q, where) : T.resultsFor(q), detail: type?.detail ?? level?.lead ?? '' };
    }
    if (type) return { name: level ? T.typeOf(type.name, level.label) : type.name, detail: type.detail };
    // Mientras carga, el nombre reserva su renglón (espacio duro).
    if (loading && this._family) return { name: '\u00a0', detail: T.familyLead };
    return level ? { name: level.label, detail: level.lead } : { name: T.allDocuments, detail: T.allLead };
  }

  /** Inicio / Descargas / lo elegido. «Descargas» vuelve a la página sin búsqueda ni filtros. */
  _renderCrumbs(loading = false) {
    const q = this._query.trim();
    const type = this._docType();
    const { family, subfamily, type: productType } = (loading ? null : this._data) ?? {};
    const href = (params) => `${location.pathname}?${new URLSearchParams(params)}`;
    const trail = [];
    if (q) trail.push({ label: T.resultsFor(q) });
    else {
      const base = type ? { tipo: type.slug } : {};
      if (type) trail.push({ label: type.name, params: base });
      if (family) trail.push({ label: family.label, params: { ...base, familia: family.value } });
      if (subfamily) trail.push({ label: subfamily.label, params: { ...base, familia: family.value, subfamilia: subfamily.value } });
      if (productType) trail.push({ label: productType.label });
      if (!trail.length) trail.push({ label: loading && this._family ? '\u00a0' : T.allDocuments });
    }
    const current = trail.pop();
    this._breadcrumbs.replaceChildren(
      homeCrumb(),
      el('a', { href: location.pathname }, T.downloads),
      ...trail.map((l) => el('a', { href: href(l.params) }, l.label)),
      el('span', {}, current.label));
  }

  _syncEmpty() {
    if (!this._emptyTitle) return;
    const q = this._query.trim();
    this._emptyTitle.textContent = T.emptyTitle(q);
    const s = this._suggestion;
    this._suggestLine.hidden = !s;
    this._suggestAction.hidden = !s;
    this._suggestBtn.textContent = s ?? '';
    this._suggestAction.textContent = s ? T.searchSuggestion(s) : '';
    this._advisor.setAttribute('href', this.getAttribute('contact-href') || '/contacto');
    // Buscar en todo el sitio: solo si la página indica la URL de resultados (TODO equipo, docs/urls.md).
    const results = this.getAttribute('results-href');
    this._siteSearch.hidden = !results;
    if (results) {
      this._siteSearch.href = `${results}${results.includes('?') ? '&' : '?'}q=${encodeURIComponent(q)}`;
      this._siteSearch.textContent = `${T.siteSearch(q)} →`;
    }
  }

  // ---------- Filtros: un grupo por nivel (tipo de documento, familia, subfamilia y tipo de producto) ----------

  _renderFilters() {
    const active = this.shadowRoot.activeElement?.closest?.('chint-filter-group')?.dataset.key;
    const current = this._currentFilters();
    const specs = this._filterSpecs(current);
    const groups = specs.map((spec) => this._asideGroup(spec, current));
    // Solo se tocan los nodos que cambian de lugar, para no sacarle el foco al filtro que se acaba de usar.
    groups.forEach((g, i) => { if (this._asideGroups.children[i] !== g) this._asideGroups.insertBefore(g, this._asideGroups.children[i] ?? null); });
    while (this._asideGroups.children.length > groups.length) this._asideGroups.lastElementChild.remove();
    if (active && !this.shadowRoot.activeElement) {
      this._asideGroups.querySelector(`[data-key="${active}"] chint-filter-option[selected]`)?.focus();
    }
    this._renderChips(specs);
    this._renderSheet();
    this._syncBulk();
  }

  /** Filtros aplicados (slugs; null = «Todos»). Los niveles que no corresponden a la búsqueda quedan en null. */
  _currentFilters() {
    const d = this._data;
    return { type: this._type ?? null, family: d?.family?.value ?? null, subfamily: d?.subfamily?.value ?? null, productType: d?.type?.value ?? null };
  }

  /** Filtros con sus opciones y cantidades para una selección. La primera opción («Todos…») quita el filtro. */
  _filterSpecs(selection) {
    const at = (changes) => this._data.view({ ...selection, ...changes, sort: this._currentSort() });
    const view = at({});
    // Cada producto tiene su ficha técnica, así que su cantidad es la de productos; los tipos sin archivos en la base
    // van sin cantidad. TODO (datos): cantidades reales cuando haya catálogos, manuales, certificados y CAD.
    const total = view.products.length;
    const types = DOC_TYPES.map((t) => ({ value: t.slug, label: t.name, count: t.real ? total : null }));
    const spec = (key, title, all, items, value, clear) => ({
      key, title, value: value ?? null,
      // Buscador solo en Subfamilia sin familia elegida: son las de todo el catálogo.
      search: key === 'subfamily' && !view.family,
      options: items.length ? [{ value: null, label: all, count: at(clear).products.length }, ...items] : [],
    });
    return [
      spec('type', T.docTypes, T.allTypes, types, selection.type, {}),
      spec('family', T.families, T.allFamilies, view.families, view.family?.value, { family: null, subfamily: null, productType: null }),
      spec('subfamily', T.subfamilies, T.allSubfamilies, view.subfamilies, view.subfamily?.value, { subfamily: null, productType: null }),
      spec('productType', T.productTypes, T.allProductTypes, view.types, view.type?.value, { productType: null }),
    ].filter((s) => s.options.length);
  }

  /** filter/option None (elección única) de un filtro. pick recibe los cambios de selección. */
  _options(where, spec, slotName, pick) {
    return spec.options.map((o) => {
      const opt = el('chint-filter-option', { slot: slotName, control: 'none', name: `${where}-${spec.key}`, value: o.value ?? 'all', 'show-count': true },
        o.label, el('span', { slot: 'count' }));
      opt.addEventListener('change', () => {
        if (!opt.checked) return;
        // Una subfamilia elegida sin familia completa la suya.
        pick(o.familyValue ? { family: o.familyValue, [spec.key]: o.value } : { [spec.key]: o.value });
      });
      return opt;
    });
  }

  /** Selección y cantidad de cada opción. Sin resultados: oculta, no deshabilitada (como 04 Productos y 08 Blog). */
  _syncOptions(options, spec) {
    options.forEach((opt, i) => {
      const { value, count } = spec.options[i];
      const selected = value === spec.value;
      opt.querySelector('[slot="count"]').textContent = count == null ? '' : fmt.format(count);
      opt.toggleAttribute('selected', selected);
      opt.toggleAttribute('hidden', count === 0 && !selected && value !== null);
    });
  }

  _signature(spec) { return spec.options.map((o) => `${o.familyValue ?? ''}/${o.value}`).join('|'); }

  /** Grupo de la columna (≥ 1024): filter/group con ícono glass, + y −, como 04 Productos y 08 Blog. Se rearma solo si cambian sus opciones. */
  _asideGroup(spec, current) {
    const signature = this._signature(spec);
    let entry = this._asideCache.get(spec.key);
    if (entry?.signature !== signature) {
      // Sin familia elegida, Subfamilia arranca cerrada: son las de todo el catálogo.
      const open = entry?.group.open || spec.key !== 'subfamily' || Boolean(current.family);
      const options = this._options('aside', spec, 'options', (changes) => this._apply(changes));
      const long = spec.key !== 'type' && options.length > MAX_FILTER_OPTIONS + 2;
      const group = el('chint-filter-group', { 'data-key': spec.key, icon: 'plus', 'title-icon': FILTER_ICONS[spec.key], 'title-icon-type': 'glass', open,
        'max-options': long ? MAX_FILTER_OPTIONS : null, 'show-search': spec.search }, el('span', { slot: 'title' }, spec.title), options);
      entry = { signature, group, options };
      this._asideCache.set(spec.key, entry);
    }
    this._syncOptions(entry.options, spec);
    return entry.group;
  }

  /** Chips de lo elegido (en todos los anchos desde 2026-12-30), contador de Filtros y opciones de orden. */
  _renderChips(specs) {
    const old = [...this._toolbar.querySelectorAll('[slot="applied"]')];
    const had = old.some((c) => c.matches(':focus-within'));
    for (const c of old) c.remove();
    const chips = specs.filter((s) => s.value).map((s) => {
      const value = s.options.find((o) => o.value === s.value)?.label ?? s.value;
      const chip = el('chint-chip-filter', { slot: 'applied', selected: true, 'show-close': true, 'aria-label': T.removeChip(s.title, value) }, T.chip(s.title, value));
      chip.addEventListener('change', () => this._apply({ [s.key]: null }));
      return chip;
    });
    this._toolbar.append(...chips);
    this._toolbar.toggleAttribute('show-applied', chips.length > 0);
    if (chips.length) this._toolbar.setAttribute('filters-count', chips.length);
    else this._toolbar.removeAttribute('filters-count');
    if (had) queueMicrotask(() => { if (chips[0]) chips[0].focus(); else if (this._compact.matches) this._toolbar.focusFilters(); else this._list.focus({ preventScroll: true }); });

    const current = this._currentSort();
    const key = this._sorts().map((s) => s.value).join('|');
    if (this._sortKey !== key) {
      this._sortKey = key;
      for (const o of this._sortField.querySelectorAll('[slot="options"]')) o.remove();
      this._sortField.append(...this._sorts().map((s) => el('chint-dropdown-option', { slot: 'options', value: s.value }, s.label)));
    }
    for (const o of this._sortField.querySelectorAll('[slot="options"]')) o.toggleAttribute('selected', o.getAttribute('value') === current);
  }

  // ---------- Panel de Tablet y Mobile (Lista y Detalle, como 04 Productos) ----------

  _openDrawer() {
    this._draft = this._currentFilters();
    this._showSheet(null);
    this._drawer.show();
  }

  /** key: filtro abierto en el Detalle; null: la Lista. */
  _showSheet(key) {
    const from = this._sheetKey;
    this._sheetKey = key;
    this._sheetPane = null;
    this._renderSheet();
    this._sheetList.hidden = Boolean(key);
    this._sheetDetail.hidden = !key;
    this._sheetBack.hidden = !key;
    if (key) this._sheetBack.focus();
    // Volver deja el foco en la fila que se había abierto.
    else if (from) this._sheetRows.get(from)?.row.focus();
  }

  /** Dibuja el panel con el borrador. Cerrado no hace nada: se arma al abrirlo. */
  _renderSheet() {
    if (!this._draft) return;
    const specs = this._filterSpecs(this._draft);
    for (const { key, title } of specs) {
      if (this._sheetRows.has(key)) continue;
      const value = el('span', { slot: 'value' });
      const row = el('chint-filter-menu-row', { 'data-key': key, 'title-icon': FILTER_ICONS[key], 'title-icon-type': 'glass' }, title, value);
      row.addEventListener('click', () => this._showSheet(key));
      this._sheetRows.set(key, { row, value });
      this._sheetList.append(row);
    }
    for (const [key, { row, value }] of this._sheetRows) {
      const spec = specs.find((s) => s.key === key);
      row.hidden = !spec;
      value.textContent = spec?.value ? spec.options.find((o) => o.value === spec.value)?.label ?? '' : '';
      row.toggleAttribute('show-value', Boolean(spec?.value));
    }
    const spec = specs.find((s) => s.key === this._sheetKey);
    this._sheetTitle.textContent = spec?.title ?? T.filters;
    if (spec) {
      const signature = this._signature(spec);
      if (this._sheetPane?.signature !== signature) {
        const hadFocus = this._sheetDetail.contains(this.shadowRoot.activeElement);
        const options = this._options('sheet', spec, null, (changes) => {
          this._draft = this._merge(this._draft, changes);
          this._renderSheet();
        });
        this._sheetPane = { signature, options };
        this._sheetDetail.replaceChildren(searchablePane(spec.title, options, 'radiogroup', spec.search));
        this._syncOptions(options, spec);
        if (hadFocus) options.find((o) => o.checked)?.focus();
      } else this._syncOptions(this._sheetPane.options, spec);
    }
    const n = this._data.view(this._draft).products.length;
    this._drawerApply.textContent = this._missing(this._draft.type) ? T.applyMissing : T.apply(n);
  }

  // ---------- Descargar todo (ZIP) ----------

  _syncBulk() {
    const total = this._data.products.length;
    const type = this._docType();
    const missing = this._missing();
    const bounded = Boolean(this._data.family || this._query.trim());
    this._bulk.hidden = missing;
    // Un ZIP en curso sigue aunque cambien los filtros: baja lo que se pidió, y el aviso dice qué es.
    this._zipButton.hidden = !(type && total > 0 && bounded);
    this._syncZipButton();
    // Debajo de la barra, junto a la lista: cantidad y «Descargar todo». Por debajo de 1024 la cantidad va en la barra; sin botón, la fila no ocupa lugar. Lo elegido lo nombra la portada (2026-12-30).
    this._bulk.toggleAttribute('data-empty', this._zipButton.hidden);
  }

  _syncZipButton() {
    this._zipButton.textContent = this._zipJob?.running ? T.zipBusy : T.downloadAll;
  }

  /** Baja en un solo ZIP las fichas de lo listado. Lo elegido queda fijo en el trabajo: después se puede filtrar otra cosa. */
  _downloadZip() {
    const name = [this._docType().name, this._data.family?.label, this._data.subfamily?.label, this._data.type?.label, this._query.trim()]
      .filter(Boolean).join(' - ');
    this._runZip(this._zipJob = { name: `${fileSafe(name)}.zip`, skus: this._data.products.map((p) => p.sku), files: [], sheets: null, blob: null });
  }

  /** Genera las fichas que faltan (de a 4). También reanuda: lo que ya estaba listo no se vuelve a hacer. */
  async _runZip(job) {
    if (!job || job.running) return;
    const run = (job.run = Symbol());
    const active = () => job.run === run;
    job.running = true;
    const panel = this._zipPanel;
    const done = () => job.files.filter(Boolean).length;
    const show = (state) => {
      panel.textContent = job.name;
      panel.setAttribute('max', job.sheets?.length ?? job.skus.length);
      panel.setAttribute('value', done());
      panel.state = state;
      panel.open = true;
      this._syncZipButton();
    };
    show('working');
    try {
      job.sheets ??= await getFichaSheets(job.skus);
      const pending = job.sheets.map((_, i) => i).filter((i) => !job.files[i]);
      const worker = async () => {
        while (pending.length && active()) {
          const i = pending.shift();
          const file = await fichaPdfFile(job.sheets[i]);
          if (!active()) return;
          job.files[i] = file;
          show('working');
        }
      };
      await Promise.all(Array.from({ length: 4 }, worker));
      if (!active()) return;
      // Un cuadro para que se vea «Armando el ZIP…»: zipBlob ocupa el hilo principal.
      await new Promise((r) => setTimeout(r, 50));
      if (!active()) return;
      job.blob = zipBlob(job.files);
      download(job.blob, job.name);
      job.running = false;
      show('done');
    } catch (err) {
      if (!active()) return;
      console.error('[chint] downloads-page:', err);
      job.run = null; // frena a los demás
      job.running = false;
      show('error');
    }
  }

  _cancelZip() {
    const job = this._zipJob;
    if (!job?.running) return;
    job.run = null;
    job.running = false;
    this._zipPanel.state = 'canceled';
    this._syncZipButton();
  }

  // ---------- Resultados (como 04 Productos) ----------

  _renderResults() {
    if (!this._data) return;
    const { products } = this._data;
    const total = products.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    this._page = Math.min(this._page, pages);
    const shown = products.slice((this._page - 1) * PAGE_SIZE, this._page * PAGE_SIZE);

    const type = this._docType();
    this._list.dataset.mode = type ? 'document' : 'product';
    // Vista: por debajo de 1024, la elegida; en Desktop, siempre lista. Los avisos sin filas no van en grilla.
    const grid = this._compact.matches && this._view === 'grid' && shown.length > 0 && !this._missing();
    this._list.dataset.view = grid ? 'grid' : 'list';
    this._toolbar.setAttribute('active-view', this._view);
    for (const a of ['show-count', 'show-sort', 'show-view']) this._toolbar.toggleAttribute(a, this._compact.matches && !this._missing()); // en Desktop, buscador y chips
    if (this._missing()) {
      this._paging.hidden = true;
      this._list.replaceChildren(el('div', { class: 'list-none' }, el('p', { class: 'list-empty role-body' }, T.noDocuments),
        el('chint-button', { type: 'secondary', href: this.getAttribute('contact-href') || '/contacto', 'show-right-icon': true }, T.advisor)));
      return;
    }
    this._toolbarCount.textContent = this._countText.textContent = type ? T.countDocs(total, type) : T.count(total);
    // Solo paginación, también en celular (como 04 Productos): la página queda en la URL y se vuelve a ella.
    this._paging.hidden = pages <= 1;
    this._pagination.setAttribute('total', pages);
    this._pagination.setAttribute('current', this._page);

    if (!shown.length) {
      if (!this._everywhere) {
        this._list.replaceChildren(el('p', { class: 'list-empty role-body' }, T.empty));
        return;
      }
      // Hay resultados, pero fuera de los filtros elegidos.
      const { family, subfamily, type: productType } = this._data;
      const all = el('chint-button', { type: 'secondary' }, T.searchEverywhere(this._everywhere));
      all.addEventListener('click', () => {
        this._apply({ family: null, subfamily: null, productType: null });
        this._list.focus({ preventScroll: true });
      });
      this._list.replaceChildren(el('div', { class: 'list-none' },
        el('p', { class: 'list-empty role-body' }, T.emptyIn(this._query.trim(), (productType ?? subfamily ?? family)?.label ?? T.allFamilies)), all));
      return;
    }
    this._list.replaceChildren(...shown.map((p) => this._row(p, type)));
  }

  // Fila horizontal de resultados (exploración 2026-12-17, sin nodo en Figma: TODO diseño). Con botón (2026-12-18).
  // Misma fila para los dos modos; lo que cambia es la acción:
  //   producto  → «Ver descargas» (button Secondary md) abre modal/product-downloads
  //   documento → «Descargar ficha» (con download) genera el PDF y lo baja, sin modal. Sin pastilla de tipo: ya lo
  //               dicen el filtro, el título y el botón (2026-12-29).
  // Sin las pastillas de características del producto: en Descargas no hacen falta (2026-12-18).
  _row(p, type) {
    const action = type ? type.action : T.viewDownloads;
    // En la grilla de Mobile el botón mide media pantalla: «Descargar» solo; el nombre accesible sigue completo.
    const text = type && this._mobile.matches && this._list.dataset.view === 'grid' ? T.downloadShort : action;
    const sized = (name, size) => { const n = icon(name); n?.classList.add(`icon-${size}`); return n; };
    const thumb = el('span', { class: 'drow-thumb' });
    if (p.image) {
      const i = img({ src: p.image, alt: '', loading: 'lazy', decoding: 'async' });
      i.addEventListener('error', () => thumb.append(sized('placeholder-image', 'lg')), { once: true });
      thumb.append(i);
    } else {
      thumb.append(sized('placeholder-image', 'lg'));
    }
    const texts = el('div', { class: 'drow-texts' },
      el('a', { class: 'drow-title role-body-lg-strong', href: this._href(p.slug) }, p.sku),
      p.description ? el('span', { class: 'drow-detail role-body' }, p.description) : null);
    const size = this._mobile.matches ? 'sm' : 'md';
    const act = el('chint-button', type
      ? { class: 'drow-act', type: 'secondary', size, 'show-right-icon': true, 'right-icon': 'download', 'aria-label': T.rowLabel(action, p.sku) }
      : { class: 'drow-act', type: 'secondary', size, 'aria-label': T.rowLabel(action, p.sku) }, text);
    return el('article', { class: 'drow', 'data-slug': p.slug }, thumb, texts, act);
  }

  /** Acción de la fila: modal (modo producto) o descarga directa (modo documento). */
  _onRowAction(e) {
    const act = e.target.closest('.drow-act');
    const row = act?.closest('.drow');
    if (!row) return;
    const slug = row.dataset.slug;
    const type = this._docType();
    if (type) {
      this._downloadSheet(act, slug, type);
    } else {
      this._openDownloads(slug);
    }
  }

  /** «Descargar ficha»: arma el PDF y lo baja (2026-12-30; antes lo abría en otra pestaña). */
  async _downloadSheet(act, slug, type) {
    if (act.hasAttribute('data-busy')) return;
    act.setAttribute('data-busy', '');
    const sku = act.closest('.drow').querySelector('.drow-title').textContent;
    const idle = act.textContent;
    const label = (text, name = text) => {
      act.textContent = text;
      act.setAttribute('aria-label', T.rowLabel(name, sku));
    };
    // El aviso aparece solo si tarda, para que el botón no parpadee.
    const timer = setTimeout(() => label(T.sheetBusy), 300);
    try {
      const data = await getProductDownloads(slug);
      // El archivo trae la ficha como promesa: las especificaciones se piden aparte.
      const sheet = await data?.files.find((f) => f.sheet)?.sheet;
      if (!sheet?.sku) throw new Error(`Sin datos de la ficha: ${sku}`);
      const file = await fichaPdfFile(sheet);
      download(new Blob([file.bytes], { type: 'application/pdf' }), file.name);
      clearTimeout(timer);
      label(idle, type.action);
      this._announce(T.sheetDone(sku));
    } catch (err) {
      console.error('[chint] downloads-page:', err);
      clearTimeout(timer);
      label(T.sheetError);
      this._announce(T.rowLabel(T.sheetError, sku));
    }
    act.removeAttribute('data-busy');
  }

  async _openDownloads(slug) {
    if (!slug) return;
    const data = await getProductDownloads(slug);
    if (!data) return;
    const { product: p, files } = data;
    // replaceChildren no descarta null: lo escribiría como texto «null». Se filtran las partes vacías.
    this._modal.replaceChildren(...[
      p.image ? img({ slot: 'image', src: p.image, alt: '' }) : null,
      el('span', { slot: 'name' }, p.sku),
      p.description ? el('span', { slot: 'description' }, p.description) : null,
      ...files.map((f) => {
        const row = el('chint-document-row', { icon: f.icon, ...(f.sheet ? { generate: '' } : { href: f.href, target: '_blank' }) }, f.title, el('span', { slot: 'meta' }, f.format));
        if (f.sheet) bindFichaDownload(row, f.sheet);
        return row;
      }),
    ].filter(Boolean));
    this._modal.show();
  }
}

ChintDownloadsPage.define('chint-downloads-page');
