// <chint-products-page> · Figma: página 04 Productos (8:2), secciones Desktop · 1440 (1321:44155), Mobile · 390
// (1362:11743), Tablet · 768 (1420:12659), Desktop · 1920 (1360:7784) y Wide · 2560 (1360:10328). Ver README.md.
// Arma el listado de un nivel con los datos de src/data/listado.js:
//   Productos (todas) → Categoría (data-category) → Familia (data-category + data-family).
// En Productos y en una categoría, la columna muestra el nivel siguiente (navegación); en una categoría (lista fija,
// src/data/filtros-categorias.json) y en una familia, también los filtros técnicos.
// navbar y footer no son parte de este componente: van en la página. La banda de videos y notas llega por slot.
import { ChintElement } from '../../base/chint-element.js';
import { pageCss, skeleton, sk, setLoading } from '../../base/page.js';
import { getListing, applyFilters, cleanSelection, SORTS, TYPE_FILTER } from '../../data/listado.js';
import { getProductDownloads } from '../../data/productos.js';
import { getMenuFamilies } from '../../data/familias.js';
import { bindFichaDownload } from '../../data/ficha-tecnica.js';
import { filterOptions, SEARCH_MIN_OPTIONS } from '../../base/option-search.js';
import '../breadcrumbs/breadcrumbs.js';
import '../button/button.js';
import '../document-row/document-row.js';
import '../chip-filter/chip-filter.js';
import '../results-toolbar/results-toolbar.js';
import '../search-bar/search-bar.js';
import '../field-dropdown/field-dropdown.js';
import '../dropdown-option/dropdown-option.js';
import '../filter-group/filter-group.js';
import '../filter-option/filter-option.js';
import '../filter-drawer/filter-drawer.js';
import '../filter-menu-row/filter-menu-row.js';
import '../button-icon/button-icon.js';
import '../card-product/card-product.js';
import '../product-related-row/product-related-row.js';
import '../tag-feature/tag-feature.js';
import '../pagination/pagination.js';
import '../modal-product-downloads/modal-product-downloads.js';
import css from './products-page.css?inline';
import { attachSuggestions, suggestionsCss } from '../search-results/suggestions.js';
import wave from '../downloads-page/wave.svg?raw';

/** Productos por página (nota de Figma: 24, cierra en grillas de 3 y 4). */
const PAGE_SIZE = 24;
/** Cards con la foto sin loading="lazy": la primera fila (hasta 4 columnas), que se ve al cargar. */
const EAGER_CARDS = 4;
/** Ícono de cada sección de filtros (2026-12-29): por clave del filtro; category = Familia y
 * family = Subfamilia (los niveles de `hierarchy`). */
const FILTER_ICONS = {
  category: 'layout-grid',
  family: 'layers',
  sub_familia: 'layers',
  [TYPE_FILTER]: 'package',
  polos: 'columns-3',
  corriente: 'zap',
  tension: 'activity',
  potencia: 'gauge',
  ip: 'droplets',
  tipo_proteccion: 'shield-check',
  corr_cortocircuito: 'zap-off',
  contactos_auxiliares: 'toggle-right',
  cat_empleo: 'cog',
  sensibilidad_fuga: 'radar',
};
/** Estilo de esos íconos, para comparar: atributo filter-icons = glass (por defecto) · line. */
const titleIcon = (page, key) => ({ 'title-icon': FILTER_ICONS[key] ?? null, 'title-icon-type': page.enumAttr('filter-icons', ['glass', 'line'], 'glass') });
// Filtros con más opciones: 8 visibles + «Ver más (n)» (Figma 1220:5111).
const MAX_FILTER_OPTIONS = 8;
/** Familias o subfamilias a la vista antes de «Ver más (n)». Con 8 o menos se ven todas (no vale la pena ocultar 1 o 2). */
const MAX_NAV_OPTIONS = 6;
/** Vista elegida (lista · grilla), recordada por visitante. */
const VIEW_KEY = 'chint:vista-productos';

const fmt = new Intl.NumberFormat('es-AR');

// Textos de interfaz: los de Figma (04 Productos).
const T = {
  filters: 'Filtros',
  back: 'Volver',
  filtersCount: (n) => `Filtros (${n})`,
  clear: 'Borrar filtros',
  apply: (n) => `Ver ${fmt.format(n)} resultados`,
  chip: (label, v) => `${label}: ${v}`,
  removeChip: (label, v) => `Quitar filtro ${label}: ${v}`,
  skip: 'Ir a los resultados',
  retry: 'Reintentar',
  // «Mostrando N de T productos» debajo del título (2026-12-23); N = las cards de la página actual.
  count: (shown, total) => (shown === total ? `${fmt.format(total)} ${total === 1 ? 'producto' : 'productos'}` : `Mostrando ${fmt.format(shown)} de ${fmt.format(total)} productos`),
  results: 'Productos',
  empty: 'No hay productos con estos filtros.',
  didYouMean: '¿Quisiste decir',
  emptyQuery: (q) => `No encontramos productos para «${q}»`,
  emptyIdeas: 'Probá con otro código o modelo, con menos palabras o entrá por una familia.',
  families: 'Familias de productos',
  advisor: 'Consultar con un asesor',
  // Buscador del nivel (Figma 04 Productos): Desktop y Tablet con «por código o descripción»; Mobile, corto.
  // 2026-12-30: el texto dice el alcance, porque dentro de una familia también busca en todas.
  searchPlaceholder: (compact) => (compact ? 'Buscar en todo el catálogo' : 'Buscar en todo el catálogo por código o descripción'),
  searchLabel: () => 'Buscar productos',
  sort: 'Ordenar por',
  loading: 'Cargando productos…',
  error: 'No se pudieron cargar los productos.',
  notFound: 'No encontramos esta categoría.',
  allProducts: 'Ver todos los productos',
};

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === true) n.setAttribute(k, '');
    else if (v != null && v !== false) n.setAttribute(k, v);
  }
  n.append(...children.flat().filter((c) => c != null));
  return n;
};

