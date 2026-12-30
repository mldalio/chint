// <chint-section-related-products> · Figma: section/related-products (1311:14102). Ver README.md.
// Sección «Productos relacionados» de la ficha: section/heading, carrusel de card/product y paginación con carousel/dot.
// Flechas (2026-12-18): dos button/icon Primary md juntos, abajo a la derecha (controls="bottom", por defecto, en la fila
// de los puntos) o arriba a la derecha en lugar del link (controls="top", Destacados de 01 Home). Reemplazan a
// carousel/arrow a los lados y a las flechas con hover de `bleed`. Size de Figma (Desktop · Desktop XL · Tablet · Mobile) no es atributo: media queries.
// Cards por página: 5 (Desktop), 3 (Tablet), 1 (Mobile). El carrusel es un contenedor con scroll horizontal y
// scroll-snap: también se mueve con el dedo, la rueda o el teclado.
import { ChintElement } from '../../base/chint-element.js';
import '../section-heading/section-heading.js';
import '../button-icon/button-icon.js';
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
  static observedAttributes = ['href', 'target', 'show-link', 'bleed', 'controls', 'size', 'autoplay', 'max-dots'];

  render() {
    const titleSlot = el('slot', { name: 'title', slot: 'title' });
    const linkSlot = el('slot', { name: 'link', slot: 'link' }, 'Ver todos');
    this._heading = el('chint-section-heading', { part: 'heading' }, titleSlot, linkSlot);

    // button/icon Primary md (el del buscador del navbar). TODO (diseño): sin nodo en Figma para esta ubicación.
    this._prev = el('chint-button-icon', { type: 'primary', size: 'md', icon: 'arrow-left', 'aria-label': 'Anterior' });
    this._next = el('chint-button-icon', { type: 'primary', size: 'md', icon: 'arrow-right', 'aria-label': 'Siguiente' });
    this._controls = el('div', { class: 'controls', part: 'controls' }, this._prev, this._next);
    this._cardsSlot = el('slot');
    this._track = el('div', { class: 'track', part: 'track', role: 'list' }, this._cardsSlot);
    const carousel = el('div', { class: 'carousel' }, this._track);
    this._dots = el('div', { class: 'dots' });
    // slot header: la página puede traer su propio section/heading (con su enlace); si no, se arma acá con title y link.
    this._header = el('div', { class: 'header', part: 'header' }, el('slot', { name: 'header' }, this._heading));
    this._footer = el('div', { class: 'footer' }, this._dots);
    const inner = el('div', { class: 'inner' }, this._header, carousel, this._footer);
    this.shadowRoot.append(inner);

    this._prev.addEventListener('click', () => this._arrow(-1));
    this._next.addEventListener('click', () => this._arrow(1));
    this._track.addEventListener('scroll', () => {
      cancelAnimationFrame(this._raf);
      this._raf = requestAnimationFrame(() => this._sync());
    }, { passive: true });
    this._cardsSlot.addEventListener('slotchange', () => this._layout());
    new ResizeObserver(() => this._layout()).observe(this._track);
    this._page = 0;
    // Autoplay (pedido 2026-12-21, Destacados de 01 Home): se pausa con hover, foco o pestaña oculta.
    this.addEventListener('pointerenter', () => { this._autoplayPaused = true; });
    this.addEventListener('pointerleave', () => { this._autoplayPaused = false; });
    this.addEventListener('focusin', () => { this._autoplayPaused = true; });
    this.addEventListener('focusout', (e) => { if (!this.contains(e.relatedTarget)) this._autoplayPaused = false; });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._stopAutoplay();
  }

  update(name) {
    for (const a of ['href', 'target']) {
      const v = this.getAttribute(a);
      if (v) this._heading.setAttribute(a, v);
      else this._heading.removeAttribute(a);
    }
    this._heading.toggleAttribute('show-link', this.hasAttribute('show-link'));
    const size = this.getAttribute('size');
    if (size) this._heading.setAttribute('size', size);
    else this._heading.removeAttribute('size');
    // controls: top (junto al título) · bottom (por defecto, a la derecha de los puntos).
    const top = this.getAttribute('controls') === 'top';
    (top ? this._header : this._footer).append(this._controls);
    if (name === 'max-dots') this._layout();
    if (!name || name === 'autoplay') {
      this._stopAutoplay();
      this._syncAutoplay();
    }
  }

  get _cards() {
    return this._cardsSlot.assignedElements({ flatten: true });
  }

  /** Cards por página: la cantidad de columnas que define el CSS (--per-page) según el ancho. Se lee en _layout (al
      cambiar el tamaño o las cards) y se guarda: _sync corre en cada scroll (AP-13). */
  get _perPage() {
    return this._perPageCache ??= Number(getComputedStyle(this._track).getPropertyValue('--per-page')) || 1;
  }

  _layout() {
    const cards = this._cards;
    this._perPageCache = undefined;
    this._step = 0;
    for (const c of cards) if (!c.hasAttribute('role')) c.setAttribute('role', 'listitem');
    let pages = Math.max(1, Math.ceil(cards.length / this._perPage));
    // max-dots: con más páginas que puntos, cada punto marca un tramo del recorrido (inicio, medio, final).
    const max = Number(this.getAttribute('max-dots')) || 0;
    this._capped = max > 1 && pages > max;
    if (this._capped) pages = max;
    if (pages !== this._dots.childElementCount) {
      this._dots.replaceChildren(...Array.from({ length: pages }, (_, i) => {
        const dot = el('chint-carousel-dot', { 'aria-label': `Página ${i + 1}` });
        dot.addEventListener('click', () => this._go(i));
        return dot;
      }));
    }
    const single = pages < 2;
    this._dots.hidden = single;
    this._controls.hidden = single;
    this._footer.hidden = single;
    this._sync();
    this._syncAutoplay();
  }

  /** Flechas: una página; con max-dots, las cards enteras que se ven (sin saltear ninguna). */
  _arrow(dir) {
    if (!this._capped) { this._go(this._page + dir); return; }
    if (!this._step) return;
    const visible = Math.max(1, Math.floor(this._track.clientWidth / this._step));
    this._track.scrollBy({ left: dir * visible * this._step, behavior: this._behavior() });
  }

  _behavior() { return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; }

  _go(page) {
    const pages = this._dots.childElementCount;
    const p = Math.min(Math.max(page, 0), pages - 1);
    if (this._capped) {
      this._track.scrollTo({ left: (p / (pages - 1)) * (this._track.scrollWidth - this._track.clientWidth), behavior: this._behavior() });
      return;
    }
    const first = this._cards[p * this._perPage];
    if (!first) return;
    this._track.scrollTo({ left: this._pos(first) - this._pos(this._cards[0]), behavior: this._behavior() });
  }

  /** Posición de una card dentro del contenido desplazable del carrusel. */
  _pos(card) {
    return card.getBoundingClientRect().left - this._track.getBoundingClientRect().left + this._track.scrollLeft;
  }

  /** Distancia entre una card y la siguiente, y ancho de una card (todas iguales en la grilla del carrusel). */
  _measure(cards) {
    this._cardWidth = cards[0].offsetWidth;
    // Sin dibujar todavía (ancho 0): se vuelve a medir en el próximo _sync.
    this._step = this._cardWidth ? (cards.length > 1 ? this._pos(cards[1]) - this._pos(cards[0]) : this._cardWidth) || this._cardWidth : 0;
  }

  /** Página visible según el scroll: actualiza puntos y flechas. */
  _sync() {
    const cards = this._cards;
    const pages = this._dots.childElementCount;
    if (!cards.length) return;
    // Paso entre cards y ancho medidos en _layout: en cada scroll no se mide cada card (AP-13).
    if (!this._step) this._measure(cards);
    const index = !this._step ? 0 : Math.min(cards.length - 1, Math.max(0, Math.floor((this._track.scrollLeft - this._cardWidth / 2) / this._step) + 1));
    const atEnd = this._track.scrollLeft + this._track.clientWidth >= this._track.scrollWidth - 1;
    this._page = atEnd ? pages - 1 : Math.min(Math.floor(index / this._perPage), pages - 1);
    const range = this._track.scrollWidth - this._track.clientWidth;
    if (this._capped && range > 0) this._page = Math.round((this._track.scrollLeft / range) * (pages - 1));
    [...this._dots.children].forEach((d, i) => d.toggleAttribute('active', i === this._page));
    const atStart = this._capped ? this._track.scrollLeft <= 1 : this._page === 0;
    const atLast = this._capped ? atEnd : this._page === pages - 1;
    // Un botón deshabilitado pierde el foco y el foco cae en <body> (AP-04): antes se pasa a la otra flecha,
    // que primero se habilita (con disabled no puede recibir el foco).
    const [leaving, other, otherDisabled] = atLast ? [this._next, this._prev, atStart] : [this._prev, this._next, atLast];
    if ((atLast || atStart) && !otherDisabled && leaving.matches(':focus-within')) {
      other.removeAttribute('disabled');
      other.focus();
    }
    this._prev.toggleAttribute('disabled', atStart);
    this._next.toggleAttribute('disabled', atLast);
  }

  // TODO: intervalo sin diseño; 5 s, como un carrusel de portada.
  _syncAutoplay() {
    if (!this.hasAttribute('autoplay') || this._dots.childElementCount < 2) {
      this._stopAutoplay();
      return;
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this._stopAutoplay();
      return;
    }
    if (this._autoplayTimer) return;
    this._autoplayTimer = setInterval(() => {
      if (document.hidden || this._autoplayPaused) return;
      const pages = this._dots.childElementCount;
      this._go(this._page + 1 >= pages ? 0 : this._page + 1);
    }, 5000);
  }

  _stopAutoplay() {
    clearInterval(this._autoplayTimer);
    this._autoplayTimer = 0;
  }
}

ChintSectionRelatedProducts.define('chint-section-related-products');
