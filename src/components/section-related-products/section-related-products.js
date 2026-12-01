// <chint-section-related-products> · Figma: section/related-products (1311:14102). Ver README.md.
// Sección «Productos relacionados» de la ficha: section/heading, carrusel de card/product con carousel/arrow a los lados
// y paginación con carousel/dot. Size de Figma (Desktop · Desktop XL · Tablet · Mobile) no es atributo: media queries.
// Cards por página: 5 (Desktop), 3 (Tablet), 1 (Mobile). El carrusel es un contenedor con scroll horizontal y
// scroll-snap: también se mueve con el dedo, la rueda o el teclado.
import { ChintElement } from '../../base/chint-element.js';
import '../section-heading/section-heading.js';
import '../carousel-arrow/carousel-arrow.js';
import '../carousel-dot/carousel-dot.js';
import css from './section-related-products.css?inline';

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...children);
  return n;
};

export class ChintSectionRelatedProducts extends ChintElement {
  static styles = css;
  static observedAttributes = ['href', 'target', 'show-link'];

  render() {
    const titleSlot = el('slot', { name: 'title', slot: 'title' });
    const linkSlot = el('slot', { name: 'link', slot: 'link' }, 'Ver todos');
    this._heading = el('chint-section-heading', { part: 'heading' }, titleSlot, linkSlot);

    this._prev = el('chint-carousel-arrow', { direction: 'previous', class: 'arrow' });
    this._next = el('chint-carousel-arrow', { direction: 'next', class: 'arrow' });
    this._cardsSlot = el('slot');
    this._track = el('div', { class: 'track', part: 'track', role: 'list' }, this._cardsSlot);
    const carousel = el('div', { class: 'carousel' }, this._prev, this._track, this._next);
    this._dots = el('div', { class: 'dots' });
    const inner = el('div', { class: 'inner' }, this._heading, carousel, this._dots);
    this.shadowRoot.append(inner);

    this._prev.addEventListener('click', () => this._go(this._page - 1));
    this._next.addEventListener('click', () => this._go(this._page + 1));
    this._track.addEventListener('scroll', () => {
      cancelAnimationFrame(this._raf);
      this._raf = requestAnimationFrame(() => this._sync());
    }, { passive: true });
    this._cardsSlot.addEventListener('slotchange', () => this._layout());
    new ResizeObserver(() => this._layout()).observe(this._track);
    this._page = 0;
  }

  update() {
    for (const a of ['href', 'target']) {
      const v = this.getAttribute(a);
      if (v) this._heading.setAttribute(a, v);
      else this._heading.removeAttribute(a);
    }
    this._heading.toggleAttribute('show-link', this.hasAttribute('show-link'));
  }

  get _cards() {
    return this._cardsSlot.assignedElements({ flatten: true });
  }

  /** Cards por página: la cantidad de columnas que define el CSS (--per-page) según el ancho. */
  get _perPage() {
    return Number(getComputedStyle(this._track).getPropertyValue('--per-page')) || 1;
  }

  _layout() {
    const cards = this._cards;
    for (const c of cards) if (!c.hasAttribute('role')) c.setAttribute('role', 'listitem');
    const pages = Math.max(1, Math.ceil(cards.length / this._perPage));
    if (pages !== this._dots.childElementCount) {
      this._dots.replaceChildren(...Array.from({ length: pages }, (_, i) => {
        const dot = el('chint-carousel-dot', { 'aria-label': `Página ${i + 1}` });
        dot.addEventListener('click', () => this._go(i));
        return dot;
      }));
    }
    const single = pages < 2;
    this._dots.hidden = single;
    this._prev.hidden = single;
    this._next.hidden = single;
    this._sync();
  }

  _go(page) {
    const pages = this._dots.childElementCount;
    const p = Math.min(Math.max(page, 0), pages - 1);
    const first = this._cards[p * this._perPage];
    if (!first) return;
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._track.scrollTo({ left: this._pos(first) - this._pos(this._cards[0]), behavior: smooth ? 'smooth' : 'auto' });
  }

  /** Posición de una card dentro del contenido desplazable del carrusel. */
  _pos(card) {
    return card.getBoundingClientRect().left - this._track.getBoundingClientRect().left + this._track.scrollLeft;
  }

  /** Página visible según el scroll: actualiza puntos y flechas. */
  _sync() {
    const cards = this._cards;
    const pages = this._dots.childElementCount;
    if (!cards.length) return;
    const start = this._track.scrollLeft + this._pos(cards[0]);
    let index = cards.findIndex((c) => this._pos(c) + c.offsetWidth / 2 > start);
    if (index < 0) index = cards.length - 1;
    const atEnd = this._track.scrollLeft + this._track.clientWidth >= this._track.scrollWidth - 1;
    this._page = atEnd ? pages - 1 : Math.min(Math.floor(index / this._perPage), pages - 1);
    [...this._dots.children].forEach((d, i) => d.toggleAttribute('active', i === this._page));
    this._prev.toggleAttribute('disabled', this._page === 0);
    this._next.toggleAttribute('disabled', this._page === pages - 1);
  }
}

ChintSectionRelatedProducts.define('chint-section-related-products');