// Imagen de la base que no carga (URL rota): se quita y el componente muestra placeholder/image.
// Mientras carga lleva data-chint-loading: la card muestra un fondo gris en su lugar (products-page.css).
const img = (attrs) => {
  const i = el('img', { ...attrs, 'data-chint-loading': true });
  i.addEventListener('load', () => i.removeAttribute('data-chint-loading'), { once: true });
  i.addEventListener('error', () => i.remove(), { once: true });
  return i;
};

// Clave del filtro en la URL: «U_Polos» → «polos», «subfamily» → «tipo» (estado del listado al volver de una ficha).
const paramOf = (key) => (key === 'subfamily' ? 'tipo' : key.replace(/^U_/, '').toLowerCase());

// Firma de los grupos de filtros (claves y opciones): si cambia, se vuelven a armar.
const groupsSignature = (groups) => groups.map((g) => `${g.key}:${g.options.map((o) => o.value).join('|')}`).join('||');

export class ChintProductsPage extends ChintElement {
  static styles = `${pageCss}\n${suggestionsCss}\n${css}`;
  static observedAttributes = ['data-category', 'data-family', 'href-template', 'results-href', 'contact-href'];

  render() {
    this._pagePath = location.pathname;
    // Atrás y Adelante recorren filtros, páginas y búsquedas (2026-12-30).
    this.listenWhileConnected(window, 'popstate', () => this._onPopState());
    this._mobile = matchMedia('(max-width: 767px)');
    this.listenWhileConnected(this._mobile, 'change', () => { this._layoutSearch(); this._renderResults(); });

    this._status = el('p', { class: 'status role-body', role: 'status' });
    // Error de carga: «Reintentar» vuelve a pedir los datos (el catálogo no queda guardado si falló).
    this._retry = el('chint-button', { type: 'secondary', class: 'retry', hidden: true }, T.retry);
    this._retry.addEventListener('click', () => this._load());
    this._root = el('div', { class: 'page' });

    // 2026-12-29: banner con foto (slot hero-image), migas, h1, bajada (slot lead) y buscador. Va fuera de _root:
    // no se vuelve a armar con cada carga, así el buscador
    // conserva el foco y el cursor mientras se escribe.
    this._breadcrumbs = el('chint-breadcrumbs');
    this._fallbackTitle = el('span', { class: 'fallback-title' });
    this._search = el('chint-search-bar', { name: 'q', 'aria-label': T.searchLabel() });
    // Al escribir, sugerencias como en el navbar (2026-12-30; antes filtraba en vivo, 2026-12-09). Con Enter o «Ver todos
    // los resultados», el listado pasa a ser «Resultados para …» de todo el sitio, sin recargar la página; con el texto
    // vacío vuelve al nivel de la página.
    this._suggestions = attachSuggestions({
      bar: this._search,
      allHref: (q) => this._resultsHref(q),
      itemHref: (item) => this._href(item.slug),
      onSearch: async (q) => {
        this._search.value = q;
        if ((this._liveQuery ?? (this._listing?.query || '')) === q) return;
        await this._liveSearch(q);
        // El foco pasa a la lista (en celular, además, se va el teclado). Al vaciar queda en el buscador.
        if (q && this._liveQuery === q && this._listing?.query === q) this._list.focus({ preventScroll: true });
      },
    });
    this.listenWhileConnected(document, 'pointerdown', this._suggestions.outside, { capture: true });
    this._layoutSearch();
    const waveEl = el('div', { class: 'wave', 'aria-hidden': 'true' });
    waveEl.innerHTML = wave;
    const hero = el('section', { class: 'hero' },
      el('div', { class: 'hero-bg' }, el('slot', { name: 'hero-image' })),
      waveEl,
      el('div', { class: 'hero-content' },
        el('div', { class: 'crumbs' }, this._breadcrumbs),
        el('div', { class: 'hero-text' }, el('slot', { name: 'title' }, this._fallbackTitle), el('slot', { name: 'lead' })),
        el('div', { class: 'hero-search' }, this._suggestions.box)));
    // Banda «Videos y notas» (contenido del CMS de Webflow): solo se muestra si llegan artículos.
    this._articlesSlot = el('slot', { name: 'articles' });
    this._articles = el('section', { class: 'articles', hidden: true },
      el('div', { class: 'articles-inner' }, el('slot', { name: 'articles-title' }), el('div', { class: 'articles-grid' }, this._articlesSlot)));
    this._articlesSlot.addEventListener('slotchange', () => {
      this._articles.hidden = !this._articlesSlot.assignedElements().length;
    });
    // Modal de descargas: lo abre «Descargas» de cada card (chint:downloads).
    this._modal = el('chint-modal-product-downloads', { 'show-image': true });
    // Esqueleto con el layout del listado: columna de filtros, barra de resultados y grilla (el banner ya se ve).
    this._skeleton = skeleton('div', 'page',
      el('div', { class: 'body' },
        el('div', { class: 'aside' }, sk.filters(3)),
        el('div', { class: 'main' }, el('div', { class: 'toolbar' }, sk.toolbar({ search: false })), sk.cards(6, { bleed: true }))));
    this.shadowRoot.append(hero, this._status, this._retry, this._skeleton, this._root, this._articles, this._modal);
    this._root.addEventListener('chint:downloads', (e) => this._openDownloads(e.target.closest('[data-slug]')?.dataset.slug));
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._suggestions?.close();
  }

  update(name) {
    if (name && !['data-category', 'data-family', 'href-template', 'results-href'].includes(name)) return;
    // Al reconectarse con el mismo nivel no se vuelve a armar: se conservan filtros, foco y scroll (SD-07).
    const key = ['data-category', 'data-family', 'href-template', 'results-href'].map((a) => this.getAttribute(a)).join('|');
    if (!name && key === this._loadedKey) return;
    this._loadedKey = key;
    this._load();
  }

