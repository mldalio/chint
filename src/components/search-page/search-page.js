// <chint-search-page> · Figma: página 03 Buscador y resultados (154:258): «Resultados productos» (Desktop 1440 156:286,
// Tablet 1226:35934, Mobile 1226:36573), «Resultados relacionados» (184:321) y «Sin resultados» (1440 898:3639,
// Mobile 898:4066). Ver README.md.
// Tres estados, según la URL (?q, ?familia, ?orden, ?pagina, ?pestana):
//   con resultados: search/results-heading + search/bar + tab/list Productos · Relacionados.
//                   Productos: filtro Familia (checkbox) + results/toolbar + grilla de card/product, como 04 Productos.
//                   Relacionados (PROVISORIO, accesorios inferidos): product/related-group por tipo, hasta 3 filas.
//                   Banda de videos y notas (slots articles-title y articles) y cta/contact.
//   sin resultados: título «No encontramos resultados…» + «¿Quisiste decir …?» + «Buscá por familia» (card/family) + CTA.
//   sin búsqueda:  search/bar + «Buscá por familia» + CTA (TODO diseño: no hay frame).
// El <h1> llega de la página (slot title) y el componente le pone el texto del estado (nunca crea su encabezado).
// navbar y footer no son parte de este componente: van en la página.
import { ChintElement } from '../../base/chint-element.js';
import { pageCss, skeleton, sk, setLoading } from '../../base/page.js';
import { searchResults, RESULT_SORTS } from '../../data/buscar.js';
import { getMenuFamilies } from '../../data/familias.js';
import { getProductDownloads } from '../../data/productos.js';
import '../search-results-heading/search-results-heading.js';
import '../search-bar/search-bar.js';
import '../tab-list/tab-list.js';
import '../tab/tab.js';
import '../card-family/card-family.js';
import '../results-toolbar/results-toolbar.js';
import '../field-dropdown/field-dropdown.js';
import '../dropdown-option/dropdown-option.js';
import '../chip-filter/chip-filter.js';
import '../filter-group/filter-group.js';
import '../filter-option/filter-option.js';
import '../filter-drawer/filter-drawer.js';
import '../card-product/card-product.js';
import '../product-related-group/product-related-group.js';
import '../product-related-row/product-related-row.js';
import '../tag-feature/tag-feature.js';
import '../button/button.js';
import '../pagination/pagination.js';
import '../modal-product-downloads/modal-product-downloads.js';
import '../download-row/download-row.js';
import css from './search-page.css?inline';

/** Productos por página: los de 04 Productos. */
const PAGE_SIZE = 24;
/** Vista elegida (lista · grilla), la misma que 04 Productos. */
const VIEW_KEY = 'chint:vista-productos';

const fmt = new Intl.NumberFormat('es-AR');

