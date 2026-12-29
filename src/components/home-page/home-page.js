// <chint-home-page> · Figma: página 01 Home (20:2), frame «Home — Desktop 2561» (577:1679). Ver README.md.
// Orden: hero (carrusel de imágenes) → Destacados → Soluciones (prueba 2026-12-22: Hogar, Industria,
// Automatización) → Categorías (líneas destacadas, 2026-12-28) → Sobre CHINT → Descargas → Preguntas frecuentes → Blog → Newsletter.
// navbar y footer no son parte de este componente: van en la página.
// Todo el texto llega por slot desde el HTML de la página (indexable). Lo que arma el componente: los destacados
// (card/product, con los productos `destacado` de la base), las categorías (card/category, desde src/data/familias.js) y el
// formulario del newsletter.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import { pageCss } from '../../base/page.js';
import { getFeaturedCards } from '../../data/productos.js';
import { config } from '../../config.js';
import '../carousel-arrow/carousel-arrow.js';
import '../carousel-dot/carousel-dot.js';
import '../section-related-products/section-related-products.js';
import '../card-product/card-product.js';
import '../bento-categories/bento-categories.js';
import '../tag-feature/tag-feature.js';
import '../button/button.js';
import '../stat-item/stat-item.js';
import '../world-map/world-map.js';
import css from './home-page.css?inline';

