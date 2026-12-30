// <chint-blog-page> · Figma: 08 Blog (149:70), sección «Blog - Viewports» (1234:32179): Blog — 1440 (1067:28520),
// 1920 (1247:3725), 2560 (1247:4473), 768 (1248:5611) y 390 (1248:6621). Ver README.md.
// Listado del blog: portada con foto, h1 y bajada, que siguen los filtros (2026-12-30), barra con el buscador, columna de filtros de selección única (filter/group con filter/option Control=None:
// Tipo de contenido y Familia de producto), dos destacados (card/blog-article Size=Featured), grilla
// de card/blog-article con «Ver más», y «Explorá por familia» (card/family md Leading) sobre color/bg/subtle.
// Por debajo de 1024, botón Filtros (filter/drawer) en lugar de la columna.
//
// Las publicaciones llegan como <chint-card-blog-article slot="posts"> desde el HTML de la página (indexables), con
// data-chint-type (article · video · guide), data-chint-family (slug de la familia) y data-chint-featured en los
// destacados. TODO (equipo): fuente de datos del blog. El componente filtra, cuenta y pagina en el navegador.
// Estado en la URL: ?tipo=…&familia=…&q=…
import { ChintElement } from '../../base/chint-element.js';
import { pageCss } from '../../base/page.js';
import { getMenuFamilies } from '../../data/familias.js';
import '../search-bar/search-bar.js';
import '../filter-group/filter-group.js';
import '../filter-option/filter-option.js';
import '../filter-drawer/filter-drawer.js';
import '../button/button.js';
import '../chip-filter/chip-filter.js';
import '../results-toolbar/results-toolbar.js';
import { getView, setView } from '../../base/view-preference.js';
import '../card-family/card-family.js';
import { heroCrumbs, heroCrumbsCss, homeCrumb } from '../breadcrumbs/hero-crumbs.js';
import { attachSuggestions, suggestionsCss } from '../search-results/suggestions.js';
import css from './blog-page.css?inline';
import wave from '../downloads-page/wave.svg?raw';

// Destacados (2 cards Featured arriba, sin filtros): apagados por ahora, el blog muestra siempre la grilla de 3. Se prenden con true;
// las cards que llevan data-chint-featured ya están marcadas. TODO (equipo): decidir si se destacan las publicaciones nuevas.
const DESTACAR = false;

// Textos de interfaz (Figma) y de los estados de datos de la demo.
const T = {
  search: 'Buscar por producto',
  filters: 'Filtros',
  chip: (label, value) => `${label}: ${value}`,
  removeChip: (label, value) => `Quitar filtro ${label}: ${value}`,
  type: 'Tipo de contenido',
  family: 'Familia de producto',
  allFamilies: 'Todas las familias',
  more: 'Ver más',
  clear: 'Borrar filtros',
  apply: (n) => `Ver ${n} ${n === 1 ? 'resultado' : 'resultados'}`,
  posts: (n) => `${n} ${n === 1 ? 'publicación' : 'publicaciones'}`,
  empty: 'No hay publicaciones con estos filtros.',
  emptyQuery: (q) => `No encontramos publicaciones para «${q}».`,
  clearSearch: 'Borrar búsqueda',
  results: 'Publicaciones',
  blog: 'Blog',
  // Portada según los filtros (2026-12-30). TODO (equipo): textos.
  about: (what, family) => `${what} sobre ${family}`,
  resultsFor: (q, where) => `Resultados para «${q}»${where ? ` en ${where}` : ''}`,
  leadType: { article: 'Notas para entender y elegir los productos CHINT.', video: 'Instalación y uso de los productos CHINT, paso a paso.', guide: 'Guías para instalar y configurar los productos CHINT.' },
  leadFamily: (family) => `Videos, guías y artículos sobre los productos de ${family}.`,
};

// Tipo de contenido: valor de data-chint-type y etiqueta.
const TYPES = [
  { value: '', label: 'Todos' },
  { value: 'article', label: 'Artículos' },
  { value: 'video', label: 'Videos' },
  { value: 'guide', label: 'Guías' },
];
// Ícono glass de cada grupo (2026-12-30), como los filtros de 04 Productos.
const GROUP_ICONS = { type: 'file-text', family: 'layout-grid' };

