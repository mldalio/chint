// <chint-product-page> · Figma: página 06 Ficha, sección «Ficha principal - Breakpoints» (513:2429). Ver README.md.
// Arma la ficha completa con los datos de src/data/productos.js: product/summary, tab/list con sus paneles
// (Especificaciones · Accesorios · Compatibilidad · Documentos) y section/related-products.
// El template del CMS imprime el slug (data-product) y el <h1> con el nombre (slot "title"); el resto lo trae el componente.
// navbar y footer no son parte de este componente: van en la página.
import { ChintElement } from '../../base/chint-element.js';
import { pageCss, skeleton, sk, setLoading } from '../../base/page.js';
import { getProductPage } from '../../data/productos.js';
import { bindFichaDownload, openFichaTecnica } from '../../data/ficha-tecnica.js';
import '../breadcrumbs/breadcrumbs.js';
import '../product-media/product-media.js';
import '../product-summary/product-summary.js';
import '../variant-selector/variant-selector.js';
import '../variant-option/variant-option.js';
import '../field-dropdown/field-dropdown.js';
import '../dropdown-option/dropdown-option.js';
import '../button/button.js';
import '../tab-list/tab-list.js';
import '../tab/tab.js';
import '../product-spec-group/product-spec-group.js';
import '../product-spec-row/product-spec-row.js';
import '../product-related-group/product-related-group.js';
import '../product-related-row/product-related-row.js';
import '../product-accessory-block/product-accessory-block.js';
import '../product-accessory-row/product-accessory-row.js';
import '../document-row/document-row.js';
import '../section-related-products/section-related-products.js';
import '../card-product/card-product.js';
import '../code-guide/code-guide.js';
import { explainCode } from '../../data/nomenclatura.js';
import '../tag-feature/tag-feature.js';
import '../stat-item/stat-item.js';
import css from './product-page.css?inline';

/**
 * Pestaña en la URL (?pestana=accesorios): se puede compartir o volver a una pestaña (2026-12-23).
 * La de por defecto no se escribe.
 */
const TAB_PARAM = 'pestana';
const TAB_SLUGS = { specs: 'especificaciones', accessories: 'accesorios', compatibility: 'compatibilidad', documents: 'documentos' };
/** Documentos: la pestaña se muestra con 2 archivos o más; con uno solo, ese archivo es «Generar ficha técnica» del resumen. */
const MIN_DOCUMENTS = 2;

// Textos de interfaz: los de Figma (ficha 06).
const T = {
  tabs: 'Ficha del producto',
  specs: 'Especificaciones',
  highlights: 'Especificaciones',
  accessories: 'Accesorios',
  compatibility: 'Compatibilidad',
  documents: 'Documentos',
  related: 'Productos relacionados',
  datasheet: 'Generar ficha técnica',
  seeMore: (n) => `Ver los ${n} productos de este grupo ↓`,
  seeMoreAccessories: (n) => `Ver los ${n} accesorios de este grupo ↓`,
  // Fila de serie en Compatibilidad (descripción de product/related-row en Figma).
  variants: (n) => `${n} variantes`,
  loading: 'Cargando producto…',
  error: 'No se pudo cargar el producto.',
  notFound: 'No encontramos este producto.',
};

/** Hasta 6 opciones cortas: variant/option; más: field/dropdown (descripción de variant/selector en Figma). */
const MAX_OPTIONS = 6;

// Imagen de la base que no carga (URL rota): se quita y el componente muestra placeholder/image.
const img = (attrs) => {
  const i = el('img', attrs);
  i.addEventListener('error', () => i.remove(), { once: true });
  return i;
};

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === true) n.setAttribute(k, '');
    else if (v != null && v !== false) n.setAttribute(k, v);
  }
  n.append(...children.filter((c) => c != null));
  return n;
};

export class ChintProductPage extends ChintElement {
  static styles = `${pageCss}\n${css}`;
  static observedAttributes = ['data-product', 'href-template'];