// Textos de interfaz. Los del newsletter que no están en Figma (mensajes de validación y envío) son provisorios:
// TODO (diseño): estados enviado y error del newsletter.
const T = {
  email: 'Tu email', // Figma: placeholder del campo
  emailLabel: 'Email',
  submit: 'Suscribirme', // Figma
  invalid: 'Ingresá un email válido.',
  sending: 'Enviando…',
  sent: '¡Listo! Ya estás suscripto.',
  failed: 'No pudimos completar la suscripción. Probá de nuevo más tarde.',
  page: (i) => `Imagen ${i}`,
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
const img = (attrs) => el('img', attrs);

export class ChintHomePage extends ChintElement {
  static styles = `${pageCss}\n${iconStyles}\n${css}`;
  static observedAttributes = ['href-template'];

  render() {
    // Secciones que dependen de su contenido: si la página no manda nada por el slot, la sección no se muestra.
    const optional = (section, ...names) => {
      const slots = names.map((n) => section.querySelector(`slot[name="${n}"]`));
      const sync = () => { section.hidden = slots.every((s) => !s.assignedElements().length); };
      slots.forEach((s) => s.addEventListener('slotchange', sync));
      sync();
      return section;
    };
    const inner = (cls, ...children) => el('div', { class: `inner ${cls ?? ''}`.trim() }, ...children);

    // ── Hero: carrusel de imágenes (slot slides) con carousel/arrow y carousel/dot encima.
    this._slides = slot('slides');
    this._heroTrack = el('div', { class: 'hero-track', tabindex: '0' }, this._slides);
    this._heroPrev = el('chint-carousel-arrow', { direction: 'previous', class: 'hero-arrow prev' });
    this._heroNext = el('chint-carousel-arrow', { direction: 'next', class: 'hero-arrow next' });
    this._heroDots = el('div', { class: 'hero-dots' });
    const hero = optional(el('section', { class: 'hero' },
      el('div', { class: 'title' }, slot('title')),
      this._heroTrack, this._heroPrev, this._heroNext, this._heroDots), 'slides');
    this._heroPrev.addEventListener('click', () => this._goSlide(this._slide - 1));
    this._heroNext.addEventListener('click', () => this._goSlide(this._slide + 1));
    this._heroTrack.addEventListener('scroll', () => {
      cancelAnimationFrame(this._heroRaf);
      this._heroRaf = requestAnimationFrame(() => this._syncSlide());
    }, { passive: true });
    this._slides.addEventListener('slotchange', () => this._layoutSlides());
    this._slide = 0;
    hero.addEventListener('pointerenter', () => { this._heroPaused = true; });
    hero.addEventListener('pointerleave', () => { this._heroPaused = false; });
    hero.addEventListener('focusin', () => { this._heroPaused = true; });
    hero.addEventListener('focusout', (e) => { if (!hero.contains(e.relatedTarget)) this._heroPaused = false; });

    // ── Destacados: section/related-products sobre fondo blanco, con card/product (datos). Sin «Ver producto»
    // (2026-12-21): la imagen lleva a la ficha. Título del mismo tamaño que «Explorá por familia» (size=lg).
    // Sin «Ver todos» (2026-12-18: llevaba a todo el catálogo); en su lugar, las flechas del carrusel arriba a la derecha.
    // El carrusel avanza solo (autoplay).
    this._featured = el('chint-section-related-products', { class: 'featured', bleed: '', controls: 'top', size: 'lg', autoplay: true, hidden: true },
      el('slot', { name: 'featured-heading', slot: 'title' }));

    // Banda de Destacados, sin patrón detrás.
    this._featuredBand = el('div', { class: 'featured-band', hidden: true }, this._featured);

    // ── Soluciones: prueba 2026-12-22. Tres paneles (Hogar, Industria, Automatización). En hover o foco
    // el panel se ensancha al costado, tapa la foto y muestra las macrofamilias. TODO (equipo): cuáles van en cada panel.
    const sector = (id) => {
      const links = slot(`sector-${id}-links`);
      const panel = el('article', { class: 'sector', tabindex: '0' },
        el('div', { class: 'sector-media' }, slot(`sector-${id}-image`)),
        el('div', { class: 'sector-copy' },
          slot(`sector-${id}-title`),
          slot(`sector-${id}-body`),
          el('div', { class: 'sector-links' }, links)));
      const syncLinks = () => {
        for (const a of links.assignedElements()) {
          if (a.querySelector('svg')) continue;
          const arrow = icon('arrow-right');
          arrow.style.inlineSize = 'var(--chint-icon-sm)';
          arrow.style.blockSize = 'var(--chint-icon-sm)';
          a.append(arrow);
        }
        panel.toggleAttribute('data-links', links.assignedElements().length > 0);
      };
      links.addEventListener('slotchange', syncLinks);
      syncLinks();
      panel.addEventListener('pointerenter', () => {
        if (!matchMedia('(hover: hover)').matches) return;
        this._sectors.forEach((s) => s.removeAttribute('data-open'));
      });
      panel.addEventListener('click', (e) => {
        if (e.target.closest?.('a') || e.composedPath().some((n) => n.localName === 'a')) return;
        const open = panel.hasAttribute('data-open');
        this._sectors.forEach((s) => s.removeAttribute('data-open'));
        if (!open) panel.setAttribute('data-open', '');
      });
      return panel;
    };
    this._sectors = ['hogar', 'industria', 'automatizacion'].map(sector);
    const sectors = optional(el('section', { class: 'sectors' },
      inner('sectors-head', slot('sectors-heading')),
      el('div', { class: 'sectors-row' }, this._sectors)),
      'sectors-heading', 'sector-hogar-title');

    // ── Categorías: bento de categorías (datos propios, src/data/familias.js). Sobre blanco: cards grises con toque azul
    // y collage de productos.
    const categories = el('section', { class: 'categories' }, inner('stack', slot('categories-heading'), el('chint-bento-categories')));
    // Oculta el 2026-12-28 (pedido del equipo): poner en true para volver a mostrarla.
    const MOSTRAR_CATEGORIAS = false;

    // ── Sobre CHINT: prueba 2026-12-22, sin nodo en Figma. Texto y tres datos (stat/item) a la izquierda; a la derecha, el mapa de presencia (2026-12-23).
    const about = optional(el('section', { class: 'about' }, inner('',
      el('div', { class: 'about-row' },
        el('div', { class: 'about-content' },
          el('div', { class: 'about-intro' },
            slot('about-eyebrow'), slot('about-title'), slot('about-body'),
            el('div', { class: 'about-action' }, slot('about-action'))),
          el('div', { class: 'about-stats' }, slot('about-stats'))),
        // Prueba 2026-12-23: mapa interactivo de presencia (<chint-world-map>) al costado, en lugar de la imagen.
        el('div', { class: 'about-map' }, slot('about-map'))))),
      'about-title');

    // ── Blog: el carrusel de section/related-products (como Destacados) con card/blog-article, a sangre; debajo de
    // Preguntas frecuentes (2026-12-28).
    const articles = optional(el('section', { class: 'blog' },
      el('chint-section-related-products', { class: 'articles', bleed: '', 'per-page': '3' },
        el('slot', { name: 'articles-heading', slot: 'header' }), slot('articles'))), 'articles');

    // ── Descargas: section/heading + tres download-tile (catálogo, lista de productos, material; prueba 2026-12-23).
    const downloads = optional(el('section', { class: 'band' }, inner('stack', slot('downloads-heading'),
      el('div', { class: 'grid downloads' }, slot('downloads')))), 'downloads');

    // ── Preguntas frecuentes: intro + faq/item (como 05 Descargas).
    const faq = optional(el('section', { class: 'faq' }, inner('faq-grid',
      el('div', { class: 'faq-intro' }, slot('faq-heading'), slot('faq-body'), slot('faq-link')),
      el('div', { class: 'faq-list' }, slot('faq')))), 'faq');

    // ── Newsletter: imagen con velo de marca, texto y formulario (email + honeypot).
    this._email = el('input', { class: 'field role-label-lg', type: 'email', name: 'email', autocomplete: 'email', placeholder: T.email, 'aria-label': T.emailLabel, required: true });
    this._honeypot = el('input', { class: 'honeypot', type: 'text', name: 'company', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    this._submit = el('chint-button', { type: 'secondary', size: 'md', 'show-right-icon': true }, T.submit);
    this._message = el('p', { class: 'message role-body-sm', role: 'status', 'aria-live': 'polite', id: 'newsletter-message' });
    this._email.setAttribute('aria-describedby', 'newsletter-message');
    this._form = el('form', { class: 'newsletter-form', novalidate: true }, this._email, this._honeypot, this._submit);
    this._submit.addEventListener('click', () => this._form.requestSubmit());
    this._form.addEventListener('submit', (e) => { e.preventDefault(); this._subscribe(); });
    this._email.addEventListener('input', () => { this._email.removeAttribute('aria-invalid'); });
    const newsletter = optional(el('section', { class: 'newsletter' },
      el('div', { class: 'newsletter-image' }, slot('newsletter-image')),
      inner('newsletter-row',
        el('div', { class: 'newsletter-text' }, slot('newsletter-title'), slot('newsletter-text')),
        el('div', { class: 'newsletter-control' }, this._form, this._message))), 'newsletter-title');

    this.shadowRoot.append(hero, this._featuredBand, sectors, ...(MOSTRAR_CATEGORIAS ? [categories] : []), about, downloads, faq, articles, newsletter);
  }

  connectedCallback() {
    super.connectedCallback();
    if (this._slides) this._layoutSlides();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._stopHeroAutoplay();
  }

  update(name) {
    if (!name || name === 'href-template') this._loadFeatured();
  }

  _href(slug) {
    return (this.getAttribute('href-template') || '/productos/{slug}').replace('{slug}', slug);
  }

  // ── Hero ────────────────────────────────────────
  get _slideEls() { return this._slides.assignedElements({ flatten: true }); }

  _layoutSlides() {
    const slides = this._slideEls;
    if (slides.length !== this._heroDots.childElementCount) {
      this._heroDots.replaceChildren(...slides.map((_, i) => {
        const dot = el('chint-carousel-dot', { 'aria-label': T.page(i + 1) });
        dot.addEventListener('click', () => this._goSlide(i));
        return dot;
      }));
    }
    const single = slides.length < 2;
    this._heroDots.hidden = single;
    this._heroPrev.hidden = single;
    this._heroNext.hidden = single;
    this._syncSlide();
    this._syncHeroAutoplay();
  }

  _goSlide(i) {
    const slides = this._slideEls;
    if (!slides.length) return;
    const n = (i + slides.length) % slides.length; // el hero da la vuelta
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._heroTrack.scrollTo({ left: n * this._heroTrack.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
  }

  _syncSlide() {
    const w = this._heroTrack.clientWidth || 1;
    this._slide = Math.round(this._heroTrack.scrollLeft / w);
    [...this._heroDots.children].forEach((d, i) => d.toggleAttribute('active', i === this._slide));
  }

  // TODO: intervalo sin diseño; 5 s.
  _syncHeroAutoplay() {
    this._stopHeroAutoplay();
    if (this._slideEls.length < 2) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this._heroAutoplay = setInterval(() => {
      if (document.hidden || this._heroPaused) return;
      this._goSlide(this._slide + 1);
    }, 5000);
  }

  _stopHeroAutoplay() {
    clearInterval(this._heroAutoplay);
    this._heroAutoplay = 0;
  }

  // ── Destacados ──────────────────────────────────
  async _loadFeatured() {
    const token = (this._featuredToken = {});
    let cards = [];
    try {
      cards = await getFeaturedCards();
    } catch (err) {
      console.error('[chint] home-page:', err);
    }
    if (token !== this._featuredToken) return;
    this._featured.replaceChildren(...[...this._featured.children].filter((c) => c.localName === 'slot'),
      ...cards.map((p) => this._card(p)));
    this._featured.hidden = !cards.length;
    this._featuredBand.hidden = !cards.length;
  }

  _card(p) {
    return el('chint-card-product', { href: this._href(p.slug), 'show-copy-code': true, 'hide-view': true },
      p.image ? img({ slot: 'image', src: p.image, alt: '', loading: 'lazy', decoding: 'async' }) : null,
      p.pills.slice(0, 3).map((t) => el('chint-tag-feature', { slot: 'pills' }, t)),
      p.isNew ? el('chint-tag-feature', { slot: 'badge', tone: 'accent' }, 'Nuevo') : null,
      p.sku,
      p.description ? el('span', { slot: 'description' }, p.description) : null);
  }

  // ── Newsletter ──────────────────────────────────
  async _subscribe() {
    if (this._sending) return;
    const email = this._email.value.trim();
    // Honeypot: un bot lo completa; se simula el envío sin mandar nada.
    if (this._honeypot.value) { this._done(T.sent); return; }
    if (!EMAIL.test(email)) {
      this._email.setAttribute('aria-invalid', 'true');
      this._say(T.invalid, 'error');
      this._email.focus();
      return;
    }
    this._sending = true;
    this._form.setAttribute('aria-busy', 'true');
    this._submit.setAttribute('disabled', '');
    this._say(T.sending);
    try {
      // TODO (equipo): destino del newsletter (config.newsletterEndpoint). Sin destino, el envío falla con aviso.
      const url = config.newsletterEndpoint;
      if (!url) throw new Error('newsletterEndpoint sin configurar (src/config.js)');
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, source: 'home' }) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this._done(T.sent);
    } catch (err) {
      console.warn('[chint] newsletter:', err.message);
      this._say(T.failed, 'error');
    } finally {
      this._sending = false;
      this._form.removeAttribute('aria-busy');
      this._submit.removeAttribute('disabled');
    }
  }

  _done(text) {
    this._form.reset();
    this._say(text, 'sent');
  }

  _say(text, state) {
    this._message.textContent = text;
    if (state) this._message.dataset.state = state; else delete this._message.dataset.state;
  }
}

ChintHomePage.define('chint-home-page');