const PAGE = 9; // 3 filas de 3 (Figma)
const MOBILE = window.matchMedia('(max-width: 767px)');
const COMPACT = window.matchMedia('(max-width: 1023px)');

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
const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const fmt = new Intl.NumberFormat('es-AR');

export class ChintBlogPage extends ChintElement {
  static styles = `${pageCss}\n${heroCrumbsCss}\n${suggestionsCss}\n${css}`;

  render() {
    const params = new URLSearchParams(location.search);
    this._state = { type: params.get('tipo') ?? '', family: params.get('familia') ?? '', query: params.get('q') ?? '' };
    this._limit = PAGE;
    this._families = [];

    const inner = (cls, ...children) => el('div', { class: `inner ${cls}` }, ...children);

    // Barra de resultados (results/toolbar), como 04 Productos: buscador a todo el ancho, chips y cantidad; por debajo de 1024, también
    // Filtros y vista. El buscador salió de la portada (2026-12-30).
    this._search = el('chint-search-bar', { size: 'sm', name: 'q', placeholder: T.search, 'aria-label': T.search, value: this._state.query || null });
    // Mobile: Layout=Compact, como 04 Productos y 05 Descargas (2026-12-30).
    const layoutSearch = () => this._search.setAttribute('layout', MOBILE.matches ? 'compact' : 'horizontal');
    layoutSearch();
    this.listenWhileConnected(MOBILE, 'change', layoutSearch);
    // Al escribir, sugerencias de publicaciones; la grilla cambia con Enter o «Ver todos los resultados» (2026-12-30).
    this._suggestions = attachSuggestions({
      bar: this._search,
      allHref: (q) => `${location.pathname}?${new URLSearchParams({ q })}`,
      itemHref: (item) => item.href,
      onSearch: (q) => this._searchFor(q),
      source: async (q) => ({ items: this._suggest(q) }),
      none: T.emptyQuery,
    });
    this._suggestions.box.slot = 'search';
    this.listenWhileConnected(document, 'pointerdown', this._suggestions.outside, { capture: true });
    this._view = getView('grid');
    this._toolbarCount = el('span', { slot: 'count' });
    this._toolbar = el('chint-results-toolbar', { class: 'toolbar', 'show-search': true, 'count-below': true, 'show-count': true, 'show-filters': true, 'active-view': this._view }, this._suggestions.box, this._toolbarCount);
    this._toolbar.addEventListener('chint:clear', () => { this._set({ type: '', family: '' }); this._grid.focus({ preventScroll: true }); });
    this._toolbar.addEventListener('chint:view', (e) => {
      this._view = e.detail.view;
      setView(this._view);
      this._apply();
    });
    this._toolbar.addEventListener('chint:filters', () => {
      this._draft = { type: this._state.type, family: this._state.family };
      this._renderFilters();
      this._drawer.show();
    });

    // Columna de filtros (Desktop) y el mismo contenido en filter/drawer (Tablet y Mobile).
    this._asideGroups = el('div', { class: 'groups' });
    this._drawerApply = el('span', { slot: 'apply-label' });
    this._drawer = el('chint-filter-drawer', { 'show-footer': true },
      el('span', { slot: 'title' }, T.filters), el('span', { slot: 'clear-label' }, T.clear), this._drawerApply);
    // En el drawer nada se aplica al tocar una opción (2026-12-28, como 04 Productos): las opciones cambian un
    // borrador (this._draft) y «Ver N resultados» lo aplica; cerrar con ×, Esc o el velo lo descarta.
    this._draft = null;
    this._drawer.addEventListener('chint:clear', () => {
      this._draft = { type: '', family: '' };
      this._renderFilters();
    });
    this._drawer.addEventListener('chint:apply', () => {
      const draft = this._draft;
      this._draft = null;
      if (draft) this._set(draft);
      this._renderFilters();
    });
    this._drawer.addEventListener('toggle', (e) => {
      if (e.detail.open || !this._draft) return;
      this._draft = null;
      this._renderFilters();
    });
    const aside = el('aside', { class: 'aside', 'aria-label': T.filters }, this._asideGroups);

    // Columna principal: títulos, destacados, grilla y «Ver más».
    this._featured = el('div', { class: 'featured' }, slot('featured'));
    this._grid = el('div', { class: 'grid', role: 'region', 'aria-label': T.results, tabindex: '-1' }, slot('posts'));
    this._more = el('chint-button', { type: 'secondary', class: 'more' }, T.more);
    this._more.addEventListener('click', () => { this._showMore(); });
    // La cantidad va en la barra. Sin resultados: este renglón dice qué pasó y el botón da la salida.
    this._empty = el('p', { class: 'empty role-body', role: 'status' });
    this._clear = el('chint-button', { type: 'secondary', class: 'clear', hidden: true });
    this._clear.addEventListener('click', () => {
      if (this._state.query.trim()) { this._searchFor(''); this._search.focus(); }
      else { this._set({ type: '', family: '' }); this._grid.focus({ preventScroll: true }); }
    });
    const main = el('div', { class: 'main' },
      this._toolbar, this._empty, this._featured, this._grid, this._clear, el('div', { class: 'paging' }, this._more));

    // Explorá por familia: encabezado de la página y card/family md Leading con la cantidad de publicaciones.
    this._familyGrid = el('div', { class: 'families-grid' });
    this._familiesBand = el('section', { class: 'families', hidden: true },
      inner('families-inner', el('div', { class: 'families-heading' }, slot('families-heading'), slot('families-lead')), this._familyGrid));

    // Portada (2026-12-30): el banner de 04 Productos con h1 y bajada, que siguen los filtros (_syncHero).
    const waveEl = el('div', { class: 'wave', 'aria-hidden': 'true' });
    waveEl.innerHTML = wave;
    const hero = el('section', { class: 'hero', 'data-under-navbar': Boolean(document.querySelector('chint-navbar[overlay]')) },
      el('div', { class: 'hero-bg' }, slot('hero-image')), waveEl,
      inner('hero-content', this._crumbs = heroCrumbs(T.blog), el('div', { class: 'hero-text' }, slot('title'), slot('lead'))));

    this.shadowRoot.append(
      hero,
      inner('body', aside, main),
      this._familiesBand,
      this._drawer,
    );

    // Las publicaciones pueden llegar después (CMS): se recalcula con cada cambio de hijos.
    this._postsSlot = this._grid.querySelector('slot');
    this._featuredSlot = this._featured.querySelector('slot');
    this._observer = new MutationObserver(() => this._collect());
    this._observer.observe(this, { childList: true });
    this.listenWhileConnected(MOBILE, 'change', () => this._apply());
    this.listenWhileConnected(COMPACT, 'change', () => this._apply());
    this.listenWhileConnected(window, 'popstate', () => this._readUrl());

    this._collect();
    this._loadFamilies();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._suggestions?.close();
    this._observer?.disconnect();
  }

