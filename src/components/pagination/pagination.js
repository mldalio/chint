// <chint-pagination> · Figma: pagination (1119:3503). Ver README.md.
// Paginación de resultados: una fila de <chint-pagination-item> dentro de <nav aria-label="Paginación">.
// Dos modos:
// - Con `total`: el componente arma los ítems (Anterior, páginas, «…», Siguiente) a partir de `current` y `total`.
//   Con `href-template` cada ítem es un link; sin él, son botones y el cambio de página se avisa con chint:page.
// - Sin `total`: muestra los <chint-pagination-item> hijos tal como llegan (equivale a las instancias expuestas de Figma).
// En Mobile Prev/Next van sin texto (descripción de Figma: apagar «Show label»); se resuelve con media query.
import { ChintElement } from '../../base/chint-element.js';
import '../pagination-item/pagination-item.js';
import css from './pagination.css?inline';

const MOBILE = '(max-width: 767px)';

/** Páginas visibles: la primera, la última y la actual con sus vecinas (siblings a cada lado); null = «…». */
export function pageList(current, total, siblings = 1) {
  const keep = new Set([1, total, current]);
  for (let i = 1; i <= siblings; i++) keep.add(current - i).add(current + i);
  const pages = [];
  for (let p = 1; p <= total; p++) {
    if (keep.has(p)) pages.push(p);
    // Un hueco de una sola página muestra la página en lugar de «…».
    else if (keep.has(p - 1) && keep.has(p + 1)) pages.push(p);
    else if (pages.at(-1) !== null) pages.push(null);
  }
  return pages;
}

export class ChintPagination extends ChintElement {
  static styles = css;
  static observedAttributes = ['current', 'total', 'href-template', 'nav-label'];

  render() {
    this._nav = document.createElement('nav');
    this._list = document.createElement('div');
    this._list.className = 'list';
    this._slot = document.createElement('slot');
    this._nav.append(this._list);
    this.shadowRoot.append(this._nav);
    this._mq = window.matchMedia(MOBILE);
    // Al cruzar el breakpoint cambian las vecinas y el texto de Prev/Next: se vuelve a armar.
    this._onMq = () => this.update();
    this._list.addEventListener('click', (e) => this._onClick(e));
  }

  connectedCallback() {
    super.connectedCallback();
    this._mq.addEventListener('change', this._onMq);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._mq.removeEventListener('change', this._onMq);
  }

  get current() { return this._clamp(Number(this.getAttribute('current')) || 1); }
  set current(v) { this.setAttribute('current', String(v)); }
  get total() { return Math.max(0, Math.floor(Number(this.getAttribute('total')) || 0)); }

  _clamp(p) { return Math.min(Math.max(1, Math.floor(p)), Math.max(1, this.total)); }

  _href(page) {
    const t = this.getAttribute('href-template');
    return t ? t.replace('{page}', String(page)) : null;
  }

  update() {
    this._nav.setAttribute('aria-label', this.getAttribute('nav-label') || 'Paginación');
    if (!this.hasAttribute('total')) {
      // Modo manual: los ítems llegan como hijos.
      this._list.replaceChildren(this._slot);
      return;
    }
    const total = this.total;
    const current = this.current;
    const item = (type, page, label) => {
      const el = document.createElement('chint-pagination-item');
      el.setAttribute('type', type);
      if (page != null) {
        el.dataset.page = String(page);
        const href = this._href(page);
        if (href) el.setAttribute('href', href);
      }
      if (label != null) el.textContent = label;
      return el;
    };
    const items = [];
    if (total > 0) {
      const prev = item('prev', current - 1);
      prev.toggleAttribute('disabled', current <= 1);
      items.push(prev);
      // Mobile (2026-12-23): sin vecinas, para que la fila de ítems de 40 entre en 390.
      for (const p of pageList(current, total, this._mq.matches ? 0 : 1)) {
        if (p === null) items.push(item('ellipsis'));
        else {
          const el = item('page', p, String(p));
          el.toggleAttribute('current', p === current);
          items.push(el);
        }
      }
      const next = item('next', current + 1);
      next.toggleAttribute('disabled', current >= total);
      items.push(next);
    }
    this._list.replaceChildren(...items);
    this._syncLabels();
  }

  /** Prev/Next con texto en Desktop y Tablet; solo flecha en Mobile. */
  _syncLabels() {
    for (const el of this._list.querySelectorAll('chint-pagination-item[type="prev"], chint-pagination-item[type="next"]')) {
      el.toggleAttribute('show-label', !this._mq.matches);
    }
  }

  _onClick(e) {
    const el = e.target.closest?.('chint-pagination-item[data-page]');
    if (!el || el.hasAttribute('disabled') || el.hasAttribute('current')) return;
    const page = this._clamp(Number(el.dataset.page));
    if (page === this.current) return;
    const ev = new CustomEvent('chint:page', { bubbles: true, composed: true, cancelable: true, detail: { page } });
    if (!this.dispatchEvent(ev)) {
      e.preventDefault();
      return;
    }
    // Con links la página navega sola; con botones el componente avanza y deja el foco en el ítem actual,
    // salvo que quien escucha chint:page ya lo haya llevado a otro lugar (p. ej. a la grilla de resultados, AP-15).
    if (!el.hasAttribute('href')) {
      const keepFocus = this.matches(':focus-within');
      this.current = page;
      if (keepFocus) this._list.querySelector('chint-pagination-item[current]')?.focus();
    }
  }
}

ChintPagination.define('chint-pagination');
