// <chint-filter-group> · Figma: filter/group (1174:3446). Ver README.md.
// Grupo de filtros: <chint-filter-group-header> (disparador) y el slot "options" con <chint-filter-option>.
// En Figma, para cerrarlo se pone el encabezado en Collapsed y se apaga Show options: en código las dos
// cosas son un solo atributo, open. Show divider: línea debajo del grupo (apagarla en el último).
// Type: divider (por defecto, dentro de filter/panel) o box (cada grupo en su caja, como la columna de filtros
// de 04 Productos y el panel de filtros en Mobile).
import { ChintElement } from '../../base/chint-element.js';
import { disclosure } from '../../base/disclosure.js';
import { filterOptions, SEARCH_MIN_OPTIONS } from '../../base/option-search.js';
import '../filter-group-header/filter-group-header.js';
import '../button/button.js';
import '../search-bar/search-bar.js';
import css from './filter-group.css?inline';

export class ChintFilterGroup extends ChintElement {
  static styles = css;
  static observedAttributes = ['open', 'show-divider', 'type', 'max-options', 'show-search', 'icon', 'title-icon', 'title-icon-type'];

  render() {
    const header = (this._header = document.createElement('chint-filter-group-header'));
    header.setAttribute('part', 'header');
    const titleSlot = (this._titleSlot = document.createElement('slot'));
    titleSlot.name = 'title';
    header.append(titleSlot);

    const options = (this._options = document.createElement('div'));
    options.className = 'options';
    options.setAttribute('part', 'options');
    const optionsSlot = (this._optionsSlot = document.createElement('slot'));
    optionsSlot.name = 'options';
    options.append(optionsSlot);

    // «Ver más (n)» / «Ver menos»: button Tertiary, solo cuando hay más opciones que `max-options` (Figma 1220:5111).
    const more = (this._more = document.createElement('chint-button'));
    more.setAttribute('type', 'tertiary');
    more.className = 'more';
    more.setAttribute('part', 'more');
    more.hidden = true;
    const moreLabel = (this._moreLabel = document.createElement('slot'));
    moreLabel.name = 'more';
    moreLabel.textContent = 'Ver más';
    const lessLabel = (this._lessLabel = document.createElement('slot'));
    lessLabel.name = 'less';
    lessLabel.textContent = 'Ver menos';
    const moreCount = (this._moreCount = document.createElement('span'));
    more.append(moreLabel, lessLabel, moreCount);
    more.addEventListener('click', () => {
      // Scroll al desplegar (2026-12-23): con muchas opciones (por ejemplo, 150 corrientes) la columna crecía sin
      // fin. Desplegada, la lista mide lo mismo que plegada más media opción (para que se note que sigue) y se
      // desplaza adentro. El alto se mide antes de abrir: sale del layout, no de un valor escrito a mano.
      if (!this._expanded) {
        const first = this._optionsSlot.assignedElements({ flatten: true }).find((o) => !o.hidden && !o.hasAttribute('data-chint-more-hidden'));
        const extra = first ? first.getBoundingClientRect().height / 2 : 0;
        this._options.style.setProperty('--_scroll-max', `${this._options.getBoundingClientRect().height + extra}px`);
      }
      this._expanded = !this._expanded;
      this._options.scrollTop = 0;
      this.update();
    });

    // show-search (2026-12-23): buscador arriba de las opciones cuando hay más de las que entran antes de
    // «Ver más» (SEARCH_MIN_OPTIONS). search/bar Size=sm Compact; filtra en el lugar y, con texto, muestra todas las
    // coincidencias (sin el tope de max-options).
    this._query = '';
    const search = (this._search = document.createElement('chint-search-bar'));
    search.setAttribute('size', 'sm');
    search.setAttribute('layout', 'compact');
    search.className = 'search';
    search.hidden = true;
    search.addEventListener('input', () => {
      this._query = search.value;
      this._limit();
    });
    // Enter no envía nada: el filtro ya se aplicó al escribir.
    search.addEventListener('chint:search-submit', (e) => { e.preventDefault(); e.stopPropagation(); });
    // Sin coincidencias: aviso en una región que siempre está (DESIGN.md §9) y solo cambia su texto.
    const empty = (this._empty = document.createElement('p'));
    empty.className = 'empty role-body-sm';
    empty.setAttribute('role', 'status');

    // Panel del disclosure: buscador, aviso, opciones y «Ver más». Cerrado, se oculta todo junto.
    const panel = (this._panel = document.createElement('div'));
    panel.className = 'panel';
    panel.append(search, empty, options, more);

    const divider = (this._divider = document.createElement('span'));
    divider.className = 'divider';
    this.shadowRoot.append(header, panel, divider);
    this._expanded = false;
    // Lo elegido sigue a la vista con la lista plegada: se vuelve a calcular cuando cambia `selected` de una opción.
    this._observer = new MutationObserver(() => this._limit());
    this._observer.observe(this, { attributes: true, attributeFilter: ['selected', 'hidden'], subtree: true });

    // El header arma su <button> al conectarse: se conecta acá mismo, al agregarlo al Shadow DOM.
    this._disclosure = disclosure(header.trigger, panel, (open) => {
      this.open = open;
      this.dispatchEvent(new CustomEvent('toggle', { detail: { open } }));
    });
    titleSlot.addEventListener('slotchange', () => this.update());
    optionsSlot.addEventListener('slotchange', () => this.update());
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }

