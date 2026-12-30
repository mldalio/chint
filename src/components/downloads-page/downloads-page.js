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
import { getDownloadFamilies, searchDownloads } from '../../data/descargas.js';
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
import '../field-dropdown/field-dropdown.js';
import '../icon-glass/icon-glass.js';
import '../dropdown-option/dropdown-option.js';
import '../pagination/pagination.js';
import '../modal-product-downloads/modal-product-downloads.js';
import '../download-progress/download-progress.js';
import wave from './wave.svg?raw';
import css from './downloads-page.css?inline';
import familyCss from './family-card.css?inline';
import { familyCard } from './family-card.js';

/** Productos por página: los de 04 Productos. */
const PAGE_SIZE = 24;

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
  static styles = `${pageCss}\n${iconStyles}\n${heroCrumbsCss}\n${suggestionsCss}\n${css}\n${familyCss}`;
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
        const card = el('chint-card-family', { size: 'md', layout: 'leading', 'show-image': true, 'show-arrow': true, href: `/descargas?tipo=${t.slug}` },
          el('chint-icon-glass', { slot: 'image', icon: t.icon, size: 'lg', simple: true }), t.name, el('span', { slot: 'detail' }, t.detail));
        card.style.setProperty('--chint-size-thumbnail', 'var(--chint-size-thumbnail-lg)');
        return card;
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
    this._asideGroup = el('div', { class: 'aside-groups' });
    // Sin «Ordenar por» (2026-12-29): los resultados salen por código A–Z o, con texto buscado, por relevancia.
    this._countText = el('p', { class: 'bulk-count role-body' });
    // Título con lo que se ve (y se va a bajar) y los filtros: cajas en la columna (≥ 1024) o en fila sobre el listado.
    // Encabezado de nivel 2 con role: el componente no crea etiquetas h1–h6 (AGENTS.md · Componentes).
    this._scope = el('p', { class: 'scope role-heading-2', role: 'heading', 'aria-level': '2' });
    this._chips = el('div', { class: 'chips', role: 'group', 'aria-label': T.filters });
    // Descargar todo: aparece con un tipo de documento y una familia (o una búsqueda) elegidos.
    this._zipButton = el('chint-button', { type: 'primary', size: 'md', 'show-right-icon': true, 'right-icon': 'download' });
    // Con un ZIP en curso, el botón lleva al aviso (Cancelar) en lugar de empezar otro.
    this._zipButton.addEventListener('click', () => (this._zipJob?.running ? this._zipPanel.focus() : this._downloadZip()));
    this._bulk = el('div', { class: 'bulk' }, el('div', { class: 'bulk-text' }, this._scope, this._countText), this._zipButton);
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
      el('aside', { class: 'aside', 'aria-label': T.filters }, this._asideGroup),
      el('div', { class: 'main' }, this._chips, this._bulk, this._list, this._paging)));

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
      el('div', { class: 'aside' }, sk.filters(1, { nav: false })),
      el('div', { class: 'main' }, el('span', { class: 'sk sk-heading-2 sk-w-40' }), el('div', { class: 'list' }, Array.from({ length: 6 }, skRow)))));
    this.shadowRoot.append(this._crumbs, hero, this._status, this._skeleton, this._empty, this._results, this._downloads, this._types, this._families, this._faq, cta, this._modal, this._zipPanel, this._live);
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
    q.delete('orden');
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
    const next = this._merge(this._currentFilters(), changes);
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

  _currentSort() { return this._query.trim() ? 'relevancia' : 'codigo-asc'; }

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
      if (this._type || !this._query.trim()) this._syncHero(true, true);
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
    this._syncHero(state === 'results' || state === 'empty');
    this._families.hidden = !(state === 'initial' || state === 'empty');
    this._families.toggleAttribute('data-empty', state === 'empty');
    this._faq.hidden = state !== 'initial';
  }

  /**
   * Encabezado según lo que se ve. Inicial: la foto con «Centro de descargas». Con un tipo de documento (2026-12-30):
   * la portada de esa sección, con migas, nombre y bajada; sin tipo, la de la familia o «Todos los documentos». Una búsqueda
   * sin tipo: solo el buscador, para llegar antes a la lista. `loading`: el nombre de la familia todavía no llegó.
   * El h1 de la página (slot title) toma el nombre de la portada, como en 04 Productos; sin portada vuelve a su texto.
   */
  _syncHero(searching, loading = false) {
    const section = searching ? this._section(loading) : null;
    const compact = searching && !section;
    this._hero.toggleAttribute('data-section', Boolean(section));
    this._hero.toggleAttribute('data-compact', compact);
    this._sectionLead.hidden = !section;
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

  /** Nombre y bajada de la portada, o null si va sin portada. */
  _section(loading) {
    const type = this._docType();
    if (type) return type;
    if (this._query.trim()) return null;
    // Mientras carga, el nombre reserva su renglón (espacio duro).
    if (loading && this._family) return { name: '\u00a0', detail: T.familyLead };
    const family = loading ? null : this._data?.family;
    return family ? { name: family.label, detail: T.familyLead } : { name: T.allDocuments, detail: T.allLead };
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

  // ---------- Filtros: un desplegable por nivel (tipo de documento, familia, subfamilia y tipo de producto) ----------

  _renderFilters() {
    this._replaceKeepingFocus(this._asideGroup, this._boxFilters());
    this._replaceKeepingFocus(this._chips, this._chipFilters());
    this._syncBulk();
  }

  /** Al rearmar los filtros, el foco queda en el mismo desplegable. */
  _replaceKeepingFocus(container, nodes) {
    const active = this.shadowRoot.activeElement;
    const name = active && container.contains(active) ? active.getAttribute('name') : null;
    container.replaceChildren(...nodes);
    if (name) requestAnimationFrame(() => container.querySelector(`chint-field-dropdown[name="${name}"]`)?.focus());
  }

  /** Filtros aplicados (slugs; null = «Todos»). Los niveles que no corresponden a la búsqueda quedan en null. */
  _currentFilters() {
    const d = this._data;
    return { type: this._type ?? null, family: d?.family?.value ?? null, subfamily: d?.subfamily?.value ?? null, productType: d?.type?.value ?? null };
  }

  /** Opciones de cada filtro según lo elegido. */
  _filterSpecs() {
    const view = this._data.view({ ...this._currentFilters(), sort: this._currentSort() });
    // Cada producto tiene su ficha técnica, así que su cantidad es la de productos; los tipos sin archivos en la base
    // van sin cantidad. TODO (datos): cantidades reales cuando haya catálogos, manuales, certificados y CAD.
    const total = view.products.length;
    const types = DOC_TYPES.map((t) => ({ value: t.slug, label: t.name, count: t.real ? total : null }));
    return [
      ['type', T.docTypes, T.allTypes, types, this._type],
      ['family', T.families, T.allFamilies, view.families, view.family?.value],
      ['subfamily', T.subfamilies, T.allSubfamilies, view.subfamilies, view.subfamily?.value],
      ['productType', T.productTypes, T.allProductTypes, view.types, view.type?.value],
    ].filter(([, , , items]) => items.length);
  }

  /** field/dropdown de un filtro: elegir aplica y la primera opción («Todas…») lo quita. Con buscador, salvo tipo de documento (7 opciones a la vista). */
  _dropdown(attrs, [key, , all, items, value], label) {
    const option = (v, text, count) => el('chint-dropdown-option', { slot: 'options', value: v, selected: v === (value ?? '') || null, 'show-meta': count != null || null, 'hide-check': true },
      text, count != null ? el('span', { slot: 'meta' }, fmt.format(count)) : null);
    const field = el('chint-field-dropdown', { ...attrs, searchable: key === 'type' ? null : true },
      el('span', { slot: 'label' }, label),
      option('', all),
      items.filter((f) => f.count !== 0 || f.value === value).map((f) => option(f.value, f.label, f.count)));
    field.addEventListener('change', () => {
      const v = field.value || null;
      const owner = key === 'subfamily' ? items.find((f) => f.value === v)?.familyValue : null;
      this._apply(owner ? { family: owner, [key]: v } : { [key]: v });
    });
    return field;
  }

  /** Columna (≥ 1024): caja con rótulo. */
  _boxFilters() {
    return this._filterSpecs().map((spec) => this._dropdown(
      { name: `aside-${spec[0]}`, size: 'sm', 'show-label': true, filter: true }, spec, spec[1]));
  }

  /** Tablet y Mobile: las mismas cajas sin rótulo, en una fila; la lista sube desde abajo. */
  _chipFilters() {
    return this._filterSpecs().map((spec) => this._dropdown(
      { name: `chip-${spec[0]}`, type: 'chip', sheet: true }, spec, spec[1]));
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
    const q = this._query.trim();
    const levels = [this._data.family?.label, this._data.subfamily?.label, this._data.type?.label].filter(Boolean).join(' · ');
    // Con texto buscado, el título lo nombra una sola vez (la cantidad de abajo no lo repite).
    // La portada ya nombra el tipo, la familia o «Todos los documentos»: el título dice solo el nivel que sigue.
    if (q) this._scope.textContent = T.resultsFor(q);
    else if (type) this._scope.textContent = levels || T.allFamilies;
    else this._scope.textContent = this._data.family
      ? [this._data.subfamily?.label, this._data.type?.label].filter(Boolean).join(' · ') || T.allSubfamilies : T.allFamilies;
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
    if (this._missing()) {
      this._paging.hidden = true;
      this._list.replaceChildren(el('div', { class: 'list-none' }, el('p', { class: 'list-empty role-body' }, T.noDocuments),
        el('chint-button', { type: 'secondary', href: this.getAttribute('contact-href') || '/contacto', 'show-right-icon': true }, T.advisor)));
      return;
    }
    this._countText.textContent = type ? T.countDocs(total, type) : T.count(total);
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
      : { class: 'drow-act', type: 'secondary', size, 'aria-label': T.rowLabel(action, p.sku) }, action);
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
    const label = (text) => {
      act.textContent = text;
      act.setAttribute('aria-label', T.rowLabel(text, sku));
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
      label(type.action);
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
