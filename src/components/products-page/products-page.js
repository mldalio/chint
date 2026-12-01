// <chint-products-page> · Figma: página 04 Productos (8:2), secciones Desktop · 1440 (1321:44155), Mobile · 390
// (1362:11743), Tablet · 768 (1420:12659), Desktop · 1920 (1360:7784) y Wide · 2560 (1360:10328). Ver README.md.
// Arma el listado de un nivel con los datos de src/data/listado.js:
//   Productos (todas) → Categoría (data-category) → Familia (data-category + data-family).
// En Productos y en una categoría, la columna muestra el nivel siguiente (navegación); en una familia, los filtros.
// navbar y footer no son parte de este componente: van en la página. La banda de videos y notas llega por slot.
import { ChintElement } from '../../base/chint-element.js';
import { getListing, applyFilters } from '../../data/listado.js';
import { getProductDownloads } from '../../data/productos.js';
import '../breadcrumbs/breadcrumbs.js';
import '../button/button.js';
import '../chip-filter/chip-filter.js';
import '../control-view-switcher/control-view-switcher.js';
import '../filter-group/filter-group.js';
import '../filter-option/filter-option.js';
import '../filter-drawer/filter-drawer.js';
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
  nav: { all: 'Ver familias', category: 'Ver subfamilias' },
  navSheet: { all: 'Familias', category: 'Subfamilias' },
  filters: 'Filtros',
  filtersCount: (n) => `Filtros (${n})`,
  clear: 'Borrar filtros',
  apply: (n) => `Ver ${fmt.format(n)} resultados`,
  removeChip: (v) => `Quitar filtro: ${v}`,
  count: (shown, total) => (shown === total ? `${fmt.format(total)} productos` : `${fmt.format(shown)} de ${fmt.format(total)} productos`),
  showing: (shown, total) => `Mostrando ${fmt.format(shown)} de ${fmt.format(total)}`,
  loadMore: 'Cargar más productos',
  results: 'Productos',
  empty: 'No hay productos con estos filtros.',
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
  static styles = css;
  static observedAttributes = ['data-category', 'data-family', 'href-template'];

  render() {
    this._mobile = matchMedia('(max-width: 767px)');
    // Columna lateral desde 1024; por debajo, «Ver subfamilias» y «Filtros» abren el drawer (nota de Figma).
    this._compact = matchMedia('(max-width: 1023px)');
    this._mobile.addEventListener('change', () => this._renderResults());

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
    this.shadowRoot.append(this._status, this._root, this._articles, this._modal);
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
    let listing;
    try {
      listing = await getListing({ category: this.dataset.category || null, family: this.dataset.family || null });
    } catch (e) {
      if (ticket !== this._ticket) return;
      console.error(e);
      this._status.textContent = T.error;
      this.removeAttribute('aria-busy');
      return;
    }
    if (ticket !== this._ticket) return;
    this.removeAttribute('aria-busy');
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
    const s = q.toString();
    history.replaceState(history.state, '', `${location.pathname}${s ? `?${s}` : ''}${location.hash}`);
  }

  // ---------- Estructura ----------

  _build() {
    const L = this._listing;
    const crumbs = el('chint-breadcrumbs', {}, L.breadcrumbs.map((c) => (c.href ? el('a', { href: c.href }, c.label) : el('span', {}, c.label))));

    // Encabezado: el <h1> del CMS (slot title); sin él (demo), el nombre del nivel.
    // Mobile y Tablet: «Ver familias / Ver subfamilias» abre el bottom sheet de navegación (no en una familia).
    const header = el('div', { class: 'header' }, el('div', { class: 'title' }, el('slot', { name: 'title' }, el('span', { class: 'fallback-title' }, L.title))));
    if (L.nav) {
      // Bottom sheet de navegación (Figma 1443:15385 · 1443:15549): título en plural y la lista de links, sin caja.
      this._navDrawer = el('chint-filter-drawer', {}, el('span', { slot: 'title' }, T.navSheet[L.level]),
        el('div', { slot: 'groups', role: 'list', class: 'nav-list' }, this._navOptions(L.nav).map((o) => {
          o.removeAttribute('slot');
          o.setAttribute('role', 'listitem');
          return o;
        })));
      const open = el('chint-button', { type: 'tertiary', class: 'nav-button', 'show-right-icon': true, 'right-icon': 'chevron-down' }, T.nav[L.level]);
      open.addEventListener('click', () => this._navDrawer.show());
      header.append(open, this._navDrawer);
    }

    // Columna lateral (≥ 1024): navegación (Productos, categoría) o filtros técnicos (familia).
    const aside = el('aside', { class: 'aside', 'aria-label': L.nav ? L.nav.title : T.filters });
    if (L.nav) aside.append(el('chint-filter-group', { open: true }, el('span', { slot: 'title' }, L.nav.title), this._navOptions(L.nav)));
    this._asideFilters = el('div', { class: 'filters' });
    aside.append(this._asideFilters);

    // Barra de resultados.
    this._chips = el('div', { class: 'chips' });
    this._clear = el('chint-button', { type: 'tertiary', class: 'clear' }, T.clear);
    this._clear.addEventListener('click', () => this._setSelection({}));
    this._countText = el('p', { class: 'count role-body-sm', 'aria-live': 'polite' });
    this._switcher = el('chint-control-view-switcher', { 'active-view': this._view });
    this._switcher.addEventListener('change', (e) => {
      this._view = e.detail.view;
      try { localStorage.setItem(VIEW_KEY, this._view); } catch { /* sin almacenamiento */ }
      this._renderResults();
    });
    // Mobile y Tablet: botón Filtros (button Secondary sm con icon/filters y contador) que abre el drawer.
    this._filtersButton = el('chint-button', { type: 'secondary', size: 'sm', class: 'filters-button', 'show-left-icon': true }, el('span', { slot: 'counter' }));
    this._filtersButton.addEventListener('click', () => this._drawer.show());
    this._applied = el('div', { class: 'applied' }, this._filtersButton, this._chips, this._clear);
    const toolbar = el('div', { class: 'toolbar' },
      this._applied,
      el('div', { class: 'meta' }, this._countText, this._switcher));

    // Drawer de filtros (Mobile y Tablet): mismos grupos que la columna, en cajas, con pie.
    this._drawerApply = el('span', { slot: 'apply-label' });
    this._drawerFilters = el('div', { slot: 'groups', class: 'drawer-groups' });
    this._drawer = el('chint-filter-drawer', { 'show-footer': true },
      el('span', { slot: 'title' }, T.filters), this._drawerFilters, el('span', { slot: 'clear-label' }, T.clear), this._drawerApply);
    this._drawer.addEventListener('chint:clear', () => this._setSelection({}));

    this._list = el('div', { class: 'results', role: 'region', 'aria-label': T.results, tabindex: '-1' });
    this._more = el('chint-button', { type: 'secondary', class: 'more', 'show-right-icon': true }, T.loadMore);
    this._more.addEventListener('click', () => { this._to += 1; this._writeState(); this._renderResults(); });
    this._showing = el('p', { class: 'showing role-body-sm' });
    this._pagination = el('chint-pagination', { class: 'pagination' });
    this._pagination.addEventListener('chint:page', (e) => {
      this._from = this._to = e.detail.page;
      this._writeState();
      this._renderResults();
      // Al cambiar de página, subir al inicio de la grilla (nota de Figma).
      this._list.scrollIntoView({ block: 'start' });
      this._list.focus({ preventScroll: true });
    });

    const main = el('div', { class: 'main' }, toolbar, this._list, el('div', { class: 'paging' }, this._showing, this._more, this._pagination));
    this._root.append(
      el('div', { class: 'crumbs' }, crumbs),
      header,
      el('div', { class: 'body', 'data-filters': L.filters.length ? '' : null }, aside, main),
      this._drawer,
    );
    this._renderFilters();
    this._renderResults();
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
    build(this._drawerFilters, true);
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

  /** Conteos, deshabilitadas (sin resultados), tildadas y chips. */
  _syncFilters() {
    const { groups, applied, products } = applyFilters(this._listing, this._selection);
    const byKey = new Map(groups.map((g) => [g.key, new Map(g.options.map((o) => [o.value, o]))]));
    for (const { key, value, el: opt } of this._options ?? []) {
      const o = byKey.get(key)?.get(value);
      if (!o) continue;
      opt.querySelector('[slot="count"]').textContent = fmt.format(o.count);
      if (opt.checked !== o.selected) opt.checked = o.selected;
      // Sin resultados: deshabilitada, no oculta (regla de filtros de Figma). La elegida nunca se deshabilita.
      opt.toggleAttribute('disabled', o.count === 0 && !o.selected);
    }

    // Chips de lo aplicado, con × (el único lugar donde se usan chips) y «Borrar filtros».
    this._chips.replaceChildren(...applied.map(({ key, value }) => {
      const chip = el('chint-chip-filter', { selected: true, 'show-close': true, 'aria-label': T.removeChip(value) }, value);
      chip.addEventListener('change', () => this._toggle(key, value, false));
      return chip;
    }));
    this._chips.hidden = !applied.length;
    this._clear.hidden = !applied.length;

    // Botón Filtros: solo si el nivel tiene filtros. Con filtros aplicados muestra el contador (Figma, Mobile).
    const n = applied.length;
    this._filtersButton.hidden = !this._listing.filters.length;
    // Sin filtros en el nivel (Productos, categoría), la fila no ocupa lugar.
    this._applied.hidden = !this._listing.filters.length;
    this._filtersButton.toggleAttribute('show-counter', n > 0);
    this._filtersButton.querySelector('[slot="counter"]').textContent = n ? String(n) : '';
    this._setLabel(this._filtersButton, n ? '' : T.filters);
    if (n) this._filtersButton.setAttribute('aria-label', T.filtersCount(n));
    else this._filtersButton.removeAttribute('aria-label');
    this._drawerApply.textContent = T.apply(products.length);
  }

  _setLabel(button, text) {
    for (const node of [...button.childNodes]) if (node.nodeType === Node.TEXT_NODE) node.remove();
    if (text) button.prepend(text);
  }

  // ---------- Resultados ----------

  _renderResults() {
    if (!this._listing) return;
    const { products } = applyFilters(this._listing, this._selection);
    const total = products.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    this._to = Math.min(this._to, pages);
    this._from = Math.min(this._from, this._to);
    const shown = products.slice((this._from - 1) * PAGE_SIZE, this._to * PAGE_SIZE);
    const upTo = Math.min(this._to * PAGE_SIZE, total);

    this._countText.textContent = T.count(upTo, total);
    this._showing.textContent = T.showing(upTo, total);
    this._more.hidden = this._to >= pages;
    // En celular, solo «Cargar más» (nota de Figma).
    this._pagination.hidden = pages <= 1 || this._mobile.matches;
    this._pagination.setAttribute('total', pages);
    this._pagination.setAttribute('current', this._to);
    this._switcher.setAttribute('active-view', this._view);

    // En Mobile no hay selector de vista (oculto en Figma): siempre grilla de 2 columnas.
    const list = this._view === 'list' && !this._mobile.matches;
    this._list.dataset.view = list ? 'list' : 'grid';
    if (!shown.length) {
      this._list.replaceChildren(el('p', { class: 'empty role-body' }, T.empty));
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
