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
//                     «Descargar ficha» baja el archivo directo, sin modal
//                   Tipo de documento y Familia se eligen en la columna (no son filtros aplicados: sin chips ni
//                   «Borrar filtros» en la barra; en Mobile y Tablet, el botón Filtros abre el drawer). 2026-12-18.
//   sin resultados: aviso con búsqueda sugerida + «O explorá por familia»
// cta/contact (slot cta) va en los tres. navbar y footer no son parte de este componente: van en la página.
import { ChintElement } from '../../base/chint-element.js';
import { pageCss, skeleton, sk, setLoading } from '../../base/page.js';
import { icon, iconStyles } from '../../base/icons.js';
import { getDownloadFamilies, searchDownloads } from '../../data/descargas.js';
import { getProductDownloads, getFichaSheets } from '../../data/productos.js';
import { bindFichaDownload, openFichaTecnica, fichaPdfFile } from '../../data/ficha-tecnica.js';
import { zipBlob } from '../../base/zip.js';
import '../button/button.js';
import '../document-row/document-row.js';
import '../search-bar/search-bar.js';
import '../card-family/card-family.js';
import '../breadcrumbs/breadcrumbs.js';
import '../download-tile/download-tile.js';
import '../icon-glass/icon-glass.js';
import '../section-related-products/section-related-products.js';
import '../results-toolbar/results-toolbar.js';
import '../field-dropdown/field-dropdown.js';
import '../icon-glass/icon-glass.js';
import '../dropdown-option/dropdown-option.js';
import '../filter-group/filter-group.js';
import '../filter-option/filter-option.js';
import '../filter-drawer/filter-drawer.js';
import '../tag-feature/tag-feature.js';
import '../pagination/pagination.js';
import '../modal-product-downloads/modal-product-downloads.js';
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
  zipNeedsFamily: (all) => `Elegí una familia para ${all.toLowerCase()}.`,
  // Contenido de los archivos simulados (simulate-documents, solo demo).
  sample: (kind, sku) => `DOCUMENTO DE EJEMPLO\n\n${kind} de ${sku}.\nTodavía no hay archivo real para este tipo de documento.\n`,
  zipProgress: (i, n) => `Preparando ${fmt.format(i)} de ${fmt.format(n)}…`,
  zipDone: (n) => `ZIP descargado: ${fmt.format(n)} archivos.`,
  zipError: 'No se pudo armar el ZIP. Probá de nuevo.',
  docTypes: 'Tipo de documento',
  allTypes: 'Todos',
  allFamilies: 'Todas las familias',
  filters: 'Filtros',
  clear: 'Borrar filtros',
  apply: (n) => `Ver ${fmt.format(n)} resultados`,
  count: (n, q) => `${fmt.format(n)} ${n === 1 ? 'producto' : 'productos'} con documentos${q ? ` para «${q}»` : ''}`,
  countDocs: (n, type, q) => `${fmt.format(n)} ${n === 1 ? type.one : type.many}${q ? ` para «${q}»` : ''}`,
  viewDownloads: 'Ver descargas',
  // PROVISORIO (exploración): textos sin Figma. TODO (equipo).
  rowLabel: (action, sku) => `${action}: ${sku}`,
  // Cantidad de descargas de la familia. Hoy cada producto tiene un solo archivo (la ficha técnica generada), así que es
  // la cantidad de productos. TODO (datos): contar archivos cuando haya más tipos (catálogos, manuales, certificados, CAD).
  familyDetail: (n) => `${fmt.format(n)} ${n === 1 ? 'descarga' : 'descargas'}`,
  results: 'Productos con documentos',
  loadMore: 'Cargar más productos',
  empty: 'No hay productos con documentos en esta familia.',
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
  allProducts: 'Todos los productos',
  searchSuggestion: (s) => `Buscar «${s}»`,
  advisor: 'Consultar a un asesor',
  siteSearch: (q) => `¿Buscabas un producto? Buscar «${q}» en todo el sitio`,
  loading: 'Cargando…',
  error: 'No se pudieron cargar los documentos.',
};