  render() {
    this._status = el('p', { class: 'status role-body', role: 'status' });
    this._root = el('div', { class: 'page' });
    // Esqueleto con el layout de la ficha: product/summary, pestañas y un grupo de especificaciones.
    this._skeleton = skeleton('div', 'page', sk.summary(),
      el('div', { class: 'tabs' }, sk.tabs(3)),
      el('div', { class: 'panel' }, el('div', { class: 'groups' }, sk.specGroup(6))));
    this.shadowRoot.append(this._status, this._skeleton, this._root);
    // «Cómo leer este SKU»: modal con el código partido en segmentos, abierto por el botón de información del resumen.
    this._guide = el('chint-code-guide');
    this.shadowRoot.append(this._guide);
    this._root.addEventListener('chint:code-info', (e) => this._guide.show(this._sku, e.detail.button, null));
    this._mobile = matchMedia('(max-width: 767px)');
    this.listenWhileConnected(this._mobile, 'change', () => this._sizeTabs());
    // Atrás y adelante entre variantes: la ficha sigue a la URL.
    this.listenWhileConnected(window, 'popstate', () => {
      const slug = this._slugFromLocation();
      if (slug && slug !== this.dataset.product) this.dataset.product = slug;
    });
  }

  update(name) {
    if (name && name !== 'data-product' && name !== 'href-template') return;
    // Al reconectarse con el mismo producto no se vuelve a armar: se conservan pestaña, foco y scroll (SD-07).
    const key = `${this.dataset.product}|${this.getAttribute('href-template')}`;
    if (!name && key === this._loadedKey) return;
    this._loadedKey = key;
    this._load();
  }

  /** URL de la ficha de otro producto. TODO (equipo): estructura de URL de la ficha (docs/urls.md). */
  _href(slug) {
    return (this.getAttribute('href-template') || '/productos/{slug}').replace('{slug}', encodeURIComponent(slug));
  }

  /** Slug que corresponde a la URL actual, según href-template (`?producto={slug}` o `/productos/{slug}`). */
  _slugFromLocation() {
    const template = this.getAttribute('href-template') || '/productos/{slug}';
    if (!template.includes('{slug}')) return null;
    const [before, after = ''] = template.split('{slug}');
    if (before.includes('?')) {
      const key = before.slice(before.indexOf('?') + 1).replace(/=$/, '');
      return new URLSearchParams(location.search).get(key);
    }
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = location.pathname.match(new RegExp(`^${esc(before)}([^/?#]+)${esc(after)}$`));
    return match ? decodeURIComponent(match[1]) : null;
  }

  /**
   * Cambia de variante en la misma página: actualiza la ficha y la URL, sin recargar.
   * replaceState (audit 2026-12-23): con teclado, cada flecha del grupo elige una variante; con pushState cada
   * flecha sumaba una entrada al historial. `axis` es el índice del atributo que se cambió: al rearmar la ficha,
   * el foco vuelve a su control (si no, quedaba en el <body> después de cada flecha).
   */
  _go(slug, axis) {
    if (!slug || slug === this.dataset.product) return;
    const url = this._href(slug);
    if (new URL(url, location.href).href !== location.href) history.replaceState({ chintProduct: slug }, '', url);
    this._refocus = axis;
    this.dataset.product = slug;
  }

  /** Devuelve el foco al control del atributo de variante que se acaba de cambiar. */
  _restoreFocus() {
    const axis = this._refocus;
    this._refocus = undefined;
    if (axis === undefined) return;
    const name = `chint-variant-${axis}`;
    const target = this._root.querySelector(`chint-variant-option[name="${name}"][selected]`)
      ?? this._root.querySelector(`chint-field-dropdown[name="${name}"]`);
    target?.focus({ preventScroll: true });
  }