  // ---------- Datos ----------

  /** Publicaciones (todas las card/blog-article hijas con slot posts o featured). */
  _collect() {
    this._posts = [...this.children].filter((c) => c.localName === 'chint-card-blog-article').map((card) => ({
      card,
      type: card.dataset.chintType ?? '',
      family: card.dataset.chintFamily ?? '',
      featured: DESTACAR && card.hasAttribute('data-chint-featured'),
      category: card.querySelector('[slot="category"]')?.textContent.trim() ?? '',
      text: fold(card.textContent),
    }));
    this._buildFamilies();
    this._apply();
  }

  /** Orden, nombre e imagen de las familias desde src/data/familias.js (las del mega menú). */
  async _loadFamilies() {
    this._menu = await getMenuFamilies();
    this._buildFamilies();
    this._apply();
  }

  /** Familias que tienen publicaciones, en el orden del mega menú; nombre del menú o, si no está, el de la card. */
  _buildFamilies() {
    const menu = this._menu ?? [];
    const rank = (slug) => { const i = menu.findIndex((m) => m.slug === slug); return i < 0 ? menu.length : i; };
    const map = new Map();
    for (const p of this._posts) {
      if (!p.family) continue;
      if (!map.has(p.family)) {
        const m = menu.find((f) => f.slug === p.family);
        map.set(p.family, { slug: p.family, name: m?.name ?? p.category ?? p.family, image: m?.image ?? null, total: 0 });
      }
      map.get(p.family).total += 1;
    }
    this._families = [...map.values()].sort((a, b) => rank(a.slug) - rank(b.slug));
    this._renderFamilyCards();
  }