  update() {
    const open = this.open;
    this._header.open = open;
    // icon="plus": + y − en el encabezado en lugar de la flecha (exploración 2026-12-29).
    // title-icon y title-icon-type: ícono delante del título.
    for (const a of ['icon', 'title-icon', 'title-icon-type']) {
      if (this.hasAttribute(a)) this._header.setAttribute(a, this.getAttribute(a));
      else this._header.removeAttribute(a);
    }
    this._disclosure.set(open);
    // Type=Box: cada grupo en su caja, sin divisor.
    const box = this.enumAttr('type', ['divider', 'box'], 'divider') === 'box';
    this._divider.hidden = box || !this.hasAttribute('show-divider');

    // Las opciones forman un grupo con nombre (el título): radiogroup si son de selección única.
    const title = this._titleSlot.assignedNodes({ flatten: true }).map((n) => n.textContent).join('').trim();
    const opts = this._optionsSlot.assignedElements({ flatten: true });
    const single = opts.length > 0 && opts.every((o) => o.single);
    // Opciones que son links (None con href): lista de navegación.
    const links = opts.length > 0 && opts.every((o) => o.passive);
    if (links) for (const o of opts) if (!o.hasAttribute('role')) o.setAttribute('role', 'listitem');
    this._options.setAttribute('role', links ? 'list' : single ? 'radiogroup' : 'group');
    if (title) this._options.setAttribute('aria-label', title);
    else this._options.removeAttribute('aria-label');
    // Buscador: «Buscar en Corriente».
    const searchLabel = title ? `Buscar en ${title}` : 'Buscar opciones';
    this._search.setAttribute('placeholder', searchLabel);
    this._search.setAttribute('aria-label', searchLabel);
    this._limit();
  }

  /**
   * Máximo de opciones visibles (Figma 1220:5111: 8 + «Ver más (n)»). Sin `max-options`, o con menos opciones que el
   * máximo, se ven todas. Con más: se ven las primeras `max-options` más las elegidas que quedan debajo (sin
   * reordenar: cada opción mantiene su lugar) y el botón despliega el resto en el mismo lugar. Las opciones ya vienen
   * ordenadas de menor a mayor desde `src/data/`.
   */
  _limit() {
    // Las opciones ocultas (sin resultados, `hidden`) no cuentan para el máximo ni para «Ver más (n)».
    const all = this._optionsSlot.assignedElements({ flatten: true });
    for (const o of all) if (o.hidden) o.toggleAttribute('data-chint-more-hidden', false);
    const opts = all.filter((o) => !o.hidden);
    const hide = (o, on) => o.toggleAttribute('data-chint-more-hidden', on);

    // Buscador: solo con show-search y muchas opciones. Con texto, se ven todas las que coinciden (y las elegidas).
    const searchable = this.hasAttribute('show-search') && opts.length >= SEARCH_MIN_OPTIONS;
    this._search.hidden = !searchable;
    const query = searchable ? this._query.trim() : '';
    const matches = filterOptions(all, query);
    const emptyText = query && !matches ? `No hay opciones con «${query}».` : '';
    if (this._empty.textContent !== emptyText) this._empty.textContent = emptyText;
    this._options.removeAttribute('data-scroll');
    if (query) {
      for (const o of opts) {
        o.style.removeProperty('order');
        hide(o, false);
      }
      this._more.hidden = true;
      return;
    }

    const max = Number.parseInt(this.getAttribute('max-options'), 10);
    const limited = max > 0 && opts.length > max;
    if (!limited) {
      for (const o of opts) {
        o.style.removeProperty('order');
        hide(o, false);
      }
      this._more.hidden = true;
      return;
    }
    // Cada opción queda en su lugar (2026-12-23: que la elegida subiera desorientaba). Se ven las primeras
    // `max-options` y, además, las elegidas que están más abajo, en su posición.
    let hidden = 0;
    opts.forEach((o, i) => {
      o.style.removeProperty('order');
      const folded = i >= max && !o.hasAttribute('selected');
      if (folded) hidden += 1;
      hide(o, !this._expanded && folded);
    });
    this._more.hidden = !this.open || hidden <= 0;
    this._options.toggleAttribute('data-scroll', this._expanded && hidden > 0);
    this._more.setAttribute('aria-expanded', String(this._expanded));
    this._moreLabel.hidden = this._expanded;
    this._lessLabel.hidden = !this._expanded;
    this._moreCount.textContent = this._expanded ? '' : ` (${hidden})`;
  }
}

ChintFilterGroup.define('chint-filter-group');
