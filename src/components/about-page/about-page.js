// <chint-about-page> · 07 Nosotros. Rediseño 2026-12-29 (prueba, sin nodo en Figma): habla el lenguaje de 01 Home y
// 05 Descargas. Antes: rediseño «About» de Figma (855:88). Ver README.md.
// Orden: portada (como 05 Descargas) → datos en una tarjeta que se monta sobre la portada → Presencia (recuadro
// bg/soft con el mapa) → Calidad (certificaciones) → CHINT en Argentina → Coresa Group (imagen + texto + datos) →
// Nuestras líneas (lista como el mega menú) → blog → Accesos rápidos → cierre (banda de marca con contacto).
// Todo el texto llega por slot desde el HTML de la página (indexable). Lo único que arma el componente es la lista de
// líneas, desde src/data/familias.js (las mismas categorías del mega menú).
// navbar y footer no son parte de este componente: van en la página (el navbar con `overlay`, sobre la portada).
import { ChintElement } from '../../base/chint-element.js';
import { pageCss, skeleton, sk, setLoading } from '../../base/page.js';
import { icon, iconStyles } from '../../base/icons.js';
import { getMenuFamilies } from '../../data/familias.js';
// La misma onda de marca de la portada de 05 Descargas.
import wave from '../downloads-page/wave.svg?raw';
import { config } from '../../config.js';
import css from './about-page.css?inline';

