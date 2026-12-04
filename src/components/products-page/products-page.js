// <chint-products-page> · Figma: página 04 Productos (8:2), secciones Desktop · 1440 (1321:44155), Mobile · 390
// (1362:11743), Tablet · 768 (1420:12659), Desktop · 1920 (1360:7784) y Wide · 2560 (1360:10328). Ver README.md.
// Arma el listado de un nivel con los datos de src/data/listado.js:
//   Productos (todas) → Categoría (data-category) → Familia (data-category + data-family).
// En Productos y en una categoría, la columna muestra el nivel siguiente (navegación); en una categoría (lista fija,
// src/data/filtros-categorias.json) y en una familia, también los filtros técnicos.
// navbar y footer no son parte de este componente: van en la página. La banda de videos y notas llega por slot.
import { ChintElement } from '../../base/chint-element.js';
import { pageCss, skeleton, sk, setLoading } from '../../base/page.js';
import { getListing, applyFilters, SORTS } from '../../data/listado.js';
import { getProductDownloads } from '../../data/productos.js';
import '../breadcrumbs/breadcrumbs.js';
import '../button/button.js';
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
import '../download-row/download-row.js';
import css from './products-page.css?inline';

/** Productos por página (nota de Figma: 24, cierra en grillas de 3 y 4). */
const PAGE_SIZE = 24;
/** Filtros técnicos abiertos al cargar (regla de filtros de Figma: los 3 primeros). */
const OPEN_FILTERS = 3;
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
  removeChip: (v) => `Quitar filtro: ${v}`,
  count: (shown, total) => (shown === total ? `${fmt.format(total)} productos` : `${fmt.format(shown)} de ${fmt.format(total)} productos`),
  loadMore: 'Cargar más productos',
  results: 'Productos',
  empty: 'No hay productos con estos filtros.',
  emptyQuery: (q) => `No encontramos productos para “${q}”. Probá con otro código o modelo.`,
  // Buscador del nivel (Figma 04 Productos): Desktop y Tablet con «por código o descripción»; Mobile, corto.
  searchPlaceholder: (L, compact) => (L.level === 'all'
    ? (compact ? 'Buscar productos' : 'Buscar productos por código o descripción')
    : (compact ? `Buscar en ${L.title}` : `Buscar en ${L.title} por código o descripción`)),
  searchLabel: (L) => (L.level === 'all' ? 'Buscar productos' : `Buscar en ${L.title}`),
  sort: 'Ordenar por',
  loading: 'Cargando productos…',
  error: 'No se pudieron cargar los productos.',
  notFound: 'No encontramos esta categoría.',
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
const img = (attrs) => {
  const i = el('img', attrs);
  i.addEventListener('error', () => i.remove(), { once: true });
  return i;
};

// Clave del filtro en la URL: «U_Polos» → «polos», «subfamily» → «tipo» (estado del listado al volver de una ficha).
const paramOf = (key) => (key === 'subfamily' ? 'tipo' : key.replace(/^U_/, '').toLowerCase());

export class ChintProductsPage extends ChintElement {
  static styles = `${pageCss}\n${css}`;
  static observedAttributes = ['data-category', 'data-family', 'href-template'];

  render() {
    this._mobile = matchMedia('(max-width: 767px)');
    // Columna lateral desde 1024; por debajo, «Ver subfamilias» y «Filtros» abren el drawer (nota de Figma).
    this._compact = matchMedia('(max-width: 1023px)');
    this._mobile.addEventListener('change', () => { this._layoutSearch(); this._renderResults(); });

    this._status = el('p', { class: 'status role-body', role: 'status' });
    this._root = el('div', { class: 'page' });
    // Banda «Videos y notas» (contenido del CMS de Webflow): solo se muestra si llegan artículos.
    this._articlesSlot = el('slot', { name: 'articles' });
    this._articles = el('section', { class: 'articles', hidden: true },
      el('div', { class: 'articles-inner' }, el('slot', { name: 'articles-title' }), el('div', { class: 'articles-grid' }, this._articlesSlot)));
    this._articlesSlot.addEventListener('slotchange', () => {
      this._articles.hidden = !this._articlesSlot.assignedElements().length;
    });
    // Modal de descargas: lo abre «Descargas» de cada card (chint:downloads).
    this._modal = el('chint-modal-product-downloads', { 'show-image': true });
    // Esqueleto con el layout del listado: migas, título, columna de filtros, barra de resultados y grilla.
    this._skeleton = skeleton('div', 'page',
      el('div', { class: 'crumbs' }, sk.crumbs(2)),
      el('div', { class: 'header' }, el('div', { class: 'title-row' }, sk.title())),
      el('div', { class: 'body' },
        el('div', { class: 'aside' }, sk.filters(3)),
        el('div', { class: 'main' }, el('div', { class: 'toolbar' }, sk.toolbar()), sk.cards(6, { bleed: true }))));
    this.shadowRoot.append(this._status, this._skeleton, this._root, this._articles, this._modal);
    this._root.addEventListener('chint:downloads', (e) => this._openDownloads(e.target.closest('[data-slug]')?.dataset.slug));
  }

