// <chint-about-page> · Figma: página 07 Nosotros (145:2), rediseño «About»: Desktop · 1440 (855:88), Desktop · 1920
// (932:27147), Wide · 2560 (932:27520), Tablet (932:28674) y Mobile (932:29036). Ver README.md.
// Orden (1920, 2560, Tablet y Mobile): hero → Sobre CHINT (familias) → Coresa Group → blog → Accesos rápidos.
// Todo el texto llega por slot desde el HTML de la página (indexable). Lo único que arma el componente es la grilla de
// familias, desde src/data/familias.js (las mismas categorías del mega menú).
// navbar y footer no son parte de este componente: van en la página.
import { ChintElement } from '../../base/chint-element.js';
import { pageCss, skeleton, sk, setLoading } from '../../base/page.js';
import { getMenuFamilies } from '../../data/familias.js';
import '../card-family/card-family.js';
import css from './about-page.css?inline';

// Textos de interfaz (estados de datos de la demo).
const T = {
  loading: 'Cargando familias…',
  error: 'No se pudieron cargar las familias de productos.',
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
  static styles = `${pageCss}\n${css}`;

  render() {
    // Secciones que dependen de su contenido: si la página no manda nada por el slot, la sección no se muestra.
    this._optional = [];
    const optional = (section, ...names) => {
      const slots = names.map((n) => section.querySelector(`slot[name="${n}"]`));
      const sync = () => { section.hidden = slots.every((s) => !s.assignedElements().length); };
      slots.forEach((s) => s.addEventListener('slotchange', sync));
      this._optional.push(sync);
      sync();
      return section;
    };

    const inner = (...children) => el('div', { class: 'inner' }, ...children);

    const crumbs = el('div', { class: 'crumbs' }, slot('breadcrumbs'));

    // Hero: imagen, bajada y acciones. El h1 no se ve en Figma (ver README, TODO): va oculto a la vista.
    const hero = el('section', { class: 'hero' }, inner(
      el('div', { class: 'title' }, slot('title')),
      el('div', { class: 'hero-image' }, slot('hero-image')),
      el('div', { class: 'hero-text' }, slot('lead'), el('div', { class: 'actions' }, slot('actions'))),
    ));

    // Sobre CHINT: section/heading, texto y grilla de familias (datos).
    this._status = el('p', { class: 'status role-body', role: 'status' });
    this._families = el('div', { class: 'families' });
    this._skeleton = skeleton('div', '', sk.familyCards(6));
    const about = el('section', { class: 'about band' }, inner(
      slot('about-heading'),
      el('div', { class: 'body' }, slot('about-body')),
      this._status,
      this._skeleton,
      this._families,
    ));

    // Coresa Group: imagen + intro (section/heading, texto, botón) + hitos (stat/item).
    const company = el('section', { class: 'company' }, inner(
      el('div', { class: 'company-row' },
        el('div', { class: 'company-image' }, slot('company-image')),
        el('div', { class: 'company-content' },
          el('div', { class: 'intro' },
            slot('company-heading'),
            el('div', { class: 'body' }, slot('company-body')),
            el('div', { class: 'company-action' }, slot('company-action'))),
          el('div', { class: 'milestones' }, slot('milestones')))),
    ));

    // Blog: section/heading + card/blog-article (del CMS del blog).
    const articles = el('section', { class: 'articles band' }, inner(
      slot('articles-heading'),
      el('div', { class: 'grid articles-grid' }, slot('articles')),
    ));

    // Accesos rápidos: section/heading + card/download.
    const quick = el('section', { class: 'quick' }, inner(
      slot('quick-heading'),
      el('div', { class: 'grid quick-grid' }, slot('quick')),
    ));

    this.shadowRoot.append(crumbs, hero, about, company, optional(articles, 'articles'), optional(quick, 'quick'));
    this._load();
  }

  async _load() {
    this._status.hidden = false;
    this._status.textContent = T.loading;
    this._families.replaceChildren();
    setLoading(this._skeleton, this._status, true);
    try {
      const families = await getMenuFamilies();
      // Sin detalle (pedido del equipo, 2026-12-02) ni imagen: la categoría no tiene imagen en la base (TODO).
      this._families.replaceChildren(...families.map((f) =>
        el('chint-card-family', { size: 'md', layout: 'trailing', 'show-arrow': true, href: f.href }, f.name)));
      this._status.hidden = true;
      this._status.textContent = '';
      setLoading(this._skeleton, this._status, false);
    } catch (err) {
      console.error('[chint] about-page:', err);
      setLoading(this._skeleton, this._status, false);
      this._status.textContent = T.error;
    }
  }
}

ChintAboutPage.define('chint-about-page');