// Textos de interfaz: los de Figma (03 Buscador y resultados).
const T = {
  title: (q) => `Resultados para “${q}”`,
  total: (n) => `${fmt.format(n)} ${n === 1 ? 'resultado' : 'resultados'} en total`,
  emptyTitle: (q) => `No encontramos resultados para “${q}”`,
  emptyBody: 'Revisá que el código esté completo o probá con un modelo o una familia.',
  // TODO (diseño): no hay frame de la página sin texto buscado (llegar a /buscar sin ?q).
  searchTitle: 'Búsqueda',
  searchPlaceholder: 'Buscá por código, modelo o familia',
  searchPlaceholderShort: 'Código o modelo',
  searchLabel: 'Buscar en el sitio',
  didYouMean: '¿Quisiste decir ',
  or: ' o ',
  tabs: 'Resultados',
  products: 'Productos',
  related: 'Relacionados',
  // Figma: «Macrofamilia»; en el resto del sitio el nivel Macro_Familia se llama «Familia» (04 Productos, Descargas).
  families: 'Familia',
  filters: 'Filtros',
  clear: 'Borrar filtros',
  apply: (n) => `Ver ${fmt.format(n)} resultados`,
  removeChip: (v) => `Quitar filtro: ${v}`,
  count: (n) => `${fmt.format(n)} ${n === 1 ? 'producto' : 'productos'}`,
  relatedCount: (n) => `${fmt.format(n)} ${n === 1 ? 'producto relacionado' : 'productos relacionados'}`,
  sort: 'Ordenar por',
  loadMore: 'Cargar más productos',
  empty: 'No hay productos de esta familia para la búsqueda.',
  seeMore: (n) => `Ver los ${fmt.format(n)} productos de este grupo ↓`, // como la ficha
  familyDetail: (n) => `${fmt.format(n)} ${n === 1 ? 'producto' : 'productos'}`,
  loading: 'Cargando…',
  error: 'No se pudieron cargar los resultados.',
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

const slot = (name) => el('slot', { name });

// Imagen de la base que no carga (URL rota): se quita y la card muestra placeholder/image.
const img = (attrs) => {
  const i = el('img', attrs);
  i.addEventListener('error', () => i.remove(), { once: true });
  return i;
};

export class ChintSearchPage extends ChintElement {
  static styles = `${pageCss}\n${css}`;
  static observedAttributes = ['href-template'];

  render() {
    this._mobile = matchMedia('(max-width: 767px)');
    this._mobile.addEventListener('change', () => { this._layoutSearch(); this._sizeTabs(); this._renderResults(); });
    const inner = (cls, ...children) => el('div', { class: `inner ${cls ?? ''}`.trim() }, ...children);

    // ── Encabezado: migas, search/results-heading (h1 de la página), search/bar y «¿Quisiste decir …?».
    this._description = el('span', { slot: 'description' });
    this._heading = el('chint-search-results-heading', { 'show-description': true },
      el('slot', { name: 'title', slot: 'title' }), this._description);
    this._search = el('chint-search-bar', { name: 'q', 'aria-label': T.searchLabel });
    let timer;
    const search = () => {
      clearTimeout(timer);
      if (this._search.value.trim() === this._query.trim()) return;
      this._query = this._search.value;
      this._families = [];
      this._page = 1;
      this._writeState();
      this._refresh();
    };
    // Como el navbar: busca al confirmar (Enter) y, mientras escribe, con una pausa.
    this._search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(search, 400); });
    this._search.addEventListener('chint:search-submit', search);
    this._suggest = el('p', { class: 'suggest role-body-lg' });
    const header = inner('header', slot('breadcrumbs'), this._heading, this._search, this._suggest);

    this._status = el('p', { class: 'status role-body', role: 'status' });

    // ── Pestañas Productos · Relacionados (tab/list), a todo el ancho con su línea inferior.
    this._tabProducts = el('chint-tab', { slot: 'tabs', active: true, 'show-count': true }, T.products, el('span', { slot: 'count' }));
    this._tabRelated = el('chint-tab', { slot: 'tabs', 'show-count': true }, T.related, el('span', { slot: 'count' }));
    this._tabList = el('chint-tab-list', { 'aria-label': T.tabs }, this._tabProducts, this._tabRelated);
    this._tabList.addEventListener('change', () => {
      this._tab = this._tabList.selected === this._tabRelated ? 'related' : 'products';
      this._writeState();
      this._syncTabs();
    });
    this._tabs = el('div', { class: 'tabs' }, inner('', this._tabList));

    // ── Productos: columna con el filtro de familia (≥ 1024) + barra, grilla y paginación (como 04 Productos).
    this._asideGroup = el('div', { class: 'aside-groups' });
    this._countText = el('span', { slot: 'count' });
    this._sortField = el('chint-field-dropdown', { slot: 'sort', name: 'orden', 'label-inside': true }, el('span', { slot: 'label' }, T.sort),
      RESULT_SORTS.map((o) => el('chint-dropdown-option', { slot: 'options', value: o.value }, o.label)));
    this._sortField.addEventListener('change', () => {
      this._sort = this._sortField.value;
      this._page = 1;
      this._writeState();
      this._refresh();
    });
    this._toolbar = el('chint-results-toolbar', { class: 'toolbar', 'show-count': true, 'show-sort': true, 'show-view': true, 'show-filters': true },
      this._countText, this._sortField);
    this._toolbar.addEventListener('chint:filters', () => this._drawer.show());
    this._toolbar.addEventListener('chint:clear', () => this._setFamilies([]));
    this._toolbar.addEventListener('chint:view', (e) => {
      this._view = e.detail.view;
      try { localStorage.setItem(VIEW_KEY, this._view); } catch { /* sin almacenamiento */ }
      this._renderResults();
    });
    this._drawerGroups = el('div', { slot: 'groups', class: 'aside-groups' });
    this._drawerApply = el('span', { slot: 'apply-label' });
    this._drawer = el('chint-filter-drawer', { 'show-footer': true },
      el('span', { slot: 'title' }, T.filters), this._drawerGroups, el('span', { slot: 'clear-label' }, T.clear), this._drawerApply);
    this._drawer.addEventListener('chint:clear', () => this._setFamilies([]));

    this._list = el('div', { class: 'list', role: 'region', 'aria-label': T.products, tabindex: '-1' });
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
    this._productsPanel = el('div', { class: 'panel', role: 'tabpanel', 'aria-label': T.products }, inner('results-body',
      el('aside', { class: 'aside', 'aria-label': T.filters }, this._asideGroup),
      el('div', { class: 'main' }, this._toolbar, this._list, this._paging)),
    this._drawer);

    // ── Relacionados: grupos por tipo (product/related-group), hasta 3 filas y «Ver los N».
    this._relatedText = el('p', { class: 'related-count role-body' });
    this._relatedGroups = el('div', { class: 'groups' });
    this._relatedPanel = el('div', { class: 'panel', role: 'tabpanel', 'aria-label': T.related, hidden: true },
      inner('related-body', this._relatedText, this._relatedGroups));
    this._tabProducts.ariaControlsElements = [this._productsPanel];
    this._tabRelated.ariaControlsElements = [this._relatedPanel];

    this._results = el('section', { class: 'results', hidden: true }, this._tabs, this._productsPanel, this._relatedPanel);

    // ── Banda de videos y notas (con resultados): llega de la página (slots articles-title y articles).
    this._articlesSlot = slot('articles');
    this._articles = el('section', { class: 'articles', hidden: true },
      inner('articles-inner', slot('articles-title'), el('div', { class: 'articles-grid' }, this._articlesSlot)));
    this._articlesSlot.addEventListener('slotchange', () => this._syncArticles());

    // ── Buscá por familia (sin resultados y sin búsqueda): card/family md Trailing.
    this._familyGrid = el('div', { class: 'family-grid' });
    this._familiesSection = el('section', { class: 'families', hidden: true }, inner('', slot('families-heading'), this._familyGrid));

    // ── cta/contact (todos los estados): llega de la página (slot cta).
    const cta = el('section', { class: 'cta' }, inner('', slot('cta')));

    // Modal de descargas: lo abre «Descargas» de cada card (chint:downloads).
    this._modal = el('chint-modal-product-downloads', { 'show-image': true });
    this._list.addEventListener('chint:downloads', (e) => this._openDownloads(e.target.closest('[data-slug]')?.dataset.slug));

    // Esqueleto con el layout de los resultados: pestañas, filtro Familia, barra de resultados y grilla.
    this._skeleton = skeleton('section', 'results',
      el('div', { class: 'tabs' }, inner('', sk.tabs(2))),
      el('div', { class: 'panel' }, inner('results-body',
        el('div', { class: 'aside' }, sk.filters(1, { nav: false })),
        el('div', { class: 'main' }, el('div', { class: 'toolbar' }, sk.toolbar({ search: false })), sk.cards(6)))));
        this.shadowRoot.append(header, this._status, this._skeleton, this._results, this._articles, this._familiesSection, cta, this._modal);
    this._readState();
    this._search.value = this._query;
    this._layoutSearch();
    this._sizeTabs();
    window.addEventListener('popstate', () => { this._readState(); this._search.value = this._query; this._refresh(); });
    this._loadFamilies();
    this._refresh();
  }

  update(name) {
    if (name && this._data) this._renderResults();
  }

  /** URL de la ficha. TODO (equipo): estructura de URL de la ficha (docs/urls.md). */
  _href(slug) {
    return (this.getAttribute('href-template') || '/productos/{slug}').replace('{slug}', encodeURIComponent(slug));
  }

  // ---------- Estado (URL: q, familia, orden, pagina, pestana; localStorage: vista) ----------

  _readState() {
    const q = new URLSearchParams(location.search);
    this._query = q.get('q') ?? '';
    this._families = q.getAll('familia').filter(Boolean);
    this._sort = RESULT_SORTS.some((s) => s.value === q.get('orden')) ? q.get('orden') : 'relevancia';
    this._page = Math.max(1, parseInt(q.get('pagina'), 10) || 1);
    this._tab = q.get('pestana') === 'relacionados' ? 'related' : 'products';
    let view = 'grid';
    try { view = localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid'; } catch { /* sin almacenamiento */ }
    this._view = view;
  }

  _writeState() {
    const q = new URLSearchParams();
    if (this._query.trim()) q.set('q', this._query.trim());
    for (const f of this._families) q.append('familia', f);
    if (this._sort !== 'relevancia') q.set('orden', this._sort);
    if (this._page > 1) q.set('pagina', this._page);
    if (this._tab === 'related') q.set('pestana', 'relacionados');
    const s = q.toString();
    history.replaceState(history.state, '', `${location.pathname}${s ? `?${s}` : ''}${location.hash}`);
  }

  _setQuery(value) {
    this._query = value;
    this._search.value = value;
    this._families = [];
    this._page = 1;
    this._writeState();
    this._refresh();
  }

  _setFamilies(list) {
    this._families = list;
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

  /** tab Size: md; sm en Mobile (descripción de tab en Figma, como la ficha). */
  _sizeTabs() {
    for (const t of [this._tabProducts, this._tabRelated]) t.setAttribute('size', this._mobile.matches ? 'sm' : 'md');
  }

  /** Texto del <h1> de la página (slot title). Sin <h1> (no debería pasar), no hay título. */
  _setTitle(text) {
    const h = this.querySelector(':scope > [slot="title"]');
    if (h) h.textContent = text;
  }

  // ---------- Datos ----------

  async _loadFamilies() {
    try {
      const families = await getMenuFamilies();
      // card/family Size=md, Layout=Trailing (Figma «Buscá por familia»). Sin imagen: la categoría no tiene imagen en
      // la base (TODO). Detalle: cantidad de productos (Figma: «x Productos» / «Ver productos»).
      this._familyGrid.replaceChildren(...families.map((f) => el('chint-card-family', { size: 'md', layout: 'trailing', 'show-arrow': true, href: f.href },
        f.name, el('span', { slot: 'detail' }, T.familyDetail(f.count)))));
    } catch (err) {
      console.error('[chint] search-page:', err);
    }
  }

  async _refresh() {
    const ticket = (this._ticket = Symbol());
    const q = this._query.trim();
    if (!q) {
      this._data = null;
      this._setTitle(T.searchTitle);
      this._heading.removeAttribute('show-description');
      this._show('idle');
      return;
    }
    this.setAttribute('aria-busy', 'true');
    if (this._results.hidden) {
      this._familiesSection.hidden = true;
      this._status.textContent = T.loading;
      this._status.hidden = false;
      setLoading(this._skeleton, this._status, true);
    }
    let data;
    try {
      data = await searchResults({ query: q, families: this._families, sort: this._sort });
    } catch (err) {
      if (ticket !== this._ticket) return;
      console.error('[chint] search-page:', err);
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
    this._heading.setAttribute('show-description', '');

    if (!data.products.length && !this._families.length) {
      this._setTitle(T.emptyTitle(q));
      this._description.textContent = T.emptyBody;
      this._renderSuggestions(data.suggestions);
      this._show('empty');
      return;
    }
    this._setTitle(T.title(q));
    this._description.textContent = T.total(data.products.length + data.relatedCount);
    this._renderSuggestions([]);
    this._renderFilters();
    this._renderResults();
    this._renderRelated();
    this._show('results');
  }

  /** Muestra las secciones de cada estado. */
  _show(state) {
    this._state = state;
    this._status.hidden = state !== 'error';
    this._results.hidden = state !== 'results';
    this._familiesSection.hidden = !(state === 'empty' || state === 'idle');
    this._syncArticles();
  }

  /** Banda de videos y notas: solo con resultados y si la página trae cards. */
  _syncArticles() {
    this._articles.hidden = this._state !== 'results' || !this._articlesSlot.assignedElements().length;
  }

  /** «¿Quisiste decir X o Y?»: cada término es un link a su búsqueda (Figma: links subrayados en text/link). */
  _renderSuggestions(list) {
    this._suggest.hidden = !list.length;
    if (!list.length) return this._suggest.replaceChildren();
    const parts = [T.didYouMean];
    list.forEach((s, i) => {
      if (i) parts.push(T.or);
      const a = el('a', { href: `${location.pathname}?q=${encodeURIComponent(s)}` }, s);
      a.addEventListener('click', (e) => { e.preventDefault(); this._setQuery(s); });
      parts.push(a);
    });
    parts.push('?');
    this._suggest.replaceChildren(...parts);
  }

  // ---------- Pestañas ----------

  _syncTabs() {
    const hasRelated = Boolean(this._data?.relatedCount);
    // Sin relacionados no hay pestañas: solo Productos.
    this._tabs.hidden = !hasRelated;
    const related = hasRelated && this._tab === 'related';
    this._tabProducts.toggleAttribute('active', !related);
    this._tabRelated.toggleAttribute('active', related);
    this._productsPanel.hidden = related;
    this._relatedPanel.hidden = !related;
    // Sin pestañas, el panel es un contenedor sin rol (la grilla ya es la región «Productos»).
    for (const [panel, label] of [[this._productsPanel, T.products], [this._relatedPanel, T.related]]) {
      if (hasRelated) { panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-label', label); }
      else { panel.removeAttribute('role'); panel.removeAttribute('aria-label'); }
    }
  }

  // ---------- Filtro de familia (checkbox: varias) ----------

  _renderFilters() {
    const { families, applied } = this._data;
    const group = (name) => el('chint-filter-group', { type: 'box', open: true },
      el('span', { slot: 'title' }, T.families),
      families.map((f) => {
        const opt = el('chint-filter-option', { slot: 'options', control: 'checkbox', name, value: f.value, selected: f.selected || null, 'show-count': true, disabled: f.count === 0 && !f.selected ? true : null },
          f.label, el('span', { slot: 'count' }, fmt.format(f.count)));
        opt.addEventListener('change', () => {
          const next = this._families.filter((v) => v !== f.value);
          this._setFamilies(opt.checked ? [...next, f.value] : next);
        });
        return opt;
      }));
    this._asideGroup.replaceChildren(group('aside-familia'));
    this._drawerGroups.replaceChildren(group('drawer-familia'));

    // Chips de lo aplicado (con ×) y contador del botón Filtros.
    for (const c of this._toolbar.querySelectorAll('[slot="applied"]')) c.remove();
    for (const a of applied) {
      const chip = el('chint-chip-filter', { slot: 'applied', selected: true, 'show-close': true, 'aria-label': T.removeChip(a.label) }, a.label);
      chip.addEventListener('change', () => this._setFamilies(this._families.filter((v) => v !== a.value)));
      this._toolbar.append(chip);
    }
    if (applied.length) this._toolbar.setAttribute('filters-count', applied.length);
    else this._toolbar.removeAttribute('filters-count');
    this._toolbar.toggleAttribute('show-applied', applied.length > 0);
    this._drawerApply.textContent = T.apply(this._data.products.length);
    for (const o of this._sortField.querySelectorAll('[slot="options"]')) o.toggleAttribute('selected', o.getAttribute('value') === this._sort);
  }

  // ---------- Productos (como 04 Productos) ----------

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

    this._tabProducts.querySelector('[slot="count"]').textContent = `(${fmt.format(total)})`;
    this._countText.textContent = T.count(total);
    this._more.hidden = this._page >= pages;
    // En celular, solo «Cargar más» (como 04 Productos).
    this._pagination.hidden = pages <= 1 || this._mobile.matches;
    this._paging.hidden = this._more.hidden && this._pagination.hidden;
    this._pagination.setAttribute('total', pages);
    this._pagination.setAttribute('current', this._page);
    this._toolbar.setAttribute('active-view', this._view);

    // En Mobile no hay selector de vista: siempre grilla de 2 columnas.
    const list = this._view === 'list' && !this._mobile.matches;
    this._list.dataset.view = list ? 'list' : 'grid';
    if (!shown.length) {
      this._list.replaceChildren(el('p', { class: 'list-empty role-body' }, T.empty));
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

  // Vista lista PROVISORIA, como 04 Productos: product/related-row (el set no tiene la vista Lista).
  _row(p) {
    return el('chint-product-related-row', { href: this._href(p.slug), 'show-button': true },
      p.image ? img({ slot: 'image', src: p.image, alt: '', loading: 'lazy', decoding: 'async' }) : null,
      p.sku,
      p.description ? el('span', { slot: 'detail' }, p.description) : null,
      p.pills.slice(0, 2).map((t) => el('chint-tag-feature', { slot: 'pills' }, t)));
  }

  // ---------- Relacionados (PROVISORIO: accesorios inferidos) ----------

  _renderRelated() {
    const { related, relatedCount } = this._data;
    this._tabRelated.querySelector('[slot="count"]').textContent = `(${fmt.format(relatedCount)})`;
    this._relatedText.textContent = T.relatedCount(relatedCount);
    // Como la ficha: fila con nombre (descripción), detalle con el código y hasta 2 chips; la flecha lleva a la ficha.
    this._relatedGroups.replaceChildren(...related.map((g) => el('chint-product-related-group', { open: true },
      el('span', { slot: 'title' }, g.title),
      g.items.length > 3 ? el('span', { slot: 'see-more' }, T.seeMore(g.items.length)) : null,
      ...g.items.map((r) => el('chint-product-related-row', { href: this._href(r.slug), 'show-arrow': true },
        r.image ? img({ slot: 'image', src: r.image, alt: '', loading: 'lazy', decoding: 'async' }) : null,
        r.description ?? r.sku,
        el('span', { slot: 'detail' }, r.sku),
        ...(r.tags ?? []).map((t) => el('chint-tag-feature', { slot: 'pills' }, t)))))));
    this._syncTabs();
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

ChintSearchPage.define('chint-search-page');