// Textos de interfaz (estados de datos de la demo).
const T = {
  loading: 'Cargando líneas de productos…',
  error: 'No se pudieron cargar las líneas de productos.',
  products: (n) => `${n.toLocaleString('es-AR')} ${n === 1 ? 'producto' : 'productos'}`,
  // Newsletter (como 01 Home; prueba 2026-12-30). TODO (diseño): estados enviado y error.
  email: 'Tu email',
  emailLabel: 'Email',
  submit: 'Suscribirme',
  invalid: 'Ingresá un email válido.',
  sending: 'Enviando…',
  sent: '¡Listo! Ya estás suscripto.',
  failed: 'No pudimos completar la suscripción. Probá de nuevo más tarde.',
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

export class ChintAboutPage extends ChintElement {
  static styles = `${pageCss}\n${iconStyles}\n${css}`;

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

    // ── Portada: foto a sangre con velo de marca y onda (como 05 Descargas), eyebrow, h1, bajada y acciones.
    const waveEl = el('div', { class: 'wave', 'aria-hidden': 'true' });
    waveEl.innerHTML = wave;
    const hero = el('section', { class: 'hero' },
      el('div', { class: 'hero-bg' }, slot('hero-image')),
      waveEl,
      el('div', { class: 'hero-content' },
        el('div', { class: 'hero-text' }, slot('eyebrow'), slot('title'), slot('lead')),
        el('div', { class: 'actions' }, slot('actions'))));

    // ── Datos: una tarjeta blanca que se monta sobre el borde de la portada (stat/item Divider lg).
    const highlights = optional(el('section', { class: 'highlights' },
      inner('', el('div', { class: 'highlights-card' }, slot('highlights')))), 'highlights');

    // ── Presencia: recuadro bg/soft (como «Sobre CHINT» de 01 Home) con texto y el mapa.
    // Presencia (2026-12-30): título a la izquierda, párrafos a la derecha y una foto o video ancho debajo (slot about-image).
    const about = el('section', { class: 'about box' }, inner('about-stack',
      el('div', { class: 'about-row' },
        el('div', { class: 'about-intro' }, slot('about-eyebrow'), slot('about-heading')),
        el('div', { class: 'body' }, slot('about-body'))),
      el('div', { class: 'about-image' }, slot('about-image'))));

    // ── Áreas de negocio (prueba 2026-12-30): section/heading y un slider de tarjetas blancas centradas: ilustración
    // (ícono en gradient/brand sobre dos círculos de marca superpuestos), nombre (h3 de la página) y descripción.
    // 3 por vista desde 1024, 2 en Tablet, 1 y un poco en Mobile; scroll-snap. Flechas (button/icon Primary md) a los
    // costados del slider, centradas en alto; avance automático cada 5 s (como la portada de 01 Home), en loop, que se
    // pausa con el mouse encima, con el foco adentro, fuera de pantalla y con prefers-reduced-motion.
    // Cada área llega por el slot areas: un h3 con data-chint-icon y el p que le sigue. El componente le asigna a cada
    // uno un slot propio (area-N-title, area-N-text) para armar la tarjeta alrededor.
    this._areaTrack = el('ul', { class: 'area-track', role: 'list' });
    const areasIn = slot('areas');
    const prev = el('chint-button-icon', { class: 'area-arrow area-prev', size: 'md', icon: 'arrow-left', 'aria-label': 'Anteriores' });
    const next = el('chint-button-icon', { class: 'area-arrow area-next', size: 'md', icon: 'arrow-right', 'aria-label': 'Siguientes' });
    const viewport = el('div', { class: 'area-viewport' }, this._areaTrack, prev, next);
    const areas = el('section', { class: 'areas', hidden: true }, inner('stack',
      slot('areas-heading'),
      slot('areas-lead'),
      viewport, el('div', { hidden: true }, areasIn)));
    const step = () => {
      const card = this._areaTrack.firstElementChild;
      return card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(this._areaTrack).columnGap || 0) : 0;
    };
    // Avanza una tarjeta; al llegar a una punta vuelve a la otra (loop).
    const go = (dir) => {
      const t = this._areaTrack;
      const max = t.scrollWidth - t.clientWidth - 1;
      if (dir > 0 && t.scrollLeft >= max) t.scrollTo({ left: 0, behavior: 'smooth' });
      else if (dir < 0 && t.scrollLeft <= 0) t.scrollTo({ left: t.scrollWidth, behavior: 'smooth' });
      else t.scrollBy({ left: dir * step(), behavior: 'smooth' });
    };
    prev.addEventListener('click', () => { go(-1); restart(); });
    next.addEventListener('click', () => { go(1); restart(); });
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let timer = 0;
    let paused = false;
    let visible = false;
    const stop = () => { clearInterval(timer); timer = 0; };
    const start = () => {
      stop();
      if (paused || !visible || reduce.matches || areas.hidden) return;
      timer = setInterval(() => go(1), 5000);
    };
    const restart = () => start();
    viewport.addEventListener('pointerenter', () => { paused = true; stop(); });
    viewport.addEventListener('pointerleave', () => { paused = false; start(); });
    viewport.addEventListener('focusin', () => { paused = true; stop(); });
    viewport.addEventListener('focusout', (e) => { if (!viewport.contains(e.relatedTarget)) { paused = false; start(); } });
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); }).observe(viewport);
    this._areaStart = start;
    areasIn.addEventListener('slotchange', () => {
      const items = areasIn.assignedElements();
      if (!items.length) return;
      let n = this._areaTrack.children.length - 1;
      let textSlot = null;
      for (const item of items) {
        if (item.dataset.chintIcon != null) {
          n += 1;
          item.setAttribute('slot', `area-${n}-title`);
          // Ícono en gradiente: el SVG de Lucide (trazo fijo, grilla de 24) como máscara de un span con gradient/brand.
          const svg = icon(item.dataset.chintIcon);
          const ic = el('span', { class: 'area-icon', 'aria-hidden': 'true' });
          if (svg) {
            svg.setAttribute('stroke-width', '1.5');
            svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            const url = `url("data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}")`;
            ic.style.maskImage = url;
            ic.style.webkitMaskImage = url;
          }
          textSlot = slot(`area-${n}-text`);
          this._areaTrack.append(el('li', { class: 'area-card' },
            el('span', { class: 'area-art', 'aria-hidden': 'true' }, el('span', { class: 'area-disc' }, ic)),
            slot(`area-${n}-title`), textSlot));
        } else if (n >= 0) {
          item.setAttribute('slot', `area-${n}-text`);
        }
      }
      areas.hidden = false;
      start();
    });

    // ── Calidad: centrada (como CHINT en Argentina), con las certificaciones (badge/certification) debajo.
    const quality = optional(el('section', { class: 'quality box' }, inner('statement',
      slot('quality-heading'),
      el('div', { class: 'body' }, slot('quality-body')),
      el('div', { class: 'badges' }, slot('certifications')))), 'quality-heading');

    // ── CHINT en Argentina: una frase destacada, centrada, entre líneas border/default.
    const argentina = optional(el('section', { class: 'argentina' }, inner('statement',
      slot('argentina-heading'), el('div', { class: 'body' }, slot('argentina-body')))), 'argentina-heading');

    // ── Nuestras líneas: section/heading + una fila por categoría, como la lista del mega menú (datos).
    this._status = el('p', { class: 'status role-body', role: 'status' });
    this._lines = el('ul', { class: 'lines', role: 'list' });
    this._skeleton = skeleton('div', '', sk.familyCards(6));
    const lines = el('section', { class: 'lines-section' }, inner('stack',
      slot('lines-heading'),
      this._status,
      this._skeleton,
      this._lines));

    // ── CHINT en Argentina + Coresa Group (prueba 2026-12-30): un solo recuadro gris (box) con imagen, título,
    //    bajada destacada (company-lead), texto, botón y datos (stat/item Divider lg).
    const company = el('section', { class: 'company box' }, inner('company-row',
      el('div', { class: 'company-image' }, slot('company-image')),
      el('div', { class: 'intro' },
        slot('company-eyebrow'),
        slot('company-heading'),
        el('div', { class: 'body' }, slot('company-lead'), slot('company-body')),
        el('div', { class: 'company-action' }, slot('company-action'))),
      el('div', { class: 'milestones' }, slot('milestones'))));

    // ── Blog: section/heading + card/blog-article (del CMS del blog).
    const articles = optional(el('section', { class: 'articles' }, inner('stack',
      slot('articles-heading'),
      el('div', { class: 'grid' }, slot('articles')))), 'articles');

    // ── Accesos rápidos: recuadro bg/soft con section/heading + card/family md (título, bajada y flecha).
    const quick = optional(el('section', { class: 'quick box' }, inner('stack',
      slot('quick-heading'),
      el('div', { class: 'grid quick-grid' }, slot('quick')))), 'quick');

    // ── Cierre: banda de marca redondeada con la onda (como la portada), título, texto y botón.
    const closingWave = el('div', { class: 'wave', 'aria-hidden': 'true' });
    closingWave.innerHTML = wave;
    const closing = optional(el('section', { class: 'closing' }, el('div', { class: 'closing-box' },
      closingWave,
      el('div', { class: 'closing-text' }, slot('closing-title'), slot('closing-text')),
      el('div', { class: 'closing-action' }, slot('closing-action')))), 'closing-title');

    // ── Newsletter (prueba 2026-12-30, en lugar de «¿Tenés un proyecto?»): el mismo de 01 Home, imagen con velo de
    //    marca, texto y formulario (email + honeypot).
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

    // Nuestras líneas va debajo de Presencia (2026-12-30).
    this.shadowRoot.append(hero, highlights, about, areas, company, lines, quality, articles, quick, closing, newsletter);
    this._load();
  }

  async _load() {
    this._status.hidden = false;
    this._status.textContent = T.loading;
    this._lines.replaceChildren();
    setLoading(this._skeleton, this._status, true);
    try {
      const families = await getMenuFamilies();
      this._lines.replaceChildren(...families.map((f) => el('li', {}, this._row(f))));
      this._status.hidden = true;
      this._status.textContent = '';
      setLoading(this._skeleton, this._status, false);
    } catch (err) {
      console.error('[chint] about-page:', err);
      setLoading(this._skeleton, this._status, false);
      this._status.textContent = T.error;
    }
  }

  // Fila de la lista de líneas: la misma de la columna derecha del mega menú (miniatura, nombre, cantidad y flecha).
  _row(f) {
    const thumb = el('span', { class: 'row-thumb', 'aria-hidden': 'true' });
    const src = f.collage ?? f.image;
    const ph = icon('placeholder-image');
    ph?.setAttribute('class', 'icon icon-md');
    if (src) {
      const img = el('img', { src, alt: '', loading: 'lazy', decoding: 'async' });
      img.addEventListener('error', () => img.replaceWith(...[ph].filter(Boolean)), { once: true });
      thumb.append(img);
    } else if (ph) thumb.append(ph);
    const arrow = icon('arrow-right');
    arrow?.setAttribute('class', 'icon icon-sm row-arrow');
    return el('a', { class: 'row', href: f.href }, thumb,
      el('span', { class: 'row-text' },
        el('span', { class: 'row-name role-body-lg-strong' }, f.name),
        el('span', { class: 'row-count role-body-sm' }, T.products(f.count))),
      ...[arrow].filter(Boolean));
  }
}

// Newsletter: copia del de <chint-home-page> (prueba 2026-12-30). Si se queda, pasarlo a un componente propio.
Object.assign(ChintAboutPage.prototype, {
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
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, source: 'nosotros' }) });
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
  },
  _done(text) { this._form.reset(); this._say(text, 'sent'); },
  _say(text, state) {
    this._message.textContent = text;
    if (state) this._message.dataset.state = state; else delete this._message.dataset.state;
  },
});

ChintAboutPage.define('chint-about-page');