  update(name) {
    if (name && !['data-category', 'data-family', 'href-template'].includes(name)) return;
    this._load();
  }

  /** URL de la ficha. TODO (equipo): estructura de URL de la ficha (docs/urls.md). */
  _href(slug) {
    return (this.getAttribute('href-template') || '/productos/{slug}').replace('{slug}', encodeURIComponent(slug));
  }

  async _load() {
    const ticket = (this._ticket = Symbol());
    this.setAttribute('aria-busy', 'true');
    this._status.textContent = T.loading;
    this._status.hidden = false;
    this._root.replaceChildren();
    setLoading(this._skeleton, this._status, true);
    let listing;
    try {
      listing = await getListing({ category: this.dataset.category || null, family: this.dataset.family || null });
    } catch (e) {
      if (ticket !== this._ticket) return;
      console.error(e);
      this._status.textContent = T.error;
      this.removeAttribute('aria-busy');
    setLoading(this._skeleton, this._status, false);
      return;
    }
    if (ticket !== this._ticket) return;
    this.removeAttribute('aria-busy');
    setLoading(this._skeleton, this._status, false);
    if (!listing) {
      this._status.textContent = T.notFound;
      return;
    }
    this._status.textContent = '';
    this._status.hidden = true;
    this._listing = listing;
    this._readState();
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

  _writeState() {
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
    history.replaceState(history.state, '', `${location.pathname}${s ? `?${s}` : ''}${location.hash}`);
  }

  /** search/bar: Layout=Compact y placeholder corto en Mobile (descripción de search/bar en Figma). */
  _layoutSearch() {
    if (!this._search || !this._listing) return;
    const compact = this._mobile.matches;
    this._search.setAttribute('layout', compact ? 'compact' : 'horizontal');
    this._search.setAttribute('placeholder', T.searchPlaceholder(this._listing, compact));
  }

  _defaultSort() { return this._query.trim() ? 'relevancia' : 'recomendados'; }

  /** Orden vigente: el elegido si sigue disponible (Más relevantes solo con texto); si no, el de por defecto. */
  _currentSort() {
    const s = SORTS.find((o) => o.value === this._sort);
    return s && (!s.needsQuery || this._query.trim()) ? s.value : this._defaultSort();
  }

  _opts() { return { query: this._query, sort: this._currentSort() }; }

  // ---------- Estructura ----------

  _build() {
    const L = this._listing;
    const crumbs = el('chint-breadcrumbs', {}, L.breadcrumbs.map((c) => (c.href ? el('a', { href: c.href }, c.label) : el('span', {}, c.label))));

    // Encabezado: el <h1> del CMS (slot title); sin él (demo), el nombre del nivel.
    const titleRow = el('div', { class: 'title-row' }, el('div', { class: 'title' }, el('slot', { name: 'title' }, el('span', { class: 'fallback-title' }, L.title))));
    // Buscador del nivel: search/bar Size=sm dentro de results/toolbar (Compact en Mobile). Filtra la grilla en el lugar.
    this._search = el('chint-search-bar', { slot: 'search', size: 'sm', name: 'q', value: this._query || null, 'aria-label': T.searchLabel(L) });
    let timer;
    const search = () => {
      clearTimeout(timer);
      if (this._search.value === this._query) return;
      this._query = this._search.value;
      this._from = this._to = 1;
      this._writeState();
      this._syncFilters();
      this._renderResults();
    };
    this._search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(search, 250); });
    this._search.addEventListener('chint:search-submit', search);
    const header = el('div', { class: 'header' }, titleRow);
    this._layoutSearch();

