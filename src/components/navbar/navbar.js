// <chint-navbar> · Figma: navbar (395:147) y 02 Mega menu (648:374). Ver README.md.
// <header> con <nav aria-label="Principal">.
// - Desktop (≥ 1024): logo lg, ítems menu/primary y botón de búsqueda. El ítem marcado con
//   data-chint-menu="products" abre el mega menú: columna de familias (menu/family) y cards de
//   subfamilia (card/family sm, Layout Leading) sobre un área color/bg/subtle a sangre.
// - Mobile y Tablet (< 1024): logo md, buscar y hamburguesa. El menú es un <dialog> a pantalla completa
//   con tres niveles: ítems (Nivel 0), familias (Nivel 1) y subfamilias (Nivel 2).
// - Buscar (todas las medidas): la lupa abre el panel de búsqueda debajo de la barra (flujo Buscador general,
//   406:1261): search/bar, sugerencias en vivo (search/suggestion), esqueleto si tarda más de 300 ms y el enlace
//   «Ver todos los resultados» (search). ↑↓ recorren las sugerencias y Enter abre; Enter en la barra va a resultados.
// Los links del menú llegan como <a slot="links"> desde el HTML (indexables); las familias salen de src/data/.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import { getMenuFamilies } from '../../data/familias.js';
import { searchProducts } from '../../data/buscar.js';
import '../search-bar/search-bar.js';
import '../search-suggestion/search-suggestion.js';
import '../search/search.js';
import '../logo/logo.js';
import { guardScroll } from '../../base/scroll-guard.js';
import '../menu-primary/menu-primary.js';
import '../menu-family/menu-family.js';
import '../card-family/card-family.js';
import '../button/button.js';
import '../button-icon/button-icon.js';
import css from './navbar.css?inline';

const el = (tag, attrs = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === true) node.setAttribute(k, '');
    else if (v !== false && v != null) node.setAttribute(k, v);
  }
  node.append(...children);
  return node;
};

// Textos de interfaz (Figma 02 Mega menu y descripciones de los íconos).
const T = {
  nav: 'Principal',
  home: 'CHINT, inicio',
  search: 'Buscar',
  openMenu: 'Abrir menú',
  closeMenu: 'Cerrar menú',
  back: 'Volver',
  seeAll: 'Ver todo',
  products: (n) => `${n} ${n === 1 ? 'producto' : 'productos'}`,
  // Flujo Buscador general (406:1261) y descripción de search/bar.
  searchAll: (q) => `Ver todos los resultados para «${q}»`,
  searchPlaceholderShort: 'Código o modelo',
  noResults: (q) => `No encontramos productos para «${q}». Probá con otro código o modelo.`,
  suggestions: 'Sugerencias',
};
// Esqueleto solo si la respuesta tarda más de 300 ms (flujo 406:1261 · 3 · Cargando).
const LOADING_DELAY = 300;
const INPUT_DELAY = 120;
const SKELETON_ROWS = 3;
// TODO (equipo): URL de la página de resultados y de la ficha (docs/urls.md).
const RESULTS_HREF = '/productos?q={query}';
const PRODUCT_HREF = '/productos/{slug}';

let uid = 0;