  /** URL de la ficha. TODO (equipo): estructura de URL de la ficha (docs/urls.md). */
  _href(slug) {
    return (this.getAttribute('href-template') || '/productos/{slug}').replace('{slug}', encodeURIComponent(slug));
  }

  /**
   * @param {{ live?: boolean }} [options] live: recarga por una búsqueda; no vacía la página ni muestra el
   *   esqueleto (la lista cambia cuando llegan los resultados).
   */
  async _load({ live = false } = {}) {
    const ticket = (this._ticket = Symbol());
    this._retry.hidden = true;
    if (!live) {
      this.setAttribute('aria-busy', 'true');
      this._status.textContent = T.loading;
      this._root.replaceChildren();
      setLoading(this._skeleton, this._status, true);
    }
    let listing;
    try {
      // Sin categoría y con ?q=: resultados de la búsqueda del sitio (mismo listado, solo lo encontrado).
      // Con el buscador (this._liveQuery) la búsqueda es de todo el sitio aunque la página sea una categoría.
      const typed = this._liveQuery ?? null;
      const category = typed ? null : this.dataset.category || null;
      const family = typed ? null : this.dataset.family || null;
      const query = typed ?? (category ? '' : (new URLSearchParams(location.search).get('q') ?? ''));
      listing = await getListing({ category, family, query });
    } catch (e) {
      if (ticket !== this._ticket) return;
      console.error(e);
      this._status.textContent = T.error;
      this._retry.hidden = false;
      this.removeAttribute('aria-busy');
      setLoading(this._skeleton, this._status, false);
      return;
    }
    if (ticket !== this._ticket) return;
    this.removeAttribute('aria-busy');
    setLoading(this._skeleton, this._status, false);
    if (!listing) {
      // Con un link de vuelta al listado completo (audit 2026-12-23).
      this._status.replaceChildren(T.notFound, ' ', el('a', { href: '/productos' }, T.allProducts));
      return;
    }
    this._status.textContent = '';
    this._listing = listing;
    // En resultados, el h1 de la página dice «Resultados para “…”» (en el HTML va «Productos»).
    const h1 = this.querySelector(':scope > [slot="title"]');
    // 2026-12-28: el texto buscado se corta solo en los espacios: un word joiner (U+2060) después de cada guion o barra
    // evita que un código como «NXM-630S/3300» quede partido en dos renglones. Si una palabra no entra en el renglón, la
    // corta igual overflow-wrap: anywhere.
    if (h1) { this._h1Text ??= h1.textContent; h1.textContent = listing.query ? listing.title.replace(/([-/])/g, '$1⁠') : this._h1Text; }
    this._readState();
    // En vivo no se toca el texto del buscador: la persona puede seguir escribiendo.
    if (!live) this._search.value = this._query;
    this._build();
  }

  // ---------- Estado (URL: filtros, página; localStorage: vista) ----------