  // ---------- Estado ----------

  /** Busca en todas las publicaciones; tipo y familia quedan como filtros del resultado. Al vaciar vuelven los que había. */
  _searchFor(q) {
    this._search.value = q;
    if (q === this._state.query.trim()) return;
    if (q) {
      if (!this._state.query.trim()) this._beforeSearch = { type: this._state.type, family: this._state.family };
      this._set({ query: q, type: '', family: '' });
      // El foco pasa a la grilla (en celular, además, se va el teclado); sin resultados queda en el buscador.
      if (this._clear.hidden) this._grid.focus({ preventScroll: true });
      return;
    }
    const back = this._state.type || this._state.family ? null : this._beforeSearch;
    this._beforeSearch = null;
    this._set({ query: '', ...back });
  }

  /** Hasta 4 publicaciones para las sugerencias, en el orden de la página. */
  _suggest(q) {
    const text = (card, name) => card.querySelector(`[slot="${name}"]`)?.textContent.trim() ?? '';
    return this._posts.filter((p) => this._matches(p, { type: '', family: '', query: q })).slice(0, 4).map(({ card }) => ({
      title: text(card, 'title'),
      meta: [text(card, 'type-label'), text(card, 'category')].filter(Boolean).join(' · '),
      image: card.querySelector('[slot="image"]')?.getAttribute('src'),
      href: card.getAttribute('href'),
    }));
  }

  _set(patch) {
    const next = { ...this._state, ...patch };
    if (next.type === this._state.type && next.family === this._state.family && next.query === this._state.query) return;
    this._state = next;
    this._limit = PAGE;
    this._writeUrl(true); // entrada nueva en el historial: Atrás deshace el cambio
    this._apply();
  }

  _writeUrl(push) {
    const params = new URLSearchParams(location.search);
    const put = (k, v) => (v ? params.set(k, v) : params.delete(k));
    put('tipo', this._state.type);
    put('familia', this._state.family);
    put('q', this._state.query.trim());
    const qs = params.toString();
    const url = `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`;
    if (push && url !== `${location.pathname}${location.search}${location.hash}`) history.pushState(null, '', url);
    else history.replaceState(history.state, '', url);
  }

  _readUrl() {
    this._suggestions.close();
    this._beforeSearch = null;
    const params = new URLSearchParams(location.search);
    this._state = { type: params.get('tipo') ?? '', family: params.get('familia') ?? '', query: params.get('q') ?? '' };
    this._search.value = this._state.query;
    this._limit = PAGE;
    this._apply();
  }

  _matches(p, { type = this._state.type, family = this._state.family, query = this._state.query } = {}) {
    const q = fold(query);
    return (!type || p.type === type) && (!family || p.family === family) && (!q || p.text.includes(q));
  }

  // ---------- Vista ----------

  /** «Ver más»: el foco pasa a la primera publicación nueva (el botón puede desaparecer). */
  _showMore() {
    const hidden = new Set(this._posts.filter((p) => p.card.hidden));
    this._limit += PAGE;
    this._apply();
    const first = this._posts.find((p) => hidden.has(p) && !p.card.hidden);
    first?.card.shadowRoot?.querySelector('a[href]')?.focus({ preventScroll: true });
  }