export class ChintNavbar extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['home-href', 'results-href', 'product-href', 'overlay'];

  render() {
    const id = `chint-navbar-${++uid}`;
    this._ids = { mega: `${id}-mega`, drawer: `${id}-drawer`, search: `${id}-search` };

    // Fuentes por slot (no se muestran: el componente arma el menú con ellas).
    const sources = el('div', { class: 'sources', hidden: true });
    this._linksSlot = el('slot', { name: 'links' });
    this._ctaSlot = el('slot', { name: 'cta' });
    this._legalSlot = el('slot', { name: 'legal' });
    sources.append(this._linksSlot, this._ctaSlot, this._legalSlot);
    for (const s of [this._linksSlot, this._ctaSlot, this._legalSlot]) s.addEventListener('slotchange', () => this._build());

    // ── Barra ──
    this._home = el('a', { class: 'home', part: 'home', 'aria-label': T.home },
      el('chint-logo', { class: 'logo-lg' }), el('chint-logo', { class: 'logo-md', size: 'md' }));
    this._menu = el('ul', { class: 'menu', role: 'list' });
    const nav = el('nav', { class: 'nav', 'aria-label': T.nav }, this._menu);
    const search = (this._searchButton = el('chint-button-icon', { class: 'search', type: 'primary', size: 'md', icon: 'search', 'aria-label': T.search, 'aria-controls': this._ids.search }));
    search.addEventListener('click', () => (this._searchPanel.hidden ? this.openSearch() : this.closeSearch()));
    // Menú y Cerrar en Primary, como Buscar (2026-12-18): un botón gris al lado de uno azul parecía deshabilitado.
    this._menuButton = el('chint-button-icon', { class: 'menu-button', type: 'primary', size: 'md', icon: 'menu', 'aria-label': T.openMenu });
    this._menuButton.addEventListener('click', () => this.openDrawer());
    const actions = el('div', { class: 'actions' }, search, this._menuButton);
    const container = el('div', { class: 'container' }, this._home, el('div', { class: 'end' }, nav, actions));

    // ── Mega menú (Desktop) ──
    this._families = el('ul', { class: 'families', role: 'list' });
    this._areaTitle = el('p', { class: 'area-title role-body-xl-strong' });
    this._areaSeeAll = el('chint-button', { type: 'tertiary', size: 'md' }, T.seeAll);
    this._cards = el('ul', { class: 'cards', role: 'list' });
    this._areaBody = el('div', { class: 'area-body' }, el('div', { class: 'area-head' }, this._areaTitle, this._areaSeeAll), this._cards);
    this._areaBody.addEventListener('scroll', () => this._syncAreaScroll(), { passive: true });
    this._areaObserver = new ResizeObserver(() => this._syncAreaScroll());
    const area = el('div', { class: 'area' }, this._areaBody);
    this._mega = el('div', { class: 'mega', id: this._ids.mega, part: 'mega', hidden: true },
      el('div', { class: 'mega-inner' }, this._families, area));

    // ── Panel de búsqueda (flujo 406:1261) ──
    this._searchBar = el('chint-search-bar', { name: 'q' });
    this._suggestions = el('div', { class: 'suggestions', role: 'list', 'aria-label': T.suggestions });
    this._searchAll = el('chint-search', { class: 'search-all' });
    // Región viva (siempre en la página, cambia solo su texto): avisa «sin resultados» a lectores de pantalla.
    this._noResults = el('p', { class: 'no-results role-body', 'aria-live': 'polite' });
    this._searchResults = el('div', { class: 'search-results', hidden: true }, this._suggestions, this._searchAll);
    this._searchPanel = el('div', { class: 'search-panel', id: this._ids.search, part: 'search', hidden: true },
      el('div', { class: 'search-inner' }, this._searchBar, this._searchResults, this._noResults));
    this._searchBar.addEventListener('input', () => this._onSearchInput());
    this._searchBar.addEventListener('chint:search-submit', (e) => {
      // Enter sin sugerencia resaltada: página de resultados (descripción de search). Cancelable desde la página.
      const href = this._resultsHref(e.detail.query);
      queueMicrotask(() => { if (!e.defaultPrevented) location.assign(href); });
    });
    this._searchPanel.addEventListener('keydown', (e) => this._onSearchKey(e));

    // Velo sobre la página mientras el mega menú o el buscador están abiertos (DESIGN.md §8 · Overlays).
    this._scrim = el('div', { class: 'scrim', part: 'scrim', hidden: true, 'aria-hidden': 'true' });
    this._scrim.addEventListener('pointerdown', () => {
      this.closeMega();
      this.closeSearch();
    });
    // La página de atrás no se desplaza con un panel abierto.
    for (const node of [this._scrim, this._mega, this._searchPanel]) guardScroll(node);
    this._mega.addEventListener('keydown', (e) => this._onMegaKey(e));
    // El foco que pasa a otro ítem de la barra cierra el mega menú.
    container.addEventListener('focusin', (e) => { if (!e.composedPath().includes(this._productsItem)) this.closeMega(); });
    const header = el('header', { class: 'bar', part: 'bar' }, this._scrim, container, this._mega, this._searchPanel);

    // ── Drawer (Mobile y Tablet) ──
    this._drawer = el('dialog', { class: 'drawer', id: this._ids.drawer, 'aria-label': T.nav, part: 'drawer' });
    const close = el('chint-button-icon', { type: 'primary', size: 'md', icon: 'x', 'aria-label': T.closeMenu });
    close.addEventListener('click', () => this.closeDrawer());
    const drawerSearch = el('chint-button-icon', { type: 'primary', size: 'md', icon: 'search', 'aria-label': T.search });
    drawerSearch.addEventListener('click', () => {
      this.closeDrawer();
      this.openSearch();
    });
    this._drawerHome = el('a', { class: 'home', 'aria-label': T.home }, el('chint-logo', { size: 'md' }));
    const drawerTop = el('div', { class: 'container drawer-top' }, this._drawerHome, el('div', { class: 'actions' }, drawerSearch, close));

    this._level0 = el('ul', { class: 'level-list', role: 'list' });
    this._level1 = el('ul', { class: 'level-list', role: 'list' });
    this._level2 = el('ul', { class: 'level-list level-cards', role: 'list' });
    this._levelBar1 = this._levelBar(() => this._showLevel(0));
    this._levelBar2 = this._levelBar(() => this._showLevel(1));
    this._views = [
      el('nav', { class: 'view', 'aria-label': T.nav }, el('div', { class: 'view-body' }, this._level0)),
      el('div', { class: 'view', hidden: true }, this._levelBar1.bar, el('div', { class: 'view-body' }, this._level1)),
      el('div', { class: 'view', hidden: true }, this._levelBar2.bar, el('div', { class: 'view-body' }, this._level2)),
    ];
    this._cta = el('chint-button', { class: 'cta', type: 'primary', size: 'md' });
    this._legal = el('p', { class: 'legal role-body-sm' });
    this._footer = el('div', { class: 'drawer-footer' }, this._cta, this._legal);
    this._drawer.append(drawerTop, el('div', { class: 'drawer-body' }, ...this._views), this._footer);
    this._drawer.addEventListener('close', () => this._menuButton.removeAttribute('open'));

    this.shadowRoot.append(sources, header, this._drawer);

    // Cierre del mega menú y del panel de búsqueda: Esc, clic afuera o foco que sale del navbar.
    this._onDocPointer = (e) => {
      if (e.composedPath().includes(this)) return;
      this.closeMega();
      this.closeSearch();
    };
    this._onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (!this._mega.hidden) {
        // Desde el panel de una familia, Esc vuelve a la familia; desde la lista, cierra.
        if (this._inArea()) { this._focusFamily(this._selected); return; }
        this.closeMega();
        this._productsItem?.focus();
      } else if (!this._searchPanel.hidden) {
        this.closeSearch();
        this._searchButton.focus();
      }
    };
    this.addEventListener('focusout', (e) => {
      if (!this._mega.hidden && e.relatedTarget && !e.composedPath().includes(e.relatedTarget) && !this.contains(e.relatedTarget) && !this.shadowRoot.contains(e.relatedTarget)) this.closeMega();
    });
    // Al pasar a Desktop se cierra el drawer; al pasar a Mobile, el mega menú.
    this._mq = window.matchMedia('(min-width: 64em)');
    this.listenWhileConnected(this._mq, 'change', () => { this.closeDrawer(); this.closeMega(); this._syncSearchLayout(); this._syncTone(); });
    // search/bar Horizontal desde 768 (Tablet y Desktop), Compact en Mobile; sugerencias md solo en Desktop.
    this._mqMobile = window.matchMedia('(max-width: 47.99em)');
    this.listenWhileConnected(this._mqMobile, 'change', () => this._syncSearchLayout());
    this._syncSearchLayout();

    this._build();
    getMenuFamilies().then((families) => {
      this._data = families;
      this._buildFamilies();
    }).catch((e) => {
      // Sin datos: el mega menú y el drawer quedan sin familias, sin promesa rechazada sin manejar (SD-14).
      console.error(e);
      this._data = [];
      this._buildFamilies();
    });
    // Listeners de documento y ventana: se sueltan al desconectar y vuelven al reconectar (base).
    this.listenWhileConnected(document, 'pointerdown', this._onDocPointer);
    this.listenWhileConnected(document, 'keydown', this._onKey);
    this.listenWhileConnected(window, 'scroll', () => this._syncCompact(), { passive: true });
  }

  connectedCallback() {
    super.connectedCallback();
    // El ResizeObserver se suelta al desconectar: vuelve a observar al reconectar (SD-14).
    this._areaObserver.observe(this._areaBody);
    this._areaObserver.observe(this._cards);
    this._syncCompact();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._areaObserver?.disconnect();
  }

  // Prueba 2026-12-22: al salir del tope, la barra se compacta. Vuelve al tamaño de Figma arriba del todo.
  _syncCompact() {
    // overlay="light" (páginas sin portada): la cápsula arranca blanca, como si ya se hubiera desplazado.
    const compact = window.scrollY > 0 || this.getAttribute('overlay') === 'light';
    if (compact === this.hasAttribute('data-chint-compact')) return;
    this.toggleAttribute('data-chint-compact', compact);
    if (this.hasAttribute('overlay')) this._syncTone();
  }

  update() {
    const home = this.getAttribute('home-href') || '/';
    this._home.setAttribute('href', home);
    this._drawerHome.setAttribute('href', home);
    this._syncCompact();
    this._syncTone();
  }

  // Prueba 2026-12-29 (overlay): barra translúcida flotando sobre la portada; ítems y botones en Tone On dark.
  _syncTone() {
    // Solo desde 1024 (Desktop): por debajo, la barra de siempre.
    // Al desplazar, la cápsula pasa a blanca y cambian solo los colores (logo azul, ítems oscuros, lupa celeste).
    const overlay = this.hasAttribute('overlay') && !!this._mq?.matches && (!this.hasAttribute('data-chint-compact') || this.hasAttribute('data-chint-open'));
    for (const item of this._menu.querySelectorAll('chint-menu-primary')) {
      if (overlay) item.setAttribute('tone', 'on-dark');
      else item.removeAttribute('tone');
    }
    for (const logo of this._home.querySelectorAll('chint-logo')) {
      if (overlay) logo.setAttribute('tone', 'on-dark');
      else logo.removeAttribute('tone');
    }
    // La lupa queda circular también al desplazar (solo cambia de color).
    const capsule = this.hasAttribute('overlay') && !!this._mq?.matches;
    this._searchButton.toggleAttribute('round', capsule);
    for (const b of [this._searchButton, this._menuButton]) {
      // En la cápsula (transparente o blanca) la lupa es un círculo con aro, sin fondo (2026-12-29).
      b.setAttribute('type', overlay || (capsule && b === this._searchButton) ? 'tertiary' : 'primary');
      if (overlay) b.setAttribute('tone', 'on-dark');
      else b.removeAttribute('tone');
    }
  }

  // ── API ──
  /** Abre el panel de búsqueda. Antes emite chint:search (cancelable): la página puede usar su propio buscador. */
  openSearch() {
    const ev = new CustomEvent('chint:search', { bubbles: true, composed: true, cancelable: true });
    if (!this.dispatchEvent(ev)) return;
    this.closeMega();
    this._searchPanel.hidden = false;
    this._searchButton.setAttribute('open', '');
    this._syncScrim();
    requestAnimationFrame(() => this._searchBar.focus());
  }
  closeSearch() {
    if (this._searchPanel.hidden) return;
    this._searchPanel.hidden = true;
    this._searchButton.removeAttribute('open');
    this._syncScrim();
    clearTimeout(this._inputTimer);
    clearTimeout(this._loadingTimer);
  }
  openMega() {
    if (!this._productsItem) return;
    this.closeSearch();
    // Las cards de la primera familia se arman la primera vez que se abre el mega menú, no en cada página (AP-12).
    if (this._data?.length && this._selected === undefined) this._selectFamily(0);
    this._mega.hidden = false;
    this._productsItem.setAttribute('open', '');
    this._syncScrim();
    requestAnimationFrame(() => this._syncAreaScroll());
  }
  closeMega() {
    this._mega.hidden = true;
    this._productsItem?.removeAttribute('open');
    this._syncScrim();
  }
  _syncScrim() {
    this._scrim.hidden = this._mega.hidden && this._searchPanel.hidden;
    // Overlay: con un panel abierto, la cápsula vuelve al aspecto de la portada aunque se haya desplazado (2026-12-29).
    const open = !this._scrim.hidden;
    if (open !== this.hasAttribute('data-chint-open')) {
      this.toggleAttribute('data-chint-open', open);
      if (this.hasAttribute('overlay')) this._syncTone();
    }
  }
  /** Degradé en los bordes del área de cards cuando todavía hay contenido arriba o abajo. Sin barra. */
  _syncAreaScroll() {
    const el = this._areaBody;
    if (!el) return;
    const slack = 8;
    el.toggleAttribute('data-more-below', el.scrollTop + el.clientHeight < el.scrollHeight - slack);
    el.toggleAttribute('data-more-above', el.scrollTop > slack);
  }
  openDrawer() {
    if (this._drawer.open) return;
    this._showLevel(0);
    this._drawer.showModal();
    this._menuButton.setAttribute('open', '');
  }
  closeDrawer() {
    if (this._drawer.open) this._drawer.close();
  }

  // ── Buscador ──
  _resultsHref(query) {
    return (this.getAttribute('results-href') || RESULTS_HREF).replace('{query}', encodeURIComponent(query));
  }

  _syncSearchLayout() {
    const mobile = this._mqMobile.matches;
    this._searchBar.setAttribute('layout', mobile ? 'compact' : 'horizontal');
    // Mobile: placeholder corto (descripción de search/bar).
    if (mobile) this._searchBar.setAttribute('placeholder', T.searchPlaceholderShort);
    else this._searchBar.removeAttribute('placeholder');
    this._suggestionSize = this._mq.matches ? 'md' : 'sm';
    for (const s of this._suggestions.children) s.setAttribute('size', this._suggestionSize);
  }

  _onSearchInput() {
    clearTimeout(this._inputTimer);
    this._inputTimer = setTimeout(() => this._runSearch(this._searchBar.value), INPUT_DELAY);
  }

  async _runSearch(value) {
    const query = value.trim();
    const run = (this._searchRun = (this._searchRun ?? 0) + 1);
    clearTimeout(this._loadingTimer);
    if (!query) {
      this._searchResults.hidden = true;
      this._suggestions.replaceChildren();
      this._noResults.textContent = '';
      return;
    }
    this._loadingTimer = setTimeout(() => {
      if (run !== this._searchRun) return;
      this._suggestions.replaceChildren(...Array.from({ length: SKELETON_ROWS }, () =>
        el('chint-search-suggestion', { size: this._suggestionSize, loading: true, divider: true, 'show-thumbnail': true, 'aria-hidden': 'true' })));
      this._suggestions.hidden = false;
      this._noResults.textContent = '';
      this._searchResults.hidden = false;
    }, LOADING_DELAY);
    let result;
    try {
      result = await searchProducts(query);
    } catch (err) {
      console.error(err);
      result = { query, total: 0, items: [] };
    }
    if (run !== this._searchRun) return;
    clearTimeout(this._loadingTimer);
    const productHref = this.getAttribute('product-href') || PRODUCT_HREF;
    this._suggestions.replaceChildren(...result.items.map((item) => {
      const s = el('chint-search-suggestion', { size: this._suggestionSize, divider: true, 'show-thumbnail': true, href: productHref.replace('{slug}', encodeURIComponent(item.slug)) }, item.title);
      if (item.meta) s.append(el('span', { slot: 'meta' }, item.meta));
      if (item.image) {
        // Si la imagen de la base no carga, queda placeholder/image.
        const img = el('img', { slot: 'image', src: item.image, alt: '', loading: 'lazy', decoding: 'async' });
        img.addEventListener('error', () => img.remove(), { once: true });
        s.append(img);
      }
      return s;
    }));
    // Sin resultados (flujo 406:1261 · 4): mensaje y sin enlace a la página de resultados.
    const empty = result.items.length === 0;
    this._noResults.textContent = empty ? T.noResults(query) : '';
    this._suggestions.hidden = false;
    this._searchAll.setAttribute('href', this._resultsHref(query));
    this._searchAll.textContent = T.searchAll(query);
    this._searchResults.hidden = empty;
  }

  /** ↑↓ recorren las sugerencias (foco real en cada link); ↑ desde la primera vuelve a la barra. */
  _onSearchKey(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = [...this._suggestions.querySelectorAll('chint-search-suggestion:not([loading])')];
    if (!items.length) return;
    const active = this.shadowRoot.activeElement;
    const i = items.indexOf(active);
    let next = null;
    if (active === this._searchBar) next = e.key === 'ArrowDown' ? items[0] : null;
    else if (i >= 0) next = e.key === 'ArrowDown' ? items[Math.min(i + 1, items.length - 1)] : (i === 0 ? this._searchBar : items[i - 1]);
    if (!next) return;
    e.preventDefault();
    next.focus();
  }

  // ── Construcción ──
  _isCurrent(a) {
    if (a.getAttribute('aria-current') === 'page') return true;
    // Solo links a otra ruta del mismo sitio: un ancla (#…) o la home no marcan la página actual.
    const href = a.getAttribute('href') || '';
    if (href.startsWith('#')) return false;
    const target = new URL(href, location.href);
    if (target.origin !== location.origin) return false;
    const path = target.pathname.replace(/\/$/, '');
    const here = location.pathname.replace(/\/$/, '');
    return path !== '' && (here === path || here.startsWith(`${path}/`));
  }

  _build() {
    const links = this._linksSlot.assignedElements().filter((a) => a.localName === 'a');
    this._menu.replaceChildren();
    this._level0.replaceChildren();
    this._productsItem = null;
    this._productsLink = null;
    for (const a of links) {
      const text = a.textContent.trim();
      const isProducts = a.dataset.chintMenu === 'products';
      const current = this._isCurrent(a);
      // Desktop: Productos es un botón que abre el mega menú; el resto, links.
      const item = el('chint-menu-primary', isProducts
        ? { submenu: true, 'aria-controls': this._ids.mega, current }
        : { href: a.getAttribute('href'), current }, text);
      if (isProducts) {
        this._productsItem = item;
        this._productsLink = a;
        item.addEventListener('click', () => (this._mega.hidden ? this.openMega() : this.closeMega()));
        // El panel está después de toda la barra en el DOM: con teclado se entra directo desde Productos.
        item.addEventListener('keydown', (e) => {
          const down = e.key === 'ArrowDown';
          if (!down && (e.key !== 'Tab' || e.shiftKey || this._mega.hidden)) return;
          if (this._mega.hidden) this.openMega();
          if (this._focusFamily(this._selected ?? 0)) e.preventDefault();
        });
      }
      this._menu.append(el('li', {}, item));
      // Mobile: Productos abre el Nivel 1.
      const mItem = el('chint-menu-primary', isProducts
        ? { device: 'mobile', submenu: true, current }
        : { device: 'mobile', href: a.getAttribute('href'), current }, text);
      if (isProducts) mItem.addEventListener('click', () => this._showLevel(1));
      this._level0.append(el('li', {}, mItem));
    }
    if (this._menuButton) this._syncTone();
    if (this._productsLink) {
      this._levelBar1.title.textContent = this._productsLink.textContent.trim();
      this._levelBar1.seeAll.setAttribute('href', this._productsLink.getAttribute('href'));
    }

    // Pie del drawer: CTA y texto legal (si no llegan, no se muestran).
    const cta = this._ctaSlot.assignedElements().find((a) => a.localName === 'a');
    this._cta.hidden = !cta;
    if (cta) {
      this._cta.setAttribute('href', cta.getAttribute('href'));
      this._cta.textContent = cta.textContent.trim();
    }
    const legal = this._legalSlot.assignedElements()[0];
    this._legal.hidden = !legal;
    this._legal.textContent = legal?.textContent.trim() ?? '';
  }

  _buildFamilies() {
    const data = this._data ?? [];
    this._families.replaceChildren(...data.map((fam, i) => {
      const item = el('chint-menu-family', { href: fam.href }, fam.name);
      const select = () => this._selectFamily(i);
      item.addEventListener('pointerenter', select);
      item.addEventListener('focusin', select);
      // Con mouse, el clic va a la familia. Con el dedo o el teclado no hay hover: el toque muestra sus subfamilias y
      // Enter entra al panel; a la familia se va con «Ver todo» (2026-12-30).
      let pointer = '';
      item.addEventListener('pointerdown', (e) => { pointer = e.pointerType; });
      item.addEventListener('click', (e) => {
        const type = e.detail === 0 ? '' : pointer;
        if (type === 'mouse' || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        select();
        if (!type) this._areaSeeAll.focus();
      });
      return el('li', {}, item);
    }));
    this._level1.replaceChildren(...data.map((fam, i) => {
      const item = el('chint-menu-family', { device: 'mobile' }, fam.name);
      item.addEventListener('click', () => {
        this._fillLevel2(i);
        this._showLevel(2);
      });
      return el('li', {}, item);
    }));
    this._selected = undefined;
    if (data.length && !this._mega.hidden) this._selectFamily(0);
  }

  _card(f, layout) {
    const card = el('chint-card-family', { href: f.href, layout, 'show-image': true, 'show-arrow': true }, f.name,
      el('span', { slot: 'detail' }, T.products(f.count)));
    // La imagen de la familia es la de su primer producto con imagen. Si esa URL no carga se quita y la card muestra
    // el placeholder (decisión 2026-12-09: sin búsqueda de otras fotos, que hacía lenta la primera carga).
    card.setAttribute('placeholder', '');
    if (f.image) {
      const img = el('img', { slot: 'image', src: f.image, alt: '', loading: 'lazy', decoding: 'async' });
      img.addEventListener('error', () => img.remove());
      card.append(img);
    }
    return card;
  }

  /** Prueba 2026-12-29 (pedido del equipo, sin Figma): fila de lista del mega menú. Miniatura size/thumbnail-sm,
   *  nombre y cantidad, flecha a la derecha; toda la fila es un link. Sin imagen: placeholder/image. */
  _row(f) {
    const thumb = el('span', { class: 'row-thumb', 'aria-hidden': 'true' });
    const ph = icon('placeholder-image');
    ph?.setAttribute('class', 'icon icon-md');
    if (f.image) {
      const img = el('img', { src: f.image, alt: '', loading: 'lazy', decoding: 'async' });
      img.addEventListener('error', () => img.replaceWith(...[ph].filter(Boolean)), { once: true });
      thumb.append(img);
    } else if (ph) thumb.append(ph);
    const arrow = icon('arrow-right');
    arrow?.setAttribute('class', 'icon icon-sm row-arrow');
    return el('a', { class: 'row', href: f.href }, thumb,
      el('span', { class: 'row-text' }, el('span', { class: 'row-name role-body-strong' }, f.name),
        el('span', { class: 'row-count role-body-sm' }, T.products(f.count))),
      ...[arrow].filter(Boolean));
  }

  _selectFamily(i) {
    if (this._selected === i) return;
    this._selected = i;
    const fam = this._data[i];
    [...this._families.children].forEach((li, j) => {
      li.firstElementChild.toggleAttribute('selected', j === i);
      li.firstElementChild.setAttribute('aria-expanded', String(j === i));
    });
    this._areaTitle.textContent = fam.name;
    this._areaSeeAll.setAttribute('href', fam.href);
    // Mega menú: lista en vez de cards (prueba 2026-12-29).
    this._cards.replaceChildren(...fam.families.map((f) => el('li', {}, this._row(f))));
    this._cards.parentElement.scrollTop = 0;
    this._syncAreaScroll();
  }

  // ── Teclado del mega menú ──
  /** El foco está en el panel de la familia (no en la lista de familias). */
  _inArea() { return this._areaBody.contains(this.shadowRoot.activeElement); }

  _focusFamily(i) {
    const item = this._families.children[i]?.firstElementChild;
    item?.focus();
    return Boolean(item);
  }

  /**
   * Lista de familias: ↑ ↓ recorren, → o Enter entran al panel. Panel: ↑ ↓ recorren, ← o Esc vuelven a la familia.
   * Tab sigue el orden que se ve: Productos → familias → panel → ítem siguiente de la barra.
   */
  _onMegaKey(e) {
    const active = this.shadowRoot.activeElement;
    const families = [...this._families.children].map((li) => li.firstElementChild);
    const panel = [this._areaSeeAll, ...this._cards.querySelectorAll('a')];
    const inArea = this._inArea();
    const items = inArea ? panel : families;
    const i = items.indexOf(active);
    if (i < 0) return;
    let next = null;
    if (e.key === 'ArrowDown') next = items[Math.min(i + 1, items.length - 1)];
    else if (e.key === 'ArrowUp') next = items[Math.max(i - 1, 0)];
    else if (e.key === 'ArrowRight' && !inArea) next = this._areaSeeAll;
    else if (e.key === 'ArrowLeft' && inArea) next = families[this._selected];
    else if (e.key === 'Tab' && e.shiftKey) {
      if (inArea && i === 0) next = families[this._selected];
      else if (!inArea && i === 0) next = this._productsItem;
    } else if (e.key === 'Tab' && inArea && i === items.length - 1) {
      next = this._productsItem.closest('li').nextElementSibling?.firstElementChild ?? this._searchButton;
    }
    if (!next) return;
    e.preventDefault();
    next.focus();
  }

  _fillLevel2(i) {
    const fam = this._data[i];
    this._levelBar2.title.textContent = fam.name;
    this._levelBar2.seeAll.setAttribute('href', fam.href);
    // Drawer Nivel 2: Layout Trailing (Figma 02 Mega menu · Mobile y Tablet · Nivel 2).
    this._level2.replaceChildren(...fam.families.map((f) => el('li', {}, this._card(f, 'trailing'))));
  }

  _levelBar(onBack) {
    const back = el('chint-button-icon', { type: 'secondary', size: 'sm', icon: 'chevron-left', 'aria-label': T.back });
    back.addEventListener('click', onBack);
    const title = el('p', { class: 'level-title role-body-xl-strong' });
    const seeAll = el('chint-button', { type: 'tertiary', size: 'md' }, T.seeAll);
    const bar = el('div', { class: 'level-bar' }, el('div', { class: 'level-back' }, back, title), seeAll);
    return { bar, back, title, seeAll };
  }

  _showLevel(n) {
    this._views.forEach((v, i) => (v.hidden = i !== n));
    this._footer.hidden = n !== 0;
    this._views[n].scrollTop = 0;
    // El foco va al botón Volver del nivel nuevo (o al primer ítem del Nivel 0).
    if (!this._drawer.open) return;
    const target = n === 0 ? this._level0.querySelector('chint-menu-primary') : (n === 1 ? this._levelBar1 : this._levelBar2).back;
    requestAnimationFrame(() => target?.focus());
  }
}

ChintNavbar.define('chint-navbar');