// «Explorá por tipo de documento»: un ícono glass plano por tipo (src/base/icons-glass.js). Sin nodo en Figma todavía.
// TODO (diseño): nodo de la sección. TODO (equipo): textos de cada tipo. TODO (datos): la base solo tiene la ficha técnica
// (real); los demás tipos no tienen archivos, así que sus cards quedan sin link y sin resultados. Con el atributo
// `simulate-documents` (solo demo, para ver cómo quedaría) todos los tipos tienen un archivo de ejemplo.
const DOC_TYPES = [
  // one · many · kind · action · all: textos del modo documento.
  { slug: 'ficha-tecnica', name: 'Fichas técnicas', detail: 'Datos y medidas de cada producto', icon: 'datasheet', real: true,
    one: 'ficha técnica', many: 'fichas técnicas', kind: 'Ficha técnica', action: 'Descargar ficha', all: 'Descargar todas las fichas' },
  { slug: 'catalogo', name: 'Catálogos', detail: 'Cada línea de producto completa', icon: 'catalog',
    one: 'catálogo', many: 'catálogos', kind: 'Catálogo', action: 'Descargar catálogo', all: 'Descargar todos los catálogos' },
  { slug: 'manual', name: 'Manuales de instalación', detail: 'Montaje y puesta en marcha', icon: 'manual',
    one: 'manual', many: 'manuales', kind: 'Manual de instalación', action: 'Descargar manual', all: 'Descargar todos los manuales' },
  { slug: 'certificado', name: 'Certificados', detail: 'Conformidad IRAM y CE', icon: 'iram',
    one: 'certificado', many: 'certificados', kind: 'Certificado', action: 'Descargar certificado', all: 'Descargar todos los certificados' },
  { slug: 'plano-cad', name: 'Planos CAD', detail: 'Dimensiones y modelos 2D y 3D', icon: 'cad',
    one: 'plano CAD', many: 'planos CAD', kind: 'Plano CAD', action: 'Descargar plano', all: 'Descargar todos los planos' },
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
/** Archivo de ejemplo de un tipo sin datos (simulate-documents). Es texto, para que no pase por un documento real. */
const sampleFile = (type, sku) => ({ name: `${fileSafe(`${type.kind} ${sku} (ejemplo)`)}.txt`, bytes: new TextEncoder().encode(T.sample(type.kind, sku)) });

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
  static styles = `${pageCss}\n${iconStyles}\n${css}\n${familyCss}`;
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
        el('div', { class: 'hero-text' }, slot('title'), slot('lead')),
        el('div', { class: 'hero-search' }, this._search)));
    let timer;
    const search = () => {
      clearTimeout(timer);
      if (this._search.value === this._query) return;
      this._query = this._search.value;
      // Buscar el nombre de un tipo de documento («ficha técnica», «fichas») aplica el filtro Tipo de documento.
      const type = this._matchType(this._query);
      if (type) {
        this._type = type.slug;
        this._query = '';
        this._search.value = '';
      }
      this._page = 1;
      this._writeState();
      this._refresh();
    };
    this._search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(search, 250); });
    this._search.addEventListener('chint:search-submit', search);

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
      el('div', { class: 'empty-card', role: 'status' },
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
    this._crumbs = el('div', { class: 'crumbs', hidden: true }, inner('', this._breadcrumbs));

    // ── Tipos de documento (estado inicial): título y card/family md con el ícono glass de cada tipo.
    this._types = el('section', { class: 'types', hidden: true }, inner('',
      slot('types-heading'),
      el('div', { class: 'family-grid' }, DOC_TYPES.map((t) => {
        const card = el('chint-card-family', { size: 'md', layout: 'leading', 'show-image': true, ...(this._available(t) ? { 'show-arrow': true, href: `/descargas?tipo=${t.slug}` } : {}) },
          el('chint-icon-glass', { slot: 'image', icon: t.icon, size: 'lg' }), t.name, el('span', { slot: 'detail' }, t.detail));
        card.style.setProperty('--chint-size-thumbnail', 'var(--chint-size-thumbnail-lg)');
        return card;
      }))));

    // ── Explorá por familia (estado inicial) / O explorá por familia (sin resultados).
    // Carrusel de familias (section/related-products sin su encabezado, que es el de la página). PROVISORIO: cards
    // propias sin nodo en Figma (fondo gris y forma suave detrás de la foto). TODO (diseño).
    this._familyGrid = el('chint-section-related-products', { class: 'family-carousel', bleed: true });
    // El carrusel va fuera de .inner para ocupar todo el ancho de la pantalla (bleed): la siguiente card asoma y se corta.
    this._families = el('section', { class: 'families', hidden: true },
      inner('',
        el('div', { class: 'heading heading-default' }, slot('families-heading')),
        el('div', { class: 'heading heading-empty' }, slot('families-empty-heading'))),
      this._familyGrid);

    // ── Con resultados: columna con el filtro de familia (≥ 1024) + barra, grilla y paginación.
    this._asideGroup = el('div', { class: 'aside-groups' });
    // Sin «Ordenar por» (2026-12-29): los resultados salen por código A–Z o, con texto buscado, por relevancia. La barra
    // queda solo con el botón Filtros (Mobile y Tablet); la cantidad va en la fila del botón de descarga.
    this._toolbar = el('chint-results-toolbar', { class: 'toolbar', 'show-filters': true });
    this._countText = el('p', { class: 'bulk-count role-body' });
    this._toolbar.addEventListener('chint:filters', () => {
      this._draft = this._currentFilters();
      this._renderDrawerFilters();
      this._drawer.show();
    });
    this._toolbar.addEventListener('chint:clear', () => this._apply({ type: null, family: null }));

    // Descargar todo: aparece con un tipo de documento y una familia (o una búsqueda) elegidos.
    this._zipButton = el('chint-button', { type: 'primary', size: 'md', 'show-right-icon': true, 'right-icon': 'download' });
    this._zipButton.addEventListener('click', () => this._downloadZip());
    this._zipStatus = el('p', { class: 'bulk-status role-body-sm', role: 'status' });
    this._bulk = el('div', { class: 'bulk' }, this._countText, this._zipStatus, this._zipButton);
    this._drawerGroups = el('div', { slot: 'groups', class: 'aside-groups' });
    this._drawerApply = el('span', { slot: 'apply-label' });
    this._drawer = el('chint-filter-drawer', { 'show-footer': true },
      el('span', { slot: 'title' }, T.filters), this._drawerGroups, el('span', { slot: 'clear-label' }, T.clear), this._drawerApply);
    // En el drawer nada se aplica al tocar una opción (2026-12-28, como 04 Productos): las opciones cambian un
    // borrador (this._draft) y «Ver N resultados» lo aplica; cerrar con ×, Esc o el velo lo descarta.
    // «Borrar filtros» vuelve el borrador a «Todos» y «Todas las familias», sin aplicarlo.
    this._draft = null;
    this._drawer.addEventListener('chint:clear', () => {
      this._draft = { type: null, family: null, subfamily: null, productType: null };
      this._renderDrawerFilters();
    });
    this._drawer.addEventListener('chint:apply', () => this._applyDraft());
    this._drawer.addEventListener('toggle', (e) => {
      if (e.detail.open || !this._draft) return;
      this._draft = null;
      this._renderDrawerFilters();
    });

    this._list = el('div', { class: 'list', role: 'region', 'aria-label': T.results, tabindex: '-1' });
    this._list.addEventListener('click', (e) => this._onRowAction(e));
    this._more = el('chint-button', { type: 'secondary', 'show-right-icon': true }, T.loadMore);
    this._more.addEventListener('click', () => { this._page += 1; this._writeState(); this._renderResults(true); });
    this._pagination = el('chint-pagination');
    this._pagination.addEventListener('chint:page', (e) => {
      this._page = e.detail.page;
      this._writeState();
      this._renderResults();
      this._list.scrollIntoView({ block: 'start' });
      this._list.focus({ preventScroll: true });
    });
    this._paging = el('div', { class: 'paging' }, this._more, this._pagination);
    this._results = el('section', { class: 'results', hidden: true }, inner('results-body',
      el('aside', { class: 'aside', 'aria-label': T.filters }, this._asideGroup),
      el('div', { class: 'main' }, this._toolbar, this._bulk, this._list, this._paging)),
    this._drawer);

    // ── Preguntas frecuentes (estado inicial): intro + faq/item.
    this._faq = el('section', { class: 'faq', hidden: true }, inner('faq-grid',
      el('div', { class: 'faq-intro' }, slot('faq-heading'), slot('faq-body'), slot('faq-link')),
      el('div', { class: 'faq-list' }, slot('faq'))));

    // ── cta/contact (los tres estados): llega de la página (slot cta).
    const cta = el('section', { class: 'cta' }, inner('', slot('cta')));

    // Modal de descargas: lo abre «Ver descargas» de cada fila (modo producto).
    this._modal = el('chint-modal-product-downloads', { 'show-image': true });

    // Esqueleto con el layout de los resultados: filtro Familia, barra de resultados y grilla.
    this._skeleton = skeleton('section', 'results', inner('results-body',
      el('div', { class: 'aside' }, sk.filters(1, { nav: false })),
      el('div', { class: 'main' }, el('div', { class: 'toolbar' }, sk.toolbar({ search: false })), el('div', { class: 'sk-rows' }, sk.specGroup(6)))));
        this.shadowRoot.append(this._crumbs, hero, this._status, this._skeleton, this._empty, this._results, this._downloads, this._types, this._families, this._faq, cta, this._modal);
    this._readState();
    this._search.value = this._query;
    this._layoutSearch();
    window.addEventListener('popstate', () => { this._readState(); this._search.value = this._query; this._refresh(); });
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

  // ---------- Estado (URL: q, familia, ver, tipo, orden, pagina) ----------

  _readState() {
    const q = new URLSearchParams(location.search);
    this._query = q.get('q') ?? '';
    this._family = q.get('familia') || null;
    this._subfamily = q.get('subfamilia') || null;
    this._productType = q.get('producto') || null;
    this._all = q.get('ver') === 'todos';
    this._type = DOC_TYPES.find((t) => this._available(t) && t.slug === q.get('tipo'))?.slug ?? null;
    // Un link con ?q=ficha técnica también llega con el filtro aplicado.
    const typed = this._matchType(this._query);
    if (typed) { this._type = typed.slug; this._query = ''; }
    this._page = Math.max(1, parseInt(q.get('pagina'), 10) || 1);
  }

  _writeState() {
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
    history.replaceState(history.state, '', `${location.pathname}${s ? `?${s}` : ''}${location.hash}`);
  }

  _searching() { return Boolean(this._query.trim() || this._family || this._all || this._type); }

  /** Tipo de documento con archivos cuyo nombre coincide con el texto buscado (sin tildes ni mayúsculas). */
  _matchType(q) {
    const norm = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
    const text = norm(q);
    if (!text) return null;
    return DOC_TYPES.find((t) => this._available(t) && [t.name, t.kind, t.one, t.many, t.slug.replace(/-/g, ' ')].some((n) => norm(n) === text)) ?? null;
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
    this._writeState();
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

  /** ¿Hay archivos de este tipo? Hoy solo fichas técnicas; con simulate-documents, todos. */
  _available(type) { return Boolean(type.real) || this.hasAttribute('simulate-documents'); }

  _currentSort() { return this._query.trim() ? 'relevancia' : 'codigo-asc'; }

  _setQuery(q) {
    if (!q) return;
    this._query = q;
    this._search.value = q;
    this._page = 1;
    this._writeState();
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
    // Sin resultados con texto buscado: aviso. Con una familia sin productos (sin texto), la grilla dice que está vacía.
    if (!data.products.length && this._query.trim()) {
      this._suggestion = data.suggestion;
      this._syncEmpty();
      this._show('empty');
      return;
    }
    this._renderFilters();
    this._renderResults();
    this._show('results');
  }

  /** Muestra las secciones de cada estado. */
  _show(state) {
    this._status.hidden = state !== 'error';
    this._results.hidden = state !== 'results';
    this._empty.hidden = state !== 'empty';
    this._types.hidden = state !== 'initial';
    this._downloads.hidden = state !== 'initial';
    this._crumbs.hidden = !(state === 'results' || state === 'empty');
    // Con resultados o sin ellos, el encabezado queda en solo el buscador (2026-12-29).
    this._hero.toggleAttribute('data-compact', !this._crumbs.hidden);
    if (!this._crumbs.hidden) this._renderCrumbs();
    this._families.hidden = !(state === 'initial' || state === 'empty');
    this._families.toggleAttribute('data-empty', state === 'empty');
    this._faq.hidden = state !== 'initial';
  }

  /** Descargas / lo elegido. «Descargas» vuelve a la página sin búsqueda ni filtros. */
  _renderCrumbs() {
    const q = this._query.trim();
    const type = this._docType();
    const { family, subfamily, type: productType } = this._data ?? {};
    const href = (params) => `${location.pathname}?${new URLSearchParams(params)}`;
    const trail = [];
    if (q) trail.push({ label: T.resultsFor(q) });
    else {
      const base = type ? { tipo: type.slug } : {};
      if (type) trail.push({ label: type.name, params: base });
      if (family) trail.push({ label: family.label, params: { ...base, familia: family.value } });
      if (subfamily) trail.push({ label: subfamily.label, params: { ...base, familia: family.value, subfamilia: subfamily.value } });
      if (productType) trail.push({ label: productType.label });
      if (!trail.length) trail.push({ label: T.allProducts });
    }
    const current = trail.pop();
    this._breadcrumbs.replaceChildren(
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

  // ---------- Filtros: tipo de documento (lista) y los niveles de producto (desplegables) ----------

  _renderFilters() {
    this._replaceKeepingFocus(this._asideGroup, this._filterGroups('aside', this._currentFilters()));
    this._renderDrawerFilters();

    // Sin chips ni «Borrar filtros» en la barra: se elige en la columna (2026-12-18). Lo elegido solo suma al contador del
    // botón Filtros (Mobile y Tablet).
    const applied = [this._docType(), this._data.family, this._data.subfamily, this._data.type].filter(Boolean).length;
    if (applied) this._toolbar.setAttribute('filters-count', applied);
    else this._toolbar.removeAttribute('filters-count');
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

  /**
   * Tipo de documento (selección única, como 08 Blog) y desplegables Familia y Subfamilia, siempre visibles; Tipo de
   * producto aparece cuando la subfamilia elegida lo tiene (2026-12-29).
   * @param {'aside' | 'drawer'} prefix aside: elegir aplica; drawer: cambia el borrador (this._draft).
   */
  _filterGroups(prefix, sel) {
    const view = this._data.view({ ...sel, sort: this._currentSort() });
    const drawer = prefix === 'drawer';
    const pick = (changes) => {
      if (drawer && this._draft) this._pickDraft(changes);
      else this._apply(changes);
    };
    // Cada producto tiene su ficha técnica, así que su cantidad es la de productos; los tipos sin archivos en la base
    // quedan en 0 y ocultos. TODO (datos): cantidades reales cuando haya catálogos, manuales, certificados y CAD.
    const total = view.products.length;
    const types = [
      { value: '', label: T.allTypes, count: total },
      ...DOC_TYPES.map((t) => ({ value: t.slug, label: t.name, count: this._available(t) ? total : 0 })),
    ];
    const docType = el('chint-filter-group', { type: drawer ? 'box' : 'divider', open: true },
      el('span', { slot: 'title' }, T.docTypes),
      types.map((f) => {
        const selected = f.value === (sel.type ?? '');
        const opt = el('chint-filter-option', { slot: 'options', control: 'none', name: `${prefix}-tipo`, value: f.value || 'all', selected: selected || null, 'show-count': true, hidden: f.count === 0 && !selected ? true : null },
          f.label, el('span', { slot: 'count' }, fmt.format(f.count)));
        opt.addEventListener('change', () => { if (opt.checked) pick({ type: f.value || null }); });
        return opt;
      }));

    const dropdown = (key, label, all, items, value) => {
      if (!items.length) return null;
      const option = (v, text, count) => el('chint-dropdown-option', { slot: 'options', value: v, selected: v === (value ?? '') || null, 'show-meta': count != null || null },
        text, count != null ? el('span', { slot: 'meta' }, fmt.format(count)) : null);
      const field = el('chint-field-dropdown', { name: `${prefix}-${key}`, size: 'sm', 'show-label': true },
        el('span', { slot: 'label' }, label),
        option('', all),
        items.filter((f) => f.count || f.value === value).map((f) => option(f.value, f.label, f.count)));
      field.addEventListener('change', () => {
        const v = field.value || null;
        const owner = key === 'subfamily' ? items.find((f) => f.value === v)?.familyValue : null;
        pick(owner ? { family: owner, [key]: v } : { [key]: v });
      });
      return field;
    };
    return [
      docType,
      dropdown('family', T.families, T.allFamilies, view.families, view.family?.value),
      dropdown('subfamily', T.subfamilies, T.allSubfamilies, view.subfamilies, view.subfamily?.value),
      dropdown('productType', T.productTypes, T.allProductTypes, view.types, view.type?.value),
    ].filter(Boolean);
  }

  /** Grupos del drawer: el borrador mientras está abierto; si no, lo aplicado. */
  _renderDrawerFilters() {
    if (!this._data) return;
    const sel = this._draft ?? this._currentFilters();
    this._replaceKeepingFocus(this._drawerGroups, this._filterGroups('drawer', sel));
    this._drawerApply.textContent = T.apply(this._data.view(sel).products.length);
  }

  /** Elegir en el drawer cambia el borrador, sin aplicarlo. */
  _pickDraft(changes) {
    this._draft = this._merge(this._draft, changes);
    // El tipo de documento no cambia las cantidades: sin rearmar, el foco queda en la opción elegida.
    if ('type' in changes) return;
    this._renderDrawerFilters();
  }

  /** Aplica el borrador del drawer (como elegir en la columna). */
  _applyDraft() {
    const d = this._draft;
    this._draft = null;
    if (!d) return;
    const cur = this._currentFilters();
    if (Object.keys(cur).every((k) => d[k] === cur[k])) return;
    this._apply(d);
  }

  // ---------- Descargar todo (ZIP) ----------

  _syncBulk() {
    const total = this._data.products.length;
    const type = this._docType();
    const bounded = Boolean(this._data.family || this._query.trim());
    // Cambiar de filtros cancela un ZIP en curso.
    this._zipJob = null;
    this._zipButton.hidden = !(type && total > 0 && bounded);
    this._zipButton.removeAttribute('disabled');
    this._zipButton.textContent = type?.all ?? '';
    this._zipStatus.textContent = type && total > 0 && !bounded ? T.zipNeedsFamily(type.all) : '';
  }

  /** Genera las fichas de lo listado (de a 4) y las baja en un solo ZIP. */
  async _downloadZip() {
    const job = (this._zipJob = Symbol());
    const skus = this._data.products.map((p) => p.sku);
    const type = this._docType();
    const name = [type.name, this._data.family?.label, this._data.subfamily?.label, this._data.type?.label, this._query.trim()]
      .filter(Boolean).join(' - ');
    this._zipButton.setAttribute('disabled', '');
    this._zipStatus.textContent = T.zipProgress(0, skus.length);
    try {
      if (type.slug !== 'ficha-tecnica') {
        download(zipBlob(skus.map((sku) => sampleFile(type, sku))), `${fileSafe(name)}.zip`);
        this._zipStatus.textContent = T.zipDone(skus.length);
        this._zipButton.removeAttribute('disabled');
        return;
      }
      const sheets = await getFichaSheets(skus);
      const files = [];
      let next = 0;
      let done = 0;
      const worker = async () => {
        while (next < sheets.length && job === this._zipJob) {
          const i = next++;
          files[i] = await fichaPdfFile(sheets[i]);
          done += 1;
          if (job === this._zipJob) this._zipStatus.textContent = T.zipProgress(done, sheets.length);
        }
      };
      await Promise.all(Array.from({ length: 4 }, worker));
      if (job !== this._zipJob) return;
      download(zipBlob(files), `${fileSafe(name)}.zip`);
      this._zipStatus.textContent = T.zipDone(files.length);
    } catch (err) {
      console.error('[chint] downloads-page:', err);
      if (job === this._zipJob) this._zipStatus.textContent = T.zipError;
    }
    if (job === this._zipJob) this._zipButton.removeAttribute('disabled');
  }

  // ---------- Resultados (como 04 Productos) ----------

  /** @param {boolean} [append] «Cargar más»: suma la página siguiente debajo de las que ya se ven. */
  _renderResults(append = false) {
    if (!this._data) return;
    const { products } = this._data;
    const total = products.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    this._page = Math.min(this._page, pages);
    if (!append) this._from = this._page;
    this._from = Math.min(this._from ?? this._page, this._page);
    const shown = products.slice((this._from - 1) * PAGE_SIZE, this._page * PAGE_SIZE);

    const type = this._docType();
    this._countText.textContent = type ? T.countDocs(total, type, this._query.trim()) : T.count(total, this._query.trim());
    this._more.hidden = this._page >= pages;
    // En celular, solo «Cargar más» (como 04 Productos).
    this._pagination.hidden = pages <= 1 || this._mobile.matches;
    this._paging.hidden = this._more.hidden && this._pagination.hidden;
    this._pagination.setAttribute('total', pages);
    this._pagination.setAttribute('current', this._page);

    this._list.dataset.mode = type ? 'document' : 'product';
    if (!shown.length) {
      this._list.replaceChildren(el('p', { class: 'list-empty role-body' }, T.empty));
      return;
    }
    this._list.replaceChildren(...shown.map((p) => this._row(p, type)));
  }

  // Fila horizontal de resultados (exploración 2026-12-17, sin nodo en Figma: TODO diseño). Con botón (2026-12-18).
  // Misma fila para los dos modos; lo que cambia es la acción:
  //   producto  → «Ver descargas» (button Secondary md) abre modal/product-downloads
  //   documento → «Descargar ficha» (con download) genera el PDF y lo abre, sin modal; debajo de la descripción, una
  //               pastilla (tag/feature) con el tipo y el formato del documento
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
      p.description ? el('span', { class: 'drow-detail role-body' }, p.description) : null,
      type ? el('span', { class: 'drow-kind' }, el('chint-tag-feature', {}, type.real ? `${type.kind} · PDF` : `${type.kind} · Ejemplo`)) : null);
    const act = el('chint-button', type
      ? { class: 'drow-act', type: 'secondary', size: 'md', 'show-right-icon': true, 'right-icon': 'download', 'aria-label': T.rowLabel(action, p.sku) }
      : { class: 'drow-act', type: 'secondary', size: 'md', 'aria-label': T.rowLabel(action, p.sku) }, action);
    return el('article', { class: 'drow', 'data-slug': p.slug, 'data-sku': p.sku }, thumb, texts, act);
  }

  /** Acción de la fila: modal (modo producto) o descarga directa (modo documento). */
  _onRowAction(e) {
    const act = e.target.closest('.drow-act');
    const row = act?.closest('.drow');
    if (!row) return;
    const slug = row.dataset.slug;
    const type = this._docType();
    if (type && !type.real) {
      const file = sampleFile(type, row.dataset.sku);
      download(new Blob([file.bytes], { type: 'text/plain' }), file.name);
      return;
    }
    if (type) {
      // La pestaña se abre en el clic (si no, el navegador la bloquea) y el PDF se arma cuando llegan los datos.
      openFichaTecnica(getProductDownloads(slug).then((d) => d?.files.find((f) => f.sheet)?.sheet ?? null));
    } else {
      this._openDownloads(slug);
    }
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
      ...(this.hasAttribute('simulate-documents') ? DOC_TYPES.filter((t) => !t.real).map((t) => {
        const row = el('chint-document-row', { icon: t.icon === 'iram' ? 'certificate' : (t.icon === 'document' ? 'catalog' : t.icon), generate: true }, t.kind, el('span', { slot: 'meta' }, 'Ejemplo'));
        row.addEventListener('click', (e) => {
          e.preventDefault();
          const file = sampleFile(t, p.sku);
          download(new Blob([file.bytes], { type: 'text/plain' }), file.name);
        });
        return row;
      }) : []),
    ].filter(Boolean));
    this._modal.show();
  }
}

ChintDownloadsPage.define('chint-downloads-page');