  /** Título, bajada y migas de la portada según lo elegido (2026-12-30). Sin filtros, los textos de la página. */
  _syncHero() {
    const { type, family } = this._state;
    const q = this._state.query.trim();
    const labelOf = (key) => (this._state[key] ? this._optionList(key).find((o) => o.value === this._state[key])?.label ?? null : null);
    const typeLabel = labelOf('type');
    const familyLabel = labelOf('family');
    let title = null;
    let lead = null;
    if (q) title = T.resultsFor(q, [typeLabel, familyLabel].filter(Boolean).join(' · '));
    else if (familyLabel) title = T.about(typeLabel ?? T.results, familyLabel);
    else title = typeLabel;
    if (type && typeLabel) lead = T.leadType[type];
    else if (family && familyLabel) lead = T.leadFamily(familyLabel);
    const put = (name, text) => {
      const node = this.querySelector(`:scope > [slot="${name}"]`);
      if (!node) return;
      this._heroTexts ??= {};
      this._heroTexts[name] ??= node.textContent;
      const next = text ?? this._heroTexts[name];
      if (node.textContent !== next) node.textContent = next;
    };
    put('title', title);
    put('lead', lead);
    // Inicio / Blog / tipo / familia. «Blog» vuelve al listado sin filtros.
    const trail = q ? [{ label: T.resultsFor(q) }] : [
      typeLabel && { label: typeLabel, href: `${location.pathname}?${new URLSearchParams({ tipo: type })}` },
      familyLabel && { label: familyLabel },
    ].filter(Boolean);
    const levels = [{ label: T.blog, href: location.pathname }, ...trail];
    const key = levels.map((l) => l.label).join('/');
    if (this._crumbsKey === key) return;
    this._crumbsKey = key;
    this._crumbs.querySelector('chint-breadcrumbs').replaceChildren(homeCrumb(),
      ...levels.map((l, i) => (i < levels.length - 1 ? el('a', { href: l.href }, l.label) : el('span', {}, l.label))));
  }

  /** Chips de lo elegido, también en Desktop (2026-12-30). */
  _renderChips() {
    const old = [...this._toolbar.querySelectorAll('[slot="applied"]')];
    const had = old.some((c) => c.matches(':focus-within'));
    for (const c of old) c.remove();
    const chips = ['type', 'family'].filter((k) => this._state[k]).map((key) => {
      const value = this._optionList(key).find((o) => o.value === this._state[key])?.label ?? this._state[key];
      const chip = el('chint-chip-filter', { slot: 'applied', selected: true, 'show-close': true, 'aria-label': T.removeChip(T[key], value) }, T.chip(T[key], value));
      chip.addEventListener('change', () => this._set({ [key]: '' }));
      return chip;
    });
    this._toolbar.append(...chips);
    this._toolbar.toggleAttribute('show-applied', chips.length > 0);
    if (chips.length) this._toolbar.setAttribute('filters-count', chips.length);
    else this._toolbar.removeAttribute('filters-count');
    if (had) queueMicrotask(() => { if (chips[0]) chips[0].focus(); else if (COMPACT.matches) this._toolbar.focusFilters(); else this._grid.focus({ preventScroll: true }); });
  }

  _apply() {
    if (!this._posts) return;
    const { type, family, query } = this._state;
    const filtered = Boolean(type || family || query.trim());
    const mobile = MOBILE.matches;
    // Vista Lista (Tablet y Mobile, 2026-12-30): las mismas cards en horizontal.
    const list = COMPACT.matches && this._view === 'list';
    this._grid.dataset.view = list ? 'list' : 'grid';

    // Destacados: solo sin filtros ni búsqueda; con filtros, son una publicación más de la grilla.
    let shown = 0;
    let total = 0;
    for (const p of this._posts) {
      const featured = p.featured && !filtered;
      const match = this._matches(p);
      const wantSlot = featured ? 'featured' : 'posts';
      if (p.card.slot !== wantSlot) p.card.slot = wantSlot;
      const size = featured && !mobile ? 'featured' : 'default';
      if (p.card.getAttribute('size') !== size) p.card.setAttribute('size', size);
      if (list && !featured) p.card.setAttribute('layout', 'horizontal');
      else p.card.removeAttribute('layout');
      if (match && !featured) total += 1;
      const visible = match && (featured || (shown < this._limit && ++shown));
      p.card.hidden = !visible;
    }
    this._featured.hidden = filtered || !this._posts.some((p) => p.featured);
    this._more.hidden = shown >= total;
    const results = this._posts.filter((p) => this._matches(p)).length;
    const q = query.trim();
    this._toolbarCount.textContent = T.posts(results);
    this._empty.textContent = results ? '' : q ? T.emptyQuery(q) : T.empty;
    // En Desktop, siempre grilla: la vista se elige por debajo de 1024.
    this._toolbar.toggleAttribute('show-view', COMPACT.matches);
    this._syncHero();
    this._clear.hidden = Boolean(results) || !filtered;
    this._clear.textContent = q ? T.clearSearch : T.clear;
    this._renderChips();
    this._renderFilters();
  }