  async _load() {
    const slug = this.dataset.product;
    const ticket = (this._ticket = Symbol());
    const first = this._root.childElementCount === 0;
    this.setAttribute('aria-busy', 'true');
    if (first) {
      this._status.textContent = T.loading;
      this._root.replaceChildren();
      setLoading(this._skeleton, this._status, true);
    }
    let page;
    try {
      page = slug ? await getProductPage(slug) : null;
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
    if (!page) {
      this._status.textContent = T.notFound;
      return;
    }
    this._status.textContent = '';
    this._root.replaceChildren();
    this._build(page);
    this._restoreFocus();
  }

  _build(page) {
    const { product: p } = page;
    this._sheet = page.sheet;
    const title = this.querySelector('[slot="title"]');
    if (title) title.textContent = p.sku;
    this._root.append(this._summary(page));

    // Pestañas: Especificaciones siempre; Accesorios (producto principal) y Compatibilidad (accesorio) según los datos;
    // Documentos si hay archivos. En un accesorio, Compatibilidad es la pestaña por defecto (Figma).
    const tabs = [{ id: 'specs', label: T.specs, panel: this._specsPanel(page) }];
    if (page.accessoriesCount) tabs.push({ id: 'accessories', label: T.accessories, count: page.accessoriesCount, panel: this._accessoriesPanel(page.accessories) });
    if (page.compatibleCount) tabs.push({ id: 'compatibility', label: T.compatibility, count: page.compatibleCount, panel: this._groupsPanel(page.compatible) });
    if (page.documents.length >= MIN_DOCUMENTS) tabs.push({ id: 'documents', label: T.documents, count: page.documents.length, panel: this._documentsPanel(page.documents) });
    const byDefault = page.compatibleCount && !page.accessoriesCount ? 'compatibility' : 'specs';
    const asked = Object.keys(TAB_SLUGS).find((id) => TAB_SLUGS[id] === new URLSearchParams(location.search).get(TAB_PARAM));
    const initial = tabs.some((t) => t.id === asked) ? asked : byDefault;

    const list = el('chint-tab-list', { 'aria-label': T.tabs });
    const panels = el('div', { class: 'panels' });
    this._tabs = tabs.map((t) => {
      const tab = el('chint-tab', { slot: 'tabs', active: t.id === initial, 'show-count': t.count != null }, t.label, t.count != null ? el('span', { slot: 'count' }, `(${t.count})`) : null);
      const panel = el('div', { class: 'panel', role: 'tabpanel', tabindex: '0', hidden: t.id !== initial }, t.panel);
      tab.ariaControlsElements = [panel];
      panel.ariaLabelledByElements = [tab];
      list.append(tab);
      panels.append(panel);
      return { tab, panel };
    });
    list.addEventListener('change', () => {
      for (const { tab, panel } of this._tabs) panel.hidden = tab !== list.selected;
      const id = tabs[this._tabs.findIndex((t) => t.tab === list.selected)]?.id;
      const q = new URLSearchParams(location.search);
      if (id && id !== byDefault) q.set(TAB_PARAM, TAB_SLUGS[id]);
      else q.delete(TAB_PARAM);
      const s = q.toString();
      history.replaceState(history.state, '', `${location.pathname}${s ? `?${s}` : ''}${location.hash}`);
    });
    this._sizeTabs();
    this._root.append(el('div', { class: 'tabs' }, list), panels);

    if (page.related.length) {
      const section = el('chint-section-related-products', { href: page.familyHref, 'show-link': Boolean(page.familyHref) }, el('h2', { slot: 'title' }, T.related));
      for (const r of page.related) section.append(this._card(r));
      this._root.append(section);
    }
  }

  _sizeTabs() {
    // tab Size lg (2026-12-18): la pestaña hace de título del panel, role/body-xl-strong (18 → 20); lo que no entra
    // se desplaza en tab/list.
    // 2026-12-28: md (role/body, 16) en Mobile, porque en lg dos pestañas ya no entraban en 390; lg desde 768.
    const size = this._mobile.matches ? 'md' : 'lg';
    for (const { tab } of this._tabs ?? []) tab.setAttribute('size', size);
  }

  _summary(page) {
    const { product: p } = page;
    this._sku = p.sku;
    const crumbs = el('chint-breadcrumbs', { slot: 'breadcrumbs' }, ...page.breadcrumbs.map((c) => (c.href ? el('a', { href: c.href }, c.label) : el('span', {}, c.label))));
    const summary = el('chint-product-summary', { 'show-copy-code': true, 'show-code-info': explainCode(p.sku) ? true : null },
      crumbs,
      // Foto del producto (siempre una, URL_Imagen): zoom, Ampliar y Compartir. Sin foto, placeholder del resumen.
      // La foto es lo más grande de la primera pantalla: se pide con prioridad alta.
      // Un producto nuevo sin foto también lleva product/media, para mostrar la etiqueta sobre el placeholder.
      p.image || p.isNew ? el('chint-product-media', { slot: 'image', 'share-title': p.sku },
        p.image ? img({ src: p.image, alt: p.sku, decoding: 'async', fetchpriority: 'high' }) : null,
        p.isNew ? el('chint-tag-feature', { slot: 'badge', tone: 'accent' }, 'Nuevo') : null) : null,
      p.category ? el('span', { slot: 'category' }, p.category) : null,
      // El <h1> del CMS pasa al resumen; sin él (demo), se muestra el SKU.
      el('slot', { name: 'title', slot: 'title' }, el('span', {}, p.sku)),
      p.description ? el('span', { slot: 'summary' }, p.description) : null,
      // Datos destacados (2026-12-23), debajo de las variantes: título y los 3 primeros atributos de la
      // familia, valor arriba y nombre abajo.
      page.highlights?.length ? el('h2', { slot: 'highlights-title' }, T.highlights) : null,
      ...(page.highlights ?? []).map((h) => el('chint-stat-item', { slot: 'highlights', 'regular-label': '' },
        el('span', { slot: 'value' }, h.value), el('span', { slot: 'label' }, h.label))),
      ...page.variants.map((axis, i) => this._variantSelector(axis, i)),
      this._datasheetButton(),
    );
    return summary;
  }

  _variantSelector(axis, i) {
    const name = `chint-variant-${i}`;
    const go = (slug) => this._go(slug, i);
    // Hasta 6 opciones: todas como variant/option, las combinaciones inexistentes en Unavailable (tachadas).
    // Con más de 6 se cuentan solo las válidas (decisión 2026-12-01): las no disponibles eran la mayoría y tapaban
    // las válidas. 6 válidas o menos: variant/option solo con las válidas; más: field/dropdown solo con las válidas.
    const valid = axis.options.filter((o) => !o.unavailable);
    // Ninguna opción elegible: el producto no tiene ese atributo. No se muestra, aunque haya tachadas
    // (decisión 2026-12-16). Una sola elegible: tampoco se muestran las tachadas.
    // Con más de una elegible y hasta 6 en total, las inexistentes siguen en Unavailable.
    if (!valid.length) return null;
    // Una sola elegible (2026-12-23): no hay nada que elegir, así que va como texto, «Atributo: Valor»,
    // sin variant/option.
    if (valid.length === 1) {
      return el('chint-variant-selector', { slot: 'variants', 'show-value': true },
        el('span', { slot: 'attribute' }, `${axis.label}:`),
        el('span', { slot: 'value' }, valid[0].label));
    }
    const shown = axis.options.length <= MAX_OPTIONS ? axis.options : valid;
    let control;
    if (shown.length <= MAX_OPTIONS) {
      control = shown.map((o) => {
        const opt = el('chint-variant-option', { slot: 'control', name, value: o.slug, selected: o.selected, unavailable: o.unavailable }, o.label);
        opt.addEventListener('change', () => { if (!o.selected) go(o.slug); });
        return opt;
      });
    } else {
      const dd = el('chint-field-dropdown', { slot: 'control', name, 'aria-label': axis.label },
        ...shown.map((o) => el('chint-dropdown-option', { slot: 'options', value: o.slug, selected: o.selected }, o.label)));
      dd.addEventListener('change', () => go(dd.value));
      control = [dd];
    }
    return el('chint-variant-selector', { slot: 'variants', 'show-value': Boolean(axis.value), 'show-control': true },
      el('span', { slot: 'attribute' }, `${axis.label}:`),
      ...control);
  }

  _specsPanel(page) {
    // Sin la fila SKU (2026-12-23): repetía el nombre (h1). Sigue en el PDF de la ficha técnica.
    const wrap = el('div', { class: 'groups' });
    for (const g of page.specGroups) {
      const rows = g.rows.filter((r) => r.key !== 'SKU');
      if (!rows.length) continue;
      wrap.append(el('chint-product-spec-group', { open: true },
        el('h2', { slot: 'title' }, g.title),
        ...rows.map((r) => el('chint-product-spec-row', { slot: 'rows' },
          el('span', { slot: 'label' }, r.label),
          r.help ? el('chint-tooltip', { slot: 'info' }, el('span', { slot: 'title' }, r.label), r.help) : null,
          el('span', { slot: 'value' }, r.value)))));
    }
    return wrap;
  }

  // Sin título propio (2026-12-18): repetía el nombre de la pestaña, que ya hace de título (tab Size lg).
  _groupsPanel(groups) {
    const wrap = el('div', { class: 'groups' });
    for (const g of groups) {
      const group = el('chint-product-related-group', { open: true },
        el('span', { slot: 'title' }, g.title),
        g.items.length > 3 ? el('span', { slot: 'see-more' }, T.seeMore(g.items.length)) : null,
        ...g.items.map((r) => el('chint-product-related-row', { href: this._href(r.slug), 'show-button': true },
          r.image ? img({ slot: 'image', src: r.image, alt: '', loading: 'lazy', decoding: 'async' }) : null,
          r.title ?? r.description ?? r.sku,
          el('span', { slot: 'detail' }, r.variants ? [r.code, T.variants(r.variants)].filter(Boolean).join(' · ') : r.sku),
          ...(r.tags ?? []).map((t) => el('chint-tag-feature', { slot: 'pills' }, t)))));
      wrap.append(group);
    }
    return wrap;
  }

  // Accesorios (2026-12-21): un bloque por accesorio, con una sola imagen y una fila por variante.
  _accessoriesPanel(groups) {
    const wrap = el('div', { class: 'groups' });
    for (const g of groups) {
      wrap.append(el('chint-product-related-group', { open: true, count: g.items.length },
        el('span', { slot: 'title' }, g.title),
        g.blocks.length > 3 ? el('span', { slot: 'see-more' }, T.seeMoreAccessories(g.blocks.length)) : null,
        ...g.blocks.map((b) => el('chint-product-accessory-block', {},
          b.image ? img({ slot: 'image', src: b.image, alt: '', loading: 'lazy', decoding: 'async' }) : null,
          el('span', { slot: 'title' }, b.title),
          ...b.rows.map((r) => el('chint-product-accessory-row', { href: this._href(r.slug), ...(r.image ? { image: r.image } : {}) },
            el('span', { slot: 'code' }, r.sku), r.label ?? r.description ?? ''))))));
    }
    return wrap;
  }

  _datasheetButton() {
    const btn = el('chint-button', { slot: 'actions', type: 'primary', size: 'lg', 'show-right-icon': true, 'right-icon': 'download' }, T.datasheet);
    btn.addEventListener('click', () => { if (this._sheet) openFichaTecnica(this._sheet); });
    return btn;
  }

  _documentsPanel(docs) {
    return el('div', { class: 'groups' },
      el('div', { class: 'documents' }, ...docs.map((d) => {
        const row = el('chint-document-row', d.generated ? { icon: 'datasheet', generate: '' } : { href: d.href, target: '_blank', icon: 'datasheet' }, d.title, el('span', { slot: 'meta' }, d.format.toUpperCase()));
        if (d.generated) bindFichaDownload(row, this._sheet);
        return row;
      })));
  }

  _card(r) {
    return el('chint-card-product', { href: this._href(r.slug), 'show-copy-code': true },
      r.image ? img({ slot: 'image', src: r.image, alt: '', loading: 'lazy', decoding: 'async' }) : null,
      ...r.pills.map((p) => el('chint-tag-feature', { slot: 'pills' }, p)),
      r.isNew ? el('chint-tag-feature', { slot: 'badge', tone: 'accent' }, 'Nuevo') : null,
      r.sku,
      r.description ? el('span', { slot: 'description' }, r.description) : null);
  }
}

ChintProductPage.define('chint-product-page');
