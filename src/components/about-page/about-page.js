// <chint-about-page> · 07 Nosotros. Rediseño 2026-12-29 (prueba, sin nodo en Figma): habla el lenguaje de 01 Home y
// 05 Descargas. Antes: rediseño «About» de Figma (855:88). Ver README.md.
// Orden: portada (como 05 Descargas) → datos en una tarjeta que se monta sobre la portada → Sobre CHINT (recuadro
// bg/soft con el mapa de presencia) → Nuestras líneas (lista como el mega menú) → Coresa Group (imagen + texto +
// datos) → blog → Accesos rápidos.
// Todo el texto llega por slot desde el HTML de la página (indexable). Lo único que arma el componente es la lista de
// líneas, desde src/data/familias.js (las mismas categorías del mega menú).
// navbar y footer no son parte de este componente: van en la página (el navbar con `overlay`, sobre la portada).
import { ChintElement } from '../../base/chint-element.js';
import { pageCss, skeleton, sk, setLoading } from '../../base/page.js';
import { icon, iconStyles } from '../../base/icons.js';
import { getMenuFamilies } from '../../data/familias.js';
// La misma onda de marca de la portada de 05 Descargas.
import wave from '../downloads-page/wave.svg?raw';
import { heroCrumbs, heroCrumbsCss } from '../breadcrumbs/hero-crumbs.js';
import css from './about-page.css?inline';

// Textos de interfaz (estados de datos de la demo).
const T = {
  loading: 'Cargando líneas de productos…',
  error: 'No se pudieron cargar las líneas de productos.',
  products: (n) => `${n.toLocaleString('es-AR')} ${n === 1 ? 'producto' : 'productos'}`,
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

const slot = (name) => el('slot', { name });

export class ChintAboutPage extends ChintElement {
  static styles = `${pageCss}\n${iconStyles}\n${heroCrumbsCss}\n${css}`;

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
        heroCrumbs('Nosotros'),
        el('div', { class: 'hero-text' }, slot('eyebrow'), slot('title'), slot('lead')),
        el('div', { class: 'actions' }, slot('actions'))));

    // ── Datos: una tarjeta blanca que se monta sobre el borde de la portada (stat/item Divider lg).
    const highlights = optional(el('section', { class: 'highlights' },
      inner('', el('div', { class: 'highlights-card' }, slot('highlights')))), 'highlights');

    // ── Sobre CHINT: recuadro bg/soft (como «Sobre CHINT» de 01 Home) con texto, certificaciones y el mapa.
    const about = el('section', { class: 'about box' }, inner('about-row',
      el('div', { class: 'about-intro' },
        slot('about-eyebrow'), slot('about-heading'),
        el('div', { class: 'body' }, slot('about-body')),
        el('div', { class: 'badges' }, slot('certifications'))),
      el('div', { class: 'about-map' }, slot('about-map'))));

    // ── Nuestras líneas: section/heading + una fila por categoría, como la lista del mega menú (datos).
    this._status = el('p', { class: 'status role-body', role: 'status' });
    this._lines = el('ul', { class: 'lines', role: 'list' });
    this._skeleton = skeleton('div', '', sk.familyCards(6));
    const lines = el('section', { class: 'lines-section' }, inner('stack',
      slot('lines-heading'),
      this._status,
      this._skeleton,
      this._lines));

    // ── Coresa Group: imagen grande redondeada + eyebrow, título, texto, botón y datos (stat/item Divider lg).
    const company = el('section', { class: 'company' }, inner('company-row',
      el('div', { class: 'company-image' }, slot('company-image')),
      el('div', { class: 'intro' },
        slot('company-eyebrow'),
        slot('company-heading'),
        el('div', { class: 'body' }, slot('company-body')),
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

    this.shadowRoot.append(hero, highlights, about, lines, company, articles, quick);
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

ChintAboutPage.define('chint-about-page');