  /** Lista de opciones de un grupo: Tipo (fija) o Familia (las que tienen publicaciones). */
  _optionList(key) {
    return key === 'type'
      ? TYPES
      : [{ value: '', label: T.allFamilies }, ...this._families.map((f) => ({ value: f.slug, label: f.name }))];
  }

  /** Arma los grupos de la columna y del drawer. Se rehace solo si cambia la lista de familias. */
  _buildFilters() {
    const signature = this._families.map((f) => f.slug).join('|');
    if (signature === this._filtersSignature) return;
    this._filtersSignature = signature;
    this._optionRefs = [];
    const group = (prefix, type, key, title, divider) => el('chint-filter-group', {
      type, open: true, 'show-divider': divider || null, icon: 'plus', 'title-icon': GROUP_ICONS[key], 'title-icon-type': 'glass',
    },
      el('span', { slot: 'title' }, title),
      this._optionList(key).map((o) => {
        const count = el('span', { slot: 'count' });
        const opt = el('chint-filter-option', {
          slot: 'options', control: 'none', name: `${prefix}-${key}`, value: o.value || 'all', 'show-count': true,
        }, o.label, count);
        opt.addEventListener('change', () => {
          if (!opt.checked) return;
          if (prefix === 'drawer' && this._draft) {
            this._draft = { ...this._draft, [key]: o.value };
            this._renderFilters();
          } else this._set({ [key]: o.value });
        });
        this._optionRefs.push({ opt, count, key, value: o.value, where: prefix });
        return opt;
      }));
    this._asideGroups.replaceChildren(
      group('aside', 'divider', 'type', T.type),
      group('aside', 'divider', 'family', T.family, false));
    this._drawer.querySelectorAll(':scope > chint-filter-group').forEach((g) => g.remove());
    this._drawer.append(
      Object.assign(group('drawer', 'divider', 'type', T.type), { slot: 'groups' }),
      Object.assign(group('drawer', 'divider', 'family', T.family, false), { slot: 'groups' }));
  }

  /** Cantidad, selección y deshabilitado de cada opción (cantidades facetadas: cada grupo cuenta con los otros filtros). */
  _renderFilters() {
    if (!this._posts) return;
    this._buildFilters();
    // El drawer muestra el borrador mientras está abierto; la columna, lo aplicado.
    const sheet = this._draft ?? this._state;
    const pick = (sel) => ({ type: sel.type, family: sel.family });
    for (const { opt, count, key, value, where } of this._optionRefs) {
      const sel = where === 'drawer' ? sheet : this._state;
      const n = this._posts.filter((p) => this._matches(p, { ...pick(sel), [key]: value })).length;
      const selected = sel[key] === value;
      count.textContent = fmt.format(n);
      opt.toggleAttribute('selected', selected);
      // Sin resultados: oculta, no deshabilitada (2026-12-18, como 04 Productos y 05 Descargas).
      opt.toggleAttribute('hidden', !n && !selected);
    }
    // «Ver N resultados»: lo que mostraría el borrador.
    this._drawerApply.textContent = T.apply(this._posts.filter((p) => this._matches(p, pick(sheet))).length);
  }

  _renderFamilyCards() {
    this._familiesBand.hidden = !this._families.length;
    this._familyGrid.replaceChildren(...this._families.map((f) => {
      const card = el('chint-card-family', { size: 'md', layout: 'leading', 'show-arrow': true, 'show-image': f.image ? true : null, href: `?familia=${encodeURIComponent(f.slug)}` },
        f.name, el('span', { slot: 'detail' }, T.posts(f.total)), f.image ? el('img', { slot: 'image', src: f.image, alt: '' }) : null);
      // Sin recargar la página: elige la familia y sube al listado.
      card.addEventListener('click', (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        this._set({ family: f.slug, type: '', query: '' });
        this._search.value = '';
        this.scrollIntoView({ block: 'start' });
        this._grid.focus({ preventScroll: true });
      });
      return card;
    }));
  }
}

ChintBlogPage.define('chint-blog-page');
