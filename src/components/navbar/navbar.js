// <chint-navbar> · Figma: navbar (395:147) y 02 Mega menu (648:374). Ver README.md.
// <header> con <nav aria-label="Principal">.
// - Desktop (≥ 1024): logo lg, ítems menu/primary y botón de búsqueda. El ítem marcado con
//   data-chint-menu="products" abre el mega menú: columna de familias (menu/family) y cards de
//   subfamilia (card/family sm, Layout Leading) sobre un área color/bg/subtle a sangre.
// - Mobile y Tablet (< 1024): logo md, buscar y hamburguesa. El menú es un <dialog> a pantalla completa
//   con tres niveles: ítems (Nivel 0), familias (Nivel 1) y subfamilias (Nivel 2).
// Los links del menú llegan como <a slot="links"> desde el HTML (indexables); las familias salen de src/data/.
import { ChintElement } from '../../base/chint-element.js';
import { getMenuFamilies } from '../../data/familias.js';
import '../logo/logo.js';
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
};

let uid = 0;

export class ChintNavbar extends ChintElement {
  static styles = css;
  static observedAttributes = ['home-href'];

  render() {
    const id = `chint-navbar-${++uid}`;
    this._ids = { mega: `${id}-mega`, drawer: `${id}-drawer` };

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
    const search = el('chint-button-icon', { class: 'search', type: 'primary', size: 'md', icon: 'search', 'aria-label': T.search });
    search.addEventListener('click', () => this.dispatchEvent(new CustomEvent('chint:search', { bubbles: true, composed: true })));
    this._menuButton = el('chint-button-icon', { class: 'menu-button', type: 'secondary', size: 'md', icon: 'menu', 'aria-label': T.openMenu });
    this._menuButton.addEventListener('click', () => this.openDrawer());
    const actions = el('div', { class: 'actions' }, search, this._menuButton);
    const container = el('div', { class: 'container' }, this._home, el('div', { class: 'end' }, nav, actions));

    // ── Mega menú (Desktop) ──
    this._families = el('ul', { class: 'families', role: 'list' });
    this._areaTitle = el('p', { class: 'area-title role-body-xl-strong' });
    this._areaSeeAll = el('chint-button', { type: 'tertiary', size: 'md' }, T.seeAll);
    this._cards = el('ul', { class: 'cards', role: 'list' });
    const area = el('div', { class: 'area' }, el('div', { class: 'area-head' }, this._areaTitle, this._areaSeeAll), this._cards);
    this._mega = el('div', { class: 'mega', id: this._ids.mega, part: 'mega', hidden: true },
      el('div', { class: 'mega-inner' }, this._families, area));

    const header = el('header', { class: 'bar', part: 'bar' }, container, this._mega);

    // ── Drawer (Mobile y Tablet) ──
    this._drawer = el('dialog', { class: 'drawer', id: this._ids.drawer, 'aria-label': T.nav, part: 'drawer' });
    const close = el('chint-button-icon', { type: 'secondary', size: 'md', icon: 'x', 'aria-label': T.closeMenu });
    close.addEventListener('click', () => this.closeDrawer());
    const drawerSearch = el('chint-button-icon', { type: 'primary', size: 'md', icon: 'search', 'aria-label': T.search });
    drawerSearch.addEventListener('click', () => {
      this.closeDrawer();
      this.dispatchEvent(new CustomEvent('chint:search', { bubbles: true, composed: true }));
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

    // Cierre del mega menú: Esc, clic afuera o foco que sale del navbar.
    this._onDocPointer = (e) => { if (!e.composedPath().includes(this)) this.closeMega(); };
    this._onKey = (e) => {
      if (e.key === 'Escape' && !this._mega.hidden) {
        this.closeMega();
        this._productsItem?.focus();
      }
    };
    this.addEventListener('focusout', (e) => {
      if (!this._mega.hidden && e.relatedTarget && !e.composedPath().includes(e.relatedTarget) && !this.contains(e.relatedTarget) && !this.shadowRoot.contains(e.relatedTarget)) this.closeMega();
    });
    // Al pasar a Desktop se cierra el drawer; al pasar a Mobile, el mega menú.
    this._mq = window.matchMedia('(min-width: 1024px)');
    this._mq.addEventListener('change', () => { this.closeDrawer(); this.closeMega(); });

    this._build();
    getMenuFamilies().then((families) => {
      this._data = families;
      this._buildFamilies();
    });
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('pointerdown', this._onDocPointer);
    document.addEventListener('keydown', this._onKey);
  }

  disconnectedCallback() {
    document.removeEventListener('pointerdown', this._onDocPointer);
    document.removeEventListener('keydown', this._onKey);
  }

  update() {
    const home = this.getAttribute('home-href') || '/';
    this._home.setAttribute('href', home);
    this._drawerHome.setAttribute('href', home);
  }

  // ── API ──
  openMega() {
    if (!this._productsItem) return;
    this._mega.hidden = false;
    this._productsItem.setAttribute('open', '');
  }
  closeMega() {
    this._mega.hidden = true;
    this._productsItem?.removeAttribute('open');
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
      }
      this._menu.append(el('li', {}, item));
      // Mobile: Productos abre el Nivel 1.
      const mItem = el('chint-menu-primary', isProducts
        ? { device: 'mobile', submenu: true, current }
        : { device: 'mobile', href: a.getAttribute('href'), current }, text);
      if (isProducts) mItem.addEventListener('click', () => this._showLevel(1));
      this._level0.append(el('li', {}, mItem));
    }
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
    if (data.length) this._selectFamily(0);
  }

  _card(f, layout) {
    const card = el('chint-card-family', { href: f.href, layout, 'show-image': true, 'show-arrow': true }, f.name,
      el('span', { slot: 'detail' }, T.products(f.count)));
    if (f.image) {
      // Si la imagen de la base no carga, se quita y la card queda sin recuadro (como sin dato).
      const img = el('img', { slot: 'image', src: f.image, alt: '', loading: 'lazy', decoding: 'async' });
      img.addEventListener('error', () => img.remove(), { once: true });
      card.append(img);
    }
    return card;
  }

  _selectFamily(i) {
    if (this._selected === i) return;
    this._selected = i;
    const fam = this._data[i];
    [...this._families.children].forEach((li, j) => li.firstElementChild.toggleAttribute('selected', j === i));
    this._areaTitle.textContent = fam.name;
    this._areaSeeAll.setAttribute('href', fam.href);
    // Mega menú: Layout Leading (Figma 02 Mega menu · Desktop).
    this._cards.replaceChildren(...fam.families.map((f) => el('li', {}, this._card(f, 'leading'))));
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