  _readState() {
    const q = new URLSearchParams(location.search);
    this._selection = {};
    for (const f of this._listing.filters) {
      const values = q.getAll(paramOf(f.key)).filter(Boolean);
      if (values.length) this._selection[f.key] = values;
    }
    this._selection = cleanSelection(this._listing, this._selection);
    const page = Math.max(1, parseInt(q.get('pagina'), 10) || 1);
    this._from = page;
    this._to = page;
    this._query = q.get('q') ?? '';
    // Orden: el de la URL si es válido; si no, el de por defecto (con texto buscado, «Más relevantes»).
    this._sort = SORTS.some((s) => s.value === q.get('orden')) ? q.get('orden') : null;
    let view = 'grid';
    try { view = localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid'; } catch { /* sin almacenamiento */ }
    this._view = view;
  }

  /** @param {{ push?: boolean }} [options] push: entrada nueva en el historial, para que Atrás deshaga el cambio. */
  _writeState({ push = false } = {}) {
    const q = new URLSearchParams(location.search);
    for (const f of this._listing.filters) q.delete(paramOf(f.key));
    for (const [key, values] of Object.entries(this._selection)) for (const v of values) q.append(paramOf(key), v);
    if (this._to > 1) q.set('pagina', this._to);
    else q.delete('pagina');
    if (this._query.trim()) q.set('q', this._query.trim());
    else q.delete('q');
    if (this._sort && this._sort !== this._defaultSort()) q.set('orden', this._sort);
    else q.delete('orden');
    const s = q.toString();
    this._setUrl(`${location.pathname}${s ? `?${s}` : ''}${location.hash}`, push);
  }

  _setUrl(url, push) {
    if (push && url !== `${location.pathname}${location.search}${location.hash}`) history.pushState(null, '', url);
    else history.replaceState(history.state, '', url);
  }

  /** La URL ya cambió: se vuelve a leer. Solo se piden datos de nuevo si cambia la búsqueda o el nivel. */
  _onPopState() {
    this._suggestions.close();
    const q = new URLSearchParams(location.search).get('q')?.trim() ?? '';
    // En la página de una familia, ?q= no busca: los resultados van en otra ruta (results-href).
    const level = Boolean(this.dataset.category) && location.pathname === this._pagePath;
    const query = level ? '' : q;
    this._drawer?.close();
    if (!this._listing || query !== (this._liveQuery ?? this._listing.query ?? '')) {
      this._liveQuery = query;
      this._search.value = query;
      this._load({ live: Boolean(this._listing) });
      return;
    }
    this._readState();
    this._search.value = this._query;
    this._syncFilters();
    this._renderResults();
  }

  /** search/bar: Layout=Compact y placeholder corto en Mobile (descripción de search/bar en Figma). */
  _layoutSearch() {
    if (!this._search) return;
    const compact = this._mobile.matches;
    this._search.setAttribute('layout', compact ? 'compact' : 'horizontal');
    this._search.setAttribute('placeholder', T.searchPlaceholder(compact));
  }

  /** Cambia la búsqueda sin recargar la página: pone la URL de resultados (o la original al vaciar) y recarga el listado en el lugar. */
  _liveSearch(q) {
    // Adónde volver al vaciar: la URL de antes de buscar, con sus filtros. Si ya hay una búsqueda, se conserva.
    const searching = Boolean(this._liveQuery ?? this._listing?.query);
    if (!searching) this._origUrl = `${location.pathname}${location.search}${location.hash}`;
    else this._origUrl ??= location.pathname;
    this._liveQuery = q;
    this._setUrl(q ? this._resultsHref(q) : this._origUrl, true);
    return this._load({ live: true });
  }

  _resultsHref(query) {
    return (this.getAttribute('results-href') || '/productos?q={query}').replace('{query}', encodeURIComponent(query));
  }

  _defaultSort() { return this._query.trim() ? 'relevancia' : 'recomendados'; }

  /** Orden vigente: el elegido si sigue disponible (Más relevantes solo con texto); si no, el de por defecto. */
  _currentSort() {
    const s = SORTS.find((o) => o.value === this._sort);
    return s && (!s.needsQuery || this._query.trim()) ? s.value : this._defaultSort();
  }

  // En resultados el listado ya es lo encontrado (Typesense, con tolerancia a errores): no se vuelve a filtrar por texto.
  _opts() { return { query: this._listing?.query ? '' : this._query, sort: this._currentSort() }; }

  // ---------- Estructura ----------

  _build() {
    const L = this._listing;
    this._groupCache = null; // se vuelve a armar (recarga en vivo)
    this._breadcrumbs.replaceChildren(...L.breadcrumbs.map((c) => (c.href ? el('a', { href: c.href }, c.label) : el('span', {}, c.label))));
    this._fallbackTitle.textContent = L.title;
    // Salto a los resultados (≥ 1024): la columna de filtros va antes de la grilla. Oculto hasta recibir el foco.
    const skip = el('a', { class: 'skip role-body-strong', href: '#' }, T.skip);
    skip.addEventListener('click', (e) => {
      e.preventDefault();
      this._list.focus();
    });
    // Cantidad: en la barra, a la izquierda (el buscador pasó al banner). results/toolbar la anuncia al filtrar.
    this._countText = el('span', { slot: 'count' });

    // Columna lateral (≥ 1024): navegación (Productos, categoría) en un <nav> y, debajo, los filtros técnicos
    // (categoría, familia).
    // Aspecto de 05 Descargas (2026-12-29): grupos sin caja, separados por líneas.
    const aside = el('aside', { class: 'aside', 'aria-label': T.filters }, skip);
    // Sin opciones (una búsqueda sin resultados) no queda un «Familia» vacío.
    if (L.nav?.options.length) aside.append(el('nav', { class: 'nav', 'aria-label': L.nav.title }, el('chint-filter-group', { icon: 'plus', ...titleIcon(this, L.hierarchy.at(-1).key), open: true, 'max-options': L.nav.options.length > MAX_NAV_OPTIONS + 2 ? MAX_NAV_OPTIONS : null }, el('span', { slot: 'title' }, L.nav.title), this._navOptions(L.nav))));
    this._asideFilters = el('div', { class: 'filters' });
    aside.append(this._asideFilters);

    // Barra de resultados: results/toolbar (cantidad; buscador, Ordenar por, vista; chips debajo). En Tablet y Mobile,
    // Filtros · Ordenar por · vista en una fila; Filtros abre el bottom sheet con la navegación y los filtros.
    this._sortField = el('chint-field-dropdown', { slot: 'sort', name: 'orden' }, el('span', { slot: 'label' }, T.sort));
    this._sortField.addEventListener('change', () => {
      this._sort = this._sortField.value;
      this._from = this._to = 1;
      this._writeState();
      this._renderResults();
    });
    const toolbar = el('chint-results-toolbar', { class: 'toolbar', 'show-count': true, 'show-sort': true, 'sort-type': 'text', 'show-view': true, 'show-filters': L.nav || L.filters.length ? true : null, 'active-view': this._view },
      this._countText, this._sortField);
    toolbar.addEventListener('chint:filters', () => this._openDrawer());
    toolbar.addEventListener('chint:clear', () => this._setSelection({}));
    toolbar.addEventListener('chint:view', (e) => {
      this._view = e.detail.view;
      try { localStorage.setItem(VIEW_KEY, this._view); } catch { /* sin almacenamiento */ }
      this._renderResults();
    });
    this._toolbar = toolbar;

    // Drawer de filtros (Mobile y Tablet), como Macroled (Figma filter/drawer y filter/menu-row). Dos pantallas:
    //   Lista: una fila por nivel (Familia, Subfamilia: con el valor actual) y por filtro técnico (con lo elegido).
    //   Detalle: Volver + título; Familia y Subfamilia de elección única (control none, como el Blog); filtros como checkboxes.
    // Nada se aplica al tocar una opción (2026-12-28, pedido del equipo): el panel trabaja sobre un borrador
    // (this._draft) y «Ver N resultados» lo aplica; cerrar con ×, Esc o el velo lo descarta. Familia y Subfamilia
    // son de elección única (sin link): elegir otra queda pendiente (this._pendingNav) y se navega al aplicar.
    this._draft = null;
    this._pendingNav = null;
    this._drawerApply = el('span', { slot: 'apply-label' });
    this._sheetBack = el('chint-button-icon', { type: 'secondary', size: 'sm', icon: 'chevron-left', 'aria-label': T.back, class: 'sheet-back', hidden: true });
    this._sheetBack.addEventListener('click', () => this._showSheetList());
    this._sheetTitle = el('span', {}, T.filters);
    this._sheetList = el('div', { class: 'sheet-list' });
    this._sheetDetail = el('div', { class: 'sheet-detail', hidden: true });
    this._sheetRows = new Map();
    this._sheetPanes = new Map();
    this._hierarchyRows = [];
    this._hierarchyOptions = [];
    for (const h of L.hierarchy) {
      this._addSheetRow(h.key, h.title, h.value);
      this._hierarchyRows.push(this._sheetRows.get(h.key).row);
      const options = h.options.map((o) => {
        const opt = el('chint-filter-option', { control: 'none', name: `sheet-${h.key}`, value: o.href, selected: o.selected || null, 'show-count': true }, o.label, el('span', { slot: 'count' }, fmt.format(o.count)));
        const item = { key: h.key, opt, ...o };
        opt.addEventListener('change', () => {
          if (!opt.checked) return;
          this._pendingNav = o.selected ? null : item;
          this._syncFilters();
        });
        this._hierarchyOptions.push(item);
        return opt;
      });
      this._sheetPanes.set(h.key, el('div', { class: 'sheet-pane', role: 'radiogroup', 'aria-label': h.title }, options));
    }
    this._drawer = el('chint-filter-drawer', { 'show-footer': L.filters.length || L.hierarchy.length ? true : null },
      el('span', { slot: 'title', class: 'sheet-title' }, this._sheetBack, this._sheetTitle),
      el('div', { slot: 'groups', class: 'drawer-groups' }, this._sheetList, this._sheetDetail),
      el('span', { slot: 'clear-label' }, T.clear), this._drawerApply);
    // «Borrar filtros» vacía el borrador (no lo aplica) y deshace una Familia o Subfamilia pendiente.
    this._drawer.addEventListener('chint:clear', () => {
      this._draft = {};
      this._resetHierarchy();
      this._syncFilters();
    });
    this._drawer.addEventListener('chint:apply', () => {
      if (this._pendingNav) {
        location.assign(this._pendingNav.href);
        return;
      }
      const draft = this._draft;
      this._draft = null;
      if (draft) this._setSelection(draft);
    });
    // Al cerrarse (después de aplicar, o con ×, Esc o el velo), lo que no se aplicó se descarta.
    this._drawer.addEventListener('toggle', (e) => {
      if (e.detail.open) return;
      if (!this._draft && !this._pendingNav) return;
      this._draft = null;
      this._resetHierarchy();
      this._syncFilters();
    });

    this._list = el('div', { class: 'results', role: 'region', 'aria-label': T.results, tabindex: '-1' });
    this._pagination = el('chint-pagination', { class: 'pagination' });
    this._pagination.addEventListener('chint:page', (e) => {
      this._from = this._to = e.detail.page;
      this._writeState({ push: true });
      this._renderResults();
      // Al cambiar de página, subir a la barra de resultados.
      this._toolbar.scrollIntoView({ block: 'start' });
      this._list.focus({ preventScroll: true });
    });

    const main = el('div', { class: 'main' }, toolbar, this._list, this._paging = el('div', { class: 'paging' }, this._pagination));
    this._root.replaceChildren(
      el('div', { class: 'body', 'data-filters': L.filters.length ? '' : null }, aside, main),
      this._drawer,
    );
    this._renderFilters();
    this._renderResults();
  }

  // ---------- Panel de filtros de Tablet y Mobile (Lista y Detalle) ----------

  _addSheetRow(key, label, value) {
    const valueEl = el('span', { slot: 'value' }, value ?? '');
    const row = el('chint-filter-menu-row', { 'show-value': value ? true : null, 'data-key': key, ...titleIcon(this, key) }, label, valueEl);
    row.addEventListener('click', () => this._showSheetDetail(key, label));
    this._sheetRows.set(key, { row, valueEl });
  }

  /** Abre el panel con un borrador igual a lo aplicado. */
  _openDrawer() {
    this._draft = structuredClone(this._selection);
    this._resetHierarchy();
    this._syncFilters();
    this._showSheetList();
    this._drawer.show();
  }

  /** Familia y Subfamilia vuelven al nivel de la página (sin navegación pendiente). */
  _resetHierarchy() {
    this._pendingNav = null;
    for (const { opt, selected } of this._hierarchyOptions ?? []) if (opt.checked !== selected) opt.checked = selected;
  }

  _showSheetList() {
    if (!this._sheetList) return;
    const from = this._sheetKey;
    this._sheetKey = null;
    this._sheetDetail.hidden = true;
    this._sheetList.hidden = false;
    this._sheetBack.hidden = true;
    this._sheetTitle.textContent = T.filters;
    // Volver deja el foco en la fila que se había abierto.
    if (from) this._sheetRows.get(from)?.row.focus();
  }

  _showSheetDetail(key, label) {
    this._sheetKey = key;
    // Las opciones de un filtro en el panel se arman la primera vez que se abre su Detalle (antes se creaban todas
    // al cargar, aunque el panel no se abriera nunca en Desktop).
    let pane = this._sheetPanes.get(key);
    const fresh = !(pane instanceof Element) && !pane.pane;
    if (!(pane instanceof Element)) pane = pane.buildPane();
    this._sheetDetail.replaceChildren(pane);
    if (fresh) this._syncFilters();
    this._sheetList.hidden = true;
    this._sheetDetail.hidden = false;
    this._sheetBack.hidden = false;
    this._sheetTitle.textContent = label;
    this._sheetDetail.firstElementChild?.firstElementChild?.scrollIntoView({ block: 'nearest' });
    this._sheetBack.focus();
  }

  _navOptions(nav) {
    // Navegación: filter/option Control=None con href (lista de links). Ninguna aparece marcada: es el nivel siguiente.
    return nav.options.map((o) => el('chint-filter-option', { slot: 'options', control: 'none', href: o.href, 'show-count': true }, o.label, el('span', { slot: 'count' }, fmt.format(o.count))));
  }

  // ---------- Filtros ----------

  /**
   * Arma los grupos de filtros que corresponden a la selección: en una familia «Categoría», recién después de elegir el
   * tipo y solo los que aplican a ese tipo. Un grupo que no cambia conserva su elemento (y el foco, y si está abierto);
   * solo se agregan, se quitan o se reordenan los que cambian.
   */
  _renderFilters() {
    // Mismos argumentos que _syncFilters y _renderResults: applyFilters devuelve el resultado ya calculado.
    // La columna sigue lo aplicado; el panel de Tablet y Mobile, el borrador (en una familia «Categoría», elegir otro
    // tipo en el panel cambia sus grupos sin tocar la columna).
    const { groups } = applyFilters(this._listing, this._selection, this._opts());
    const sheetGroups = this._draft ? applyFilters(this._listing, this._draft, this._opts()).groups : groups;
    this._signature = `${groupsSignature(groups)}##${groupsSignature(sheetGroups)}`;
    this._groupCache ??= new Map();
    // Abiertos al cargar (2026-12-29): solo Familia o Subfamilia; los filtros, cerrados salvo los que tengan algo
    // elegido. En una subfamilia no hay navegación: queda abierto el primer filtro.
    const openFilters = this._listing.nav ? 0 : 1;
    const entryOf = (g) => {
      const id = `${g.key}:${g.options.map((o) => o.value).join('|')}`;
      let entry = this._groupCache.get(id);
      if (!entry) {
        const options = [];
        const make = (where, slot) => g.options.map((o) => {
          // «Tipo de producto» es de elección única (como el filtro del blog): control none, sin checkbox.
          const opt = el('chint-filter-option', { slot, name: `${where}-${g.key}`, value: o.value, 'show-count': true, control: g.key === TYPE_FILTER ? 'none' : null }, o.label ?? o.value, el('span', { slot: 'count' }, ''));
          opt.addEventListener('change', () => this._toggle(g.key, o.value, opt.checked, where));
          options.push({ key: g.key, value: o.value, el: opt, where });
          return opt;
        });
        // show-search: buscador dentro del filtro cuando tiene muchas opciones (2026-12-23).
        const aside = el('chint-filter-group', { icon: 'plus', ...titleIcon(this, g.key), open: groups.indexOf(g) < openFilters || Boolean(this._selection[g.key]?.length), 'max-options': MAX_FILTER_OPTIONS, 'show-search': g.key !== TYPE_FILTER }, el('span', { slot: 'title' }, g.label), make('aside', 'options'));
        // Panel de Tablet y Mobile: una fila por filtro en la Lista y sus opciones (checkbox) en el Detalle, que se
        // arma al abrirlo (buildPane, desde _showSheetDetail).
        const valueEl = el('span', { slot: 'value' }, '');
        const row = el('chint-filter-menu-row', { 'data-key': g.key, ...titleIcon(this, g.key) }, g.label, valueEl);
        row.addEventListener('click', () => this._showSheetDetail(g.key, g.label));
        entry = { aside, pane: null, row, valueEl, options };
        entry.buildPane = () => (entry.pane ??= this._searchablePane(g.label, make('drawer', null)));
        this._groupCache.set(id, entry);
      }
      return entry;
    };
    const asideShown = groups.map((g) => ({ g, entry: entryOf(g) }));
    const shown = sheetGroups.map((g) => ({ g, entry: entryOf(g) }));
    // Solo se tocan los nodos que cambian de lugar, para no sacarle el foco al filtro que se acaba de usar.
    const place = (parent, nodes) => {
      nodes.forEach((n, i) => { if (parent.children[i] !== n) parent.insertBefore(n, parent.children[i] ?? null); });
      while (parent.children.length > nodes.length) parent.lastElementChild.remove();
    };
    place(this._asideFilters, asideShown.map(({ entry }) => entry.aside));
    place(this._sheetList, [...this._hierarchyRows, ...shown.map(({ entry }) => entry.row)]);
    this._shownEntries = [...new Set([...asideShown, ...shown].map(({ entry }) => entry))];
    // Lo que ya no se muestra sale de los mapas del panel; lo mostrado entra (la fila y el detalle por clave).
    for (const key of [...this._sheetRows.keys()]) if (!this._hierarchyRows.some((r) => r.dataset.key === key)) this._sheetRows.delete(key);
    for (const key of [...this._sheetPanes.keys()]) if (!this._hierarchyRows.some((r) => r.dataset.key === key)) this._sheetPanes.delete(key);
    for (const { g, entry } of shown) {
      this._sheetRows.set(g.key, { row: entry.row, valueEl: entry.valueEl });
      this._sheetPanes.set(g.key, entry);
    }
    this._syncFilters();
  }

  /**
   * Detalle de un filtro en el panel de Tablet y Mobile: sus opciones y, con muchas, el mismo buscador que
   * filter-group show-search (2026-12-23). Las opciones que no coinciden quedan con
   * data-chint-search-hidden (src/base/option-search.js).
   */
  _searchablePane(label, options) {
    const group = el('div', { class: 'sheet-pane', role: 'group', 'aria-label': label }, options);
    if (options.length < SEARCH_MIN_OPTIONS) return group;
    const text = `Buscar en ${label}`;
    const search = el('chint-search-bar', { size: 'sm', layout: 'compact', placeholder: text, 'aria-label': text });
    const empty = el('p', { class: 'sheet-empty role-body-sm', role: 'status' });
    search.addEventListener('input', () => {
      const q = search.value.trim();
      const matches = filterOptions(options, q);
      empty.textContent = q && !matches ? `No hay opciones con «${q}».` : '';
    });
    search.addEventListener('chint:search-submit', (e) => { e.preventDefault(); e.stopPropagation(); });
    return el('div', { class: 'sheet-search' }, search, empty, group);
  }

  /** @param {'aside' | 'drawer'} [where] drawer: cambia el borrador del panel, no lo aplicado. */
  _toggle(key, value, on, where = 'aside') {
    const drawer = where === 'drawer' && this._draft;
    const base = drawer ? this._draft : this._selection;
    const next = { ...base };
    if (key === TYPE_FILTER) {
      // Elección única: elegir un tipo reemplaza al anterior; el elegido no se puede destildar.
      if (!on) return;
      next[key] = [value];
    } else {
      const current = new Set(base[key] ?? []);
      if (on) current.add(value);
      else current.delete(value);
      if (current.size) next[key] = [...current];
      else delete next[key];
    }
    if (!drawer) {
      this._setSelection(next);
      return;
    }
    this._draft = cleanSelection(this._listing, next);
    this._syncFilters();
  }

  _setSelection(selection) {
    this._selection = cleanSelection(this._listing, selection);
    this._from = this._to = 1;
    this._writeState({ push: true });
    this._syncFilters();
    this._renderResults();
  }

  /** Conteos, deshabilitadas (sin resultados), tildadas, chips y opciones de orden. */
  _syncFilters() {
    const { groups, applied, products } = applyFilters(this._listing, this._selection, this._opts());
    // Panel de Tablet y Mobile: conteos y tildes del borrador mientras está abierto.
    const sheetSel = this._draft ?? this._selection;
    const sheet = this._draft ? applyFilters(this._listing, this._draft, this._opts()) : null;
    const sheetGroups = sheet?.groups ?? groups;
    // Cambió el tipo (o la subfamilia que se ofrece): otros grupos de filtros.
    if (`${groupsSignature(groups)}##${groupsSignature(sheetGroups)}` !== this._signature) {
      this._renderFilters();
      return;
    }
    const mapOf = (list) => new Map(list.map((g) => [g.key, new Map(g.options.map((o) => [o.value, o]))]));
    const byKey = mapOf(groups);
    const sheetByKey = sheet ? mapOf(sheetGroups) : byKey;
    // Las opciones del panel entran en entry.options cuando se arma su Detalle: se leen cada vez.
    for (const { key, value, el: opt, where } of (this._shownEntries ?? []).flatMap((e) => e.options)) {
      const o = (where === 'drawer' ? sheetByKey : byKey).get(key)?.get(value);
      if (!o) continue;
      opt.querySelector('[slot="count"]').textContent = fmt.format(o.count);
      if (opt.checked !== o.selected) opt.checked = o.selected;
      // Sin resultados: oculta (2026-12-18, pedido del equipo; antes deshabilitada según la regla de filtros de Figma),
      // para no dejar listas largas de opciones en 0. La elegida siempre se ve.
      opt.toggleAttribute('hidden', o.count === 0 && !o.selected);
    }

    // Chips de lo aplicado, con × (el único lugar donde se usan chips); «Borrar filtros» lo pone results/toolbar.
    // Si el foco estaba en un chip (se acaba de quitar con el teclado), se recuerda su lugar para no perderlo (SD-06).
    const oldChips = [...this._toolbar.querySelectorAll('[slot="applied"]')];
    const focusedChip = oldChips.findIndex((c) => c.matches(':focus-within'));
    for (const c of oldChips) c.remove();
    // El chip dice qué filtro aplica («Corriente: 10A», audit 2026-12-23): el valor solo puede ser ambiguo.
    const labelOf = (key) => this._listing.filters.find((f) => f.key === key)?.label ?? key;
    const chips = applied.map(({ key, value }) => {
      const chip = el('chint-chip-filter', { slot: 'applied', selected: true, 'show-close': true, 'aria-label': T.removeChip(labelOf(key), value) }, T.chip(labelOf(key), value));
      chip.addEventListener('change', () => this._toggle(key, value, false));
      return chip;
    });
    this._toolbar.append(...chips);
    this._toolbar.toggleAttribute('show-applied', applied.length > 0);
    // El foco pasa al chip que quedó en ese lugar (o al anterior); sin chips, a la grilla de resultados.
    if (focusedChip >= 0) {
      const target = chips[Math.min(focusedChip, chips.length - 1)] ?? this._list;
      queueMicrotask(() => target.focus({ preventScroll: chips.length === 0 }));
    }
    // Filas del panel: lo elegido en cada filtro (del borrador).
    for (const f of this._listing.filters) {
      const r = this._sheetRows?.get(f.key);
      if (!r) continue;
      const values = sheetSel[f.key] ?? [];
      r.valueEl.textContent = values.join(', ');
      r.row.toggleAttribute('show-value', values.length > 0);
      // Con otra Familia o Subfamilia pendiente, los filtros del nivel actual no aplican: se ocultan.
      r.row.hidden = Boolean(this._pendingNav);
    }
    // Familia y Subfamilia: el valor pendiente en su fila; los niveles de abajo se ocultan (son del nivel actual).
    const pending = this._pendingNav;
    const pendingAt = pending ? this._listing.hierarchy.findIndex((h) => h.key === pending.key) : -1;
    this._listing.hierarchy.forEach((h, i) => {
      const r = this._sheetRows?.get(h.key);
      if (!r) return;
      const value = i === pendingAt ? pending.label : h.value;
      r.valueEl.textContent = value ?? '';
      r.row.toggleAttribute('show-value', Boolean(value));
      r.row.hidden = pendingAt >= 0 && i > pendingAt;
    });
    // Botón Filtros (Tablet y Mobile): con filtros aplicados, ícono + contador (Figma).
    if (applied.length) this._toolbar.setAttribute('filters-count', applied.length);
    else this._toolbar.removeAttribute('filters-count');
    // «Ver N resultados»: lo que mostraría el borrador (o el nivel elegido, si hay navegación pendiente).
    const total = pending ? pending.count : (sheet?.products ?? products).length;
    this._drawerApply.textContent = T.apply(total);
    this._syncSort();
  }

  /** Opciones de «Ordenar por»: «Más relevantes» solo con texto buscado. */
  _syncSort() {
    const current = this._currentSort();
    const options = SORTS.filter((s) => !s.needsQuery || this._query.trim());
    const key = options.map((o) => o.value).join('|');
    if (this._sortKey !== key) {
      this._sortKey = key;
      for (const o of this._sortField.querySelectorAll('[slot="options"]')) o.remove();
      this._sortField.append(...options.map((o) => el('chint-dropdown-option', { slot: 'options', value: o.value }, o.label)));
    }
    for (const o of this._sortField.querySelectorAll('[slot="options"]')) o.toggleAttribute('selected', o.getAttribute('value') === current);
  }

  // ---------- Resultados ----------

  _renderResults() {
    if (!this._listing) return;
    const { products } = applyFilters(this._listing, this._selection, this._opts());
    const total = products.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    this._to = Math.min(this._to, pages);
    this._from = Math.min(this._from, this._to);
    const shown = products.slice((this._from - 1) * PAGE_SIZE, this._to * PAGE_SIZE);

    this._countText.textContent = T.count(shown.length, total);
    // Solo paginación, también en celular (2026-12-23: sin «Cargar más»).
    this._pagination.hidden = pages <= 1;
    this._paging.hidden = this._pagination.hidden;
    this._pagination.setAttribute('total', pages);
    this._pagination.setAttribute('current', this._to);
    this._toolbar.setAttribute('active-view', this._view);

    // En Mobile no hay selector de vista (oculto en Figma): siempre grilla de 2 columnas.
    const list = this._view === 'list' && !this._mobile.matches;
    this._list.dataset.view = list ? 'list' : 'grid';
    if (!shown.length) {
      this._list.replaceChildren(this._emptyState());
      return;
    }
    // Las primeras cards (la primera fila, a la vista al cargar) bajan su foto sin esperar: loading lazy solo después.
    this._list.replaceChildren(...shown.map((p, i) => (list ? this._row(p) : this._card(p, i < EAGER_CARDS))));
  }

  /** Sin resultados: qué pasó y por dónde seguir (sugerencia, familias y contacto; con filtros, borrarlos). */
  _emptyState() {
    const q = this._query.trim();
    const box = el('div', { class: 'empty' });
    if (!q || Object.keys(this._selection).length) {
      const clear = el('chint-button', { type: 'secondary' }, T.clear);
      clear.addEventListener('click', () => { this._setSelection({}); this._list.focus({ preventScroll: true }); });
      box.append(el('p', { class: 'empty-title role-body-xl-strong' }, T.empty), clear);
      return box;
    }
    const suggestion = this._listing.suggestions?.[0];
    const families = el('ul', { class: 'empty-families', role: 'list', 'aria-label': T.families });
    box.append(...[
      el('p', { class: 'empty-title role-body-xl-strong' }, T.emptyQuery(q)),
      suggestion ? el('p', { class: 'role-body-lg' }, T.didYouMean, ' ', el('a', { href: this._resultsHref(suggestion) }, `${suggestion}`), '?') : null,
      el('p', { class: 'role-body' }, T.emptyIdeas),
      families,
      el('chint-button', { type: 'secondary', href: this.getAttribute('contact-href') || '/contacto', 'show-right-icon': true }, T.advisor),
    ].filter(Boolean));
    getMenuFamilies().then((list) => families.replaceChildren(...list.map((f) => el('li', {}, el('a', { href: f.href, class: 'role-body' }, f.name)))))
      .catch((e) => { console.error(e); families.remove(); });
    return box;
  }

  _card(p, eager = false) {
    // reserve-pills: en la grilla, los nombres de una misma fila quedan a la misma altura aunque una card no tenga pills.
    return el('chint-card-product', { href: this._href(p.slug), 'data-slug': p.slug, layout: this._mobile.matches ? 'mobile-2-columns' : 'desktop', 'show-copy-code': true, 'show-downloads': true, 'reserve-pills': true, 'data-sku': p.sku },
      p.image ? img({ slot: 'image', src: p.image, alt: '', loading: eager ? 'eager' : 'lazy', decoding: 'async' }) : null,
      p.pills.slice(0, 3).map((t) => el('chint-tag-feature', { slot: 'pills' }, t)),
      p.isNew ? el('chint-tag-feature', { slot: 'badge', tone: 'accent' }, 'Nuevo') : null,
      p.sku,
      p.description ? el('span', { slot: 'description' }, p.description) : null);
  }

  // Vista lista PROVISORIA (decisión 2026-12-01): Figma no tiene la vista Lista; se usa product/related-row.
  _row(p) {
    return el('chint-product-related-row', { href: this._href(p.slug), 'show-button': true },
      p.image ? img({ slot: 'image', src: p.image, alt: '', loading: 'lazy', decoding: 'async' }) : null,
      p.sku,
      p.description ? el('span', { slot: 'detail' }, p.description) : null,
      // «Nuevo» ocupa uno de los 2 chips de la fila.
      p.isNew ? el('chint-tag-feature', { slot: 'pills', tone: 'accent' }, 'Nuevo') : null,
      p.pills.slice(0, p.isNew ? 1 : 2).map((t) => el('chint-tag-feature', { slot: 'pills' }, t)));
  }

  async _openDownloads(slug) {
    if (!slug) return;
    // Ticket (SD-23): con dos clics rápidos solo abre la última card pedida. Un error no deja una promesa sin manejar.
    // TODO (diseño): aviso de error en el modal de descargas; hoy, si falla, el modal no se abre.
    const ticket = (this._downloadsTicket = Symbol());
    let data;
    try {
      data = await getProductDownloads(slug);
    } catch (e) {
      console.error(e);
      return;
    }
    if (ticket !== this._downloadsTicket || !data) return;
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

ChintProductsPage.define('chint-products-page');
