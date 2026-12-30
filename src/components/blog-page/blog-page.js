// <chint-blog-page> · Figma: 08 Blog (149:70), sección «Blog - Viewports» (1234:32179): Blog — 1440 (1067:28520),
// 1920 (1247:3725), 2560 (1247:4473), 768 (1248:5611) y 390 (1248:6621). Ver README.md.
// Listado del blog: portada con foto, h1, bajada y buscador (2026-12-30), columna de filtros de selección única (filter/group con filter/option Control=None:
// Tipo de contenido y Familia de producto), dos destacados (card/blog-article Size=Featured), grilla
// de card/blog-article con «Ver más», y «Explorar por familia» (card/family md Leading) sobre color/bg/subtle.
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
import '../card-family/card-family.js';
import css from './blog-page.css?inline';
import wave from '../downloads-page/wave.svg?raw';

// Destacados (2 cards Featured arriba, sin filtros): apagados por ahora, el blog muestra siempre la grilla de 3. Se prenden con true;
// las cards que llevan data-chint-featured ya están marcadas. TODO (equipo): decidir si se destacan las publicaciones nuevas.
const DESTACAR = false;

// Textos de interfaz (Figma) y de los estados de datos de la demo.
const T = {
  search: 'Buscar por producto',
  filters: 'Filtros',
  type: 'Tipo de contenido',
  family: 'Familia de producto',
  allFamilies: 'Todas las familias',
  more: 'Ver más',
  clear: 'Borrar filtros',
  apply: (n) => `Ver ${n} ${n === 1 ? 'resultado' : 'resultados'}`,
  posts: (n) => `${n} ${n === 1 ? 'publicación' : 'publicaciones'}`,
  empty: 'No hay publicaciones con estos filtros.',
  results: 'Publicaciones',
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
  static styles = `${pageCss}\n${css}`;

  render() {
    const params = new URLSearchParams(location.search);
    this._state = { type: params.get('tipo') ?? '', family: params.get('familia') ?? '', query: params.get('q') ?? '' };
    this._limit = PAGE;
    this._families = [];

    const inner = (cls, ...children) => el('div', { class: `inner ${cls}` }, ...children);

    // Buscador (search/bar) y, por debajo de 1024, el botón Filtros (button Secondary lg con icon/filters).
    this._search = el('chint-search-bar', { name: 'q', placeholder: T.search, 'aria-label': T.search, value: this._state.query || null });
    this._search.addEventListener('input', () => this._set({ query: this._search.value ?? '' }));
    this._search.addEventListener('chint:search-submit', (e) => this._set({ query: e.detail.query }));
    const filtersButton = el('chint-button', { type: 'secondary', size: 'lg', class: 'filters-button', 'show-left-icon': true }, T.filters);
    filtersButton.addEventListener('click', () => {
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
    const aside = el('aside', { class: 'aside', 'aria-label': T.filters },
      el('div', { class: 'toolbar' }, filtersButton), this._asideGroups);

    // Columna principal: títulos, destacados, grilla y «Ver más».
    this._featured = el('div', { class: 'featured' }, slot('featured'));
    this._grid = el('div', { class: 'grid', role: 'region', 'aria-label': T.results, tabindex: '-1' }, slot('posts'));
    this._status = el('p', { class: 'status role-body', role: 'status' });
    this._more = el('chint-button', { type: 'secondary', class: 'more' }, T.more);
    this._more.addEventListener('click', () => { this._limit += PAGE; this._apply(); });
    const main = el('div', { class: 'main' },
      this._featured, this._grid, this._status, el('div', { class: 'paging' }, this._more));

    // Explorar por familia: encabezado de la página y card/family md Leading con la cantidad de publicaciones.
    this._familyGrid = el('div', { class: 'families-grid' });
    this._familiesBand = el('section', { class: 'families', hidden: true },
      inner('families-inner', el('div', { class: 'families-heading' }, slot('families-heading'), slot('families-lead')), this._familyGrid));

    // Portada (2026-12-30): el banner de 04 Productos con h1, bajada y buscador.
    const waveEl = el('div', { class: 'wave', 'aria-hidden': 'true' });
    waveEl.innerHTML = wave;
    const hero = el('section', { class: 'hero', 'data-under-navbar': Boolean(document.querySelector('chint-navbar[overlay]')) },
      el('div', { class: 'hero-bg' }, slot('hero-image')), waveEl,
      inner('hero-content', el('div', { class: 'hero-text' }, slot('title'), slot('lead')), this._search));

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
    MOBILE.addEventListener('change', () => this._apply());
    window.addEventListener('popstate', () => this._readUrl());

    this._collect();
    this._loadFamilies();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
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

  _set(patch) {
    const next = { ...this._state, ...patch };
    if (next.type === this._state.type && next.family === this._state.family && next.query === this._state.query) return;
    this._state = next;
    this._limit = PAGE;
    this._writeUrl();
    this._apply();
  }

  _writeUrl() {
    const params = new URLSearchParams(location.search);
    const put = (k, v) => (v ? params.set(k, v) : params.delete(k));
    put('tipo', this._state.type);
    put('familia', this._state.family);
    put('q', this._state.query.trim());
    const qs = params.toString();
    history.replaceState(history.state, '', `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`);
  }

  _readUrl() {
    const params = new URLSearchParams(location.search);
    this._state = { type: params.get('tipo') ?? '', family: params.get('familia') ?? '', query: params.get('q') ?? '' };
    this._search.value = this._state.query;
    this._limit = PAGE;
    this._apply();
  }

  _matches(p, { type = this._state.type, family = this._state.family } = {}) {
    const q = fold(this._state.query);
    return (!type || p.type === type) && (!family || p.family === family) && (!q || p.text.includes(q));
  }

  // ---------- Vista ----------

  _apply() {
    if (!this._posts) return;
    const { type, family, query } = this._state;
    const filtered = Boolean(type || family || query.trim());
    const mobile = MOBILE.matches;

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
      if (match && !featured) total += 1;
      const visible = match && (featured || (shown < this._limit && ++shown));
      p.card.hidden = !visible;
    }
    this._featured.hidden = filtered || !this._posts.some((p) => p.featured);
    this._more.hidden = shown >= total;
    const results = this._posts.filter((p) => this._matches(p)).length;
    this._status.textContent = results ? '' : T.empty;
    this._status.hidden = Boolean(results);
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
      Object.assign(group('drawer', 'box', 'type', T.type), { slot: 'groups' }),
      Object.assign(group('drawer', 'box', 'family', T.family), { slot: 'groups' }));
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