    // Columna lateral (≥ 1024): navegación (Productos, categoría) y, debajo, los filtros técnicos (categoría, familia).
    const aside = el('aside', { class: 'aside', 'aria-label': L.nav ? L.nav.title : T.filters });
    if (L.nav) aside.append(el('chint-filter-group', { open: true }, el('span', { slot: 'title' }, L.nav.title), this._navOptions(L.nav)));
    this._asideFilters = el('div', { class: 'filters' });
    aside.append(this._asideFilters);

    // Barra de resultados: results/toolbar (cantidad; buscador, Ordenar por, vista; chips debajo). En Tablet y Mobile,
    // Filtros · Ordenar por · vista en una fila; Filtros abre el bottom sheet con la navegación y los filtros.
    this._countText = el('span', { slot: 'count' });
    this._sortField = el('chint-field-dropdown', { slot: 'sort', name: 'orden', 'label-inside': true }, el('span', { slot: 'label' }, T.sort));
    this._sortField.addEventListener('change', () => {
      this._sort = this._sortField.value;
      this._from = this._to = 1;
      this._writeState();
      this._renderResults();
    });
    const toolbar = el('chint-results-toolbar', { class: 'toolbar', 'show-search': true, 'show-count': true, 'show-sort': true, 'show-view': true, 'show-filters': L.nav || L.filters.length ? true : null, 'active-view': this._view },
      this._search, this._countText, this._sortField);
    toolbar.addEventListener('chint:filters', () => { this._showSheetList(); this._drawer.show(); });
    toolbar.addEventListener('chint:clear', () => this._setSelection({}));
    toolbar.addEventListener('chint:view', (e) => {
      this._view = e.detail.view;
      try { localStorage.setItem(VIEW_KEY, this._view); } catch { /* sin almacenamiento */ }
      this._renderResults();
    });
    this._toolbar = toolbar;

    // Drawer de filtros (Mobile y Tablet), como Macroled (Figma filter/drawer y filter/menu-row). Dos pantallas:
    //   Lista: una fila por nivel (Familia, Subfamilia: con el valor actual) y por filtro técnico (con lo elegido).
    //   Detalle: Volver + título; Familia y Subfamilia como radios que llevan a ese nivel; filtros como checkboxes.
    // El pie («Borrar filtros» · «Ver N resultados») aplica a los filtros: solo si el nivel tiene filtros.
    this._drawerApply = el('span', { slot: 'apply-label' });
    this._sheetBack = el('chint-button-icon', { type: 'secondary', size: 'sm', icon: 'chevron-left', 'aria-label': T.back, class: 'sheet-back', hidden: true });
    this._sheetBack.addEventListener('click', () => this._showSheetList());
    this._sheetTitle = el('span', {}, T.filters);
    this._sheetList = el('div', { class: 'sheet-list' });
    this._sheetDetail = el('div', { class: 'sheet-detail', hidden: true });
    this._sheetRows = new Map();
    this._sheetPanes = new Map();
    for (const h of L.hierarchy) {
      this._addSheetRow(h.key, h.title, h.value);
      this._sheetPanes.set(h.key, el('div', { class: 'sheet-pane', role: 'list', 'aria-label': h.title },
        h.options.map((o) => el('chint-filter-option', { control: 'radio', role: 'listitem', href: o.href, selected: o.selected || null, 'show-count': true }, o.label, el('span', { slot: 'count' }, fmt.format(o.count))))));
    }
    this._drawer = el('chint-filter-drawer', { 'show-footer': L.filters.length ? true : null },
      el('span', { slot: 'title', class: 'sheet-title' }, this._sheetBack, this._sheetTitle),
      el('div', { slot: 'groups', class: 'drawer-groups' }, this._sheetList, this._sheetDetail),
      el('span', { slot: 'clear-label' }, T.clear), this._drawerApply);
    this._drawer.addEventListener('chint:clear', () => this._setSelection({}));

    this._list = el('div', { class: 'results', role: 'region', 'aria-label': T.results, tabindex: '-1' });
    this._more = el('chint-button', { type: 'secondary', class: 'more', 'show-right-icon': true }, T.loadMore);
    this._more.addEventListener('click', () => { this._to += 1; this._writeState(); this._renderResults(); });
    this._pagination = el('chint-pagination', { class: 'pagination' });
    this._pagination.addEventListener('chint:page', (e) => {
      this._from = this._to = e.detail.page;
      this._writeState();
      this._renderResults();
      // Al cambiar de página, subir al inicio de la grilla (nota de Figma).
      this._list.scrollIntoView({ block: 'start' });
      this._list.focus({ preventScroll: true });
    });

    const main = el('div', { class: 'main' }, toolbar, this._list, this._paging = el('div', { class: 'paging' }, this._more, this._pagination));
    this._root.append(
      el('div', { class: 'crumbs' }, crumbs),
      header,
      el('div', { class: 'body', 'data-filters': L.filters.length ? '' : null }, aside, main),
      this._drawer,
    );
    this._renderFilters();
    this._renderResults();
  }

  // ---------- Panel de filtros de Tablet y Mobile (Lista y Detalle) ----------

  _addSheetRow(key, label, value) {
    const valueEl = el('span', { slot: 'value' }, value ?? '');
    const row = el('chint-filter-menu-row', { 'show-value': value ? true : null, 'data-key': key }, label, valueEl);
    row.addEventListener('click', () => this._showSheetDetail(key, label));
    this._sheetList.append(row);
    this._sheetRows.set(key, { row, valueEl });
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
    this._sheetDetail.replaceChildren(this._sheetPanes.get(key));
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

  /** Arma los grupos de filtros una vez por listado, en la columna y en el drawer; después solo se actualizan. */
  _renderFilters() {
    const { groups } = applyFilters(this._listing, this._selection);
    this._options = [];
    const build = (target, inDrawer) => {
      target.replaceChildren(...groups.map((g, i) => {
        // TODO (diseño): con más de 8 opciones, Figma pide 8 visibles + «Ver más (n)»; no hay componente para «Ver más».
        // Hoy se muestran todas.
        const group = el('chint-filter-group', { type: 'box', open: i < OPEN_FILTERS },
          el('span', { slot: 'title' }, g.label),
          g.options.map((o) => {
            const opt = el('chint-filter-option', { slot: 'options', name: `${inDrawer ? 'drawer' : 'aside'}-${g.key}`, value: o.value, 'show-count': true }, o.value, el('span', { slot: 'count' }, ''));
            opt.addEventListener('change', () => this._toggle(g.key, o.value, opt.checked));
            this._options.push({ key: g.key, value: o.value, el: opt });
            return opt;
          }));
        return group;
      }));
    };
    build(this._asideFilters, false);
    // Panel de Tablet y Mobile: una fila por filtro en la Lista y sus opciones (checkbox) en el Detalle.
    for (const g of groups) {
      if (!this._sheetRows.has(g.key)) this._addSheetRow(g.key, g.label, null);
      this._sheetPanes.set(g.key, el('div', { class: 'sheet-pane', role: 'group', 'aria-label': g.label }, g.options.map((o) => {
        const opt = el('chint-filter-option', { name: `drawer-${g.key}`, value: o.value, 'show-count': true }, o.value, el('span', { slot: 'count' }, ''));
        opt.addEventListener('change', () => this._toggle(g.key, o.value, opt.checked));
        this._options.push({ key: g.key, value: o.value, el: opt });
        return opt;
      })));
    }
    this._syncFilters();
  }

  _toggle(key, value, on) {
    const current = new Set(this._selection[key] ?? []);
    if (on) current.add(value);
    else current.delete(value);
    const next = { ...this._selection };
    if (current.size) next[key] = [...current];
    else delete next[key];
    this._setSelection(next);
  }

  _setSelection(selection) {
    this._selection = selection;
    this._from = this._to = 1;
    this._writeState();
    this._syncFilters();
    this._renderResults();
  }

  /** Conteos, deshabilitadas (sin resultados), tildadas, chips y opciones de orden. */
  _syncFilters() {
    const { groups, applied, products } = applyFilters(this._listing, this._selection, this._opts());
    const byKey = new Map(groups.map((g) => [g.key, new Map(g.options.map((o) => [o.value, o]))]));
    for (const { key, value, el: opt } of this._options ?? []) {
      const o = byKey.get(key)?.get(value);
      if (!o) continue;
      opt.querySelector('[slot="count"]').textContent = fmt.format(o.count);
      if (opt.checked !== o.selected) opt.checked = o.selected;
      // Sin resultados: deshabilitada, no oculta (regla de filtros de Figma). La elegida nunca se deshabilita.
      opt.toggleAttribute('disabled', o.count === 0 && !o.selected);
    }

    // Chips de lo aplicado, con × (el único lugar donde se usan chips); «Borrar filtros» lo pone results/toolbar.
    for (const c of this._toolbar.querySelectorAll('[slot="applied"]')) c.remove();
    this._toolbar.append(...applied.map(({ key, value }) => {
      const chip = el('chint-chip-filter', { slot: 'applied', selected: true, 'show-close': true, 'aria-label': T.removeChip(value) }, value);
      chip.addEventListener('change', () => this._toggle(key, value, false));
      return chip;
    }));
    this._toolbar.toggleAttribute('show-applied', applied.length > 0);
    // Filas del panel: lo elegido en cada filtro.
    for (const f of this._listing.filters) {
      const r = this._sheetRows?.get(f.key);
      if (!r) continue;
      const values = this._selection[f.key] ?? [];
      r.valueEl.textContent = values.join(', ');
      r.row.toggleAttribute('show-value', values.length > 0);
    }
    // Botón Filtros (Tablet y Mobile): con filtros aplicados, ícono + contador (Figma).
    if (applied.length) this._toolbar.setAttribute('filters-count', applied.length);
    else this._toolbar.removeAttribute('filters-count');
    this._drawerApply.textContent = T.apply(products.length);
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
    const upTo = Math.min(this._to * PAGE_SIZE, total);

    this._countText.textContent = T.count(upTo, total);
    // Sin «Mostrando N de T» abajo (pedido del equipo, 2026-12-01): la cantidad ya está en la barra.
    this._more.hidden = this._to >= pages;
    // En celular, solo «Cargar más» (nota de Figma).
    this._pagination.hidden = pages <= 1 || this._mobile.matches;
    this._paging.hidden = this._more.hidden && this._pagination.hidden;
    this._pagination.setAttribute('total', pages);
    this._pagination.setAttribute('current', this._to);
    this._toolbar.setAttribute('active-view', this._view);

    // En Mobile no hay selector de vista (oculto en Figma): siempre grilla de 2 columnas.
    const list = this._view === 'list' && !this._mobile.matches;
    this._list.dataset.view = list ? 'list' : 'grid';
    if (!shown.length) {
      this._list.replaceChildren(el('p', { class: 'empty role-body' }, this._query.trim() ? T.emptyQuery(this._query.trim()) : T.empty));
      return;
    }
    this._list.replaceChildren(...shown.map((p) => (list ? this._row(p) : this._card(p))));
  }

  _card(p) {
    return el('chint-card-product', { href: this._href(p.slug), 'data-slug': p.slug, layout: this._mobile.matches ? 'mobile-2-columns' : 'desktop', 'show-copy-code': true, 'show-downloads': true },
      p.image ? img({ slot: 'image', src: p.image, alt: '', loading: 'lazy', decoding: 'async' }) : null,
      p.pills.slice(0, 4).map((t) => el('chint-tag-feature', { slot: 'pills' }, t)),
      p.sku,
      p.description ? el('span', { slot: 'description' }, p.description) : null);
  }

  // Vista lista PROVISORIA (decisión 2026-12-01): Figma no tiene la vista Lista; se usa product/related-row.
  _row(p) {
    return el('chint-product-related-row', { href: this._href(p.slug), 'show-button': true },
      p.image ? img({ slot: 'image', src: p.image, alt: '', loading: 'lazy', decoding: 'async' }) : null,
      p.sku,
      p.description ? el('span', { slot: 'detail' }, p.description) : null,
      p.pills.slice(0, 2).map((t) => el('chint-tag-feature', { slot: 'pills' }, t)));
  }

  async _openDownloads(slug) {
    if (!slug) return;
    const data = await getProductDownloads(slug);
    if (!data) return;
    const { product: p, files } = data;
    this._modal.replaceChildren(
      p.image ? img({ slot: 'image', src: p.image, alt: '' }) : null,
      el('span', { slot: 'name' }, p.sku),
      p.description ? el('span', { slot: 'description' }, p.description) : null,
      ...files.map((f) => el('chint-download-row', { icon: f.icon, href: f.href, target: '_blank' }, f.title, el('span', { slot: 'format' }, f.format))),
    );
    this._modal.show();
  }
}

ChintProductsPage.define('chint-products-page');
