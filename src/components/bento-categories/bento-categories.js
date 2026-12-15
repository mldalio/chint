// <chint-bento-categories> · Categorías de 01 Home en formato bento (rama feat/chint-home-bento-categorias).
// Sin nodo en Figma todavía: sale de la exploración de la Home futurista (decisiones 2026-12-15). Ver README.md.
// Seis cards: 4 destacadas fijas y 2 más con las categorías de más productos, o las del atributo `featured`.
// Cada card lleva lo mínimo: ícono de vidrio, nombre, cantidad y producto recortado; las subfamilias aparecen en el hover.
// El producto no se mueve. Los datos vienen de src/data/familias.js.
import { ChintElement } from '../../base/chint-element.js';
import { trackPointer } from '../../base/texture-pointer.js';
import { getMenuFamilies } from '../../data/familias.js';
import '../icon-glass/icon-glass.js';
import css from './bento-categories.css?inline';
import texCss from '../../base/textures.css?inline';

// Las cuatro primeras son fijas (card grande, ancha y dos chicas). treat: center (grande) · crop (recortada abajo).
const MAIN = ['riel-din', 'interruptor-caja-moldeada', 'cargador-de-auto-electrico', 'comando-motor'];
// Patrón de fondo según el producto (muy sutil, detrás de la imagen) e ícono de vidrio.
const PATTERN = { 'riel-din': 'rail', 'interruptor-caja-moldeada': 'grid', 'cargador-de-auto-electrico': 'circuit', 'comando-motor': 'rings', medicion: 'lines' };
const ICON = { 'riel-din': 'din-rail', 'interruptor-caja-moldeada': 'shield', 'cargador-de-auto-electrico': 'ev', 'comando-motor': 'motor', medicion: 'gauge', 'fusible-y-base': 'bolt' };
const AREAS = ['a', 'b', 'c', 'd', 'e', 'f'];

const T = {
  products: (n) => `${n} productos`,
  error: 'No se pudieron cargar las categorías.',
};

const el = (tag, cls, attrs = {}) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) n.setAttribute(k, v === true ? '' : v);
  return n;
};

export class ChintBentoCategories extends ChintElement {
  static styles = `${texCss}\n${css}`;
  static observedAttributes = ['featured'];

  render() {
    this._grid = el('div', 'bento');
    this._status = el('p', 'status role-body', { role: 'status' });
    this.shadowRoot.append(this._grid, this._status);
    this._data = null;
    this._load();
    trackPointer(this.shadowRoot, '.card');
    this._reduce = matchMedia('(prefers-reduced-motion: reduce)');
    this._io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { en.target.setAttribute('data-in', ''); this._io.unobserve(en.target); }
    }, { threshold: 0.12 });
  }

  update() { if (this._data) this._build(); }

  async _load() {
    try {
      this._data = await getMenuFamilies();
      this._build();
    } catch (e) {
      console.error('[chint] bento-categories:', e);
      this._status.textContent = T.error;
    }
  }

  /** Cuatro fijas + dos más: las de `featured` o, sin él, las de más productos entre las que tienen imagen. */
  _pick() {
    const bySlug = new Map(this._data.map((m) => [m.slug, m]));
    const main = MAIN.map((s) => bySlug.get(s)).filter(Boolean);
    const asked = (this.getAttribute('featured') || '').split(/\s+/).filter(Boolean).map((s) => bySlug.get(s));
    const taken = new Set(main.map((m) => m.slug));
    const extra = (asked.length ? asked : this._data.filter((m) => m.image).sort((a, b) => b.count - a.count))
      .filter((m) => m && !taken.has(m.slug)).slice(0, 2);
    return [...main, ...extra];
  }

  _build() {
    const cards = this._pick().map((m, i) => this._card(m, i));
    this._grid.replaceChildren(...cards);
    this._grid.toggleAttribute('data-motion', !this._reduce.matches);
    this._grid.querySelectorAll('.card').forEach((c) => (this._reduce.matches ? c.setAttribute('data-in', '') : this._io.observe(c)));
  }

  _card(m, i) {
    const big = i === 0;
    const card = el('div', 'card', { 'data-tex': PATTERN[m.slug] || 'hex', 'data-treat': big ? 'center' : 'crop', 'data-big': big ? '' : null });
    card.style.gridArea = AREAS[i];
    card.style.setProperty('--i', i);
    const bg = el('div', 'bg');
    const pat = el('div', 'pat');
    pat.append(el('div', 'tex'), el('div', 'tex lit'), el('div', 'spot'));
    bg.append(pat);
    const stage = el('div', 'stage', { 'aria-hidden': 'true' });
    if (m.image) stage.append(el('img', 'prod', { src: m.image, alt: '', loading: 'lazy', decoding: 'async' }));

    const body = el('div', 'body');
    // El título no es un encabezado: los h1–h6 los escribe la página (AGENTS.md · Componentes).
    const title = el('p', big ? 'title role-heading-2' : 'title role-body-xl-strong');
    const a = el('a', 'cover', { href: m.href });
    a.textContent = m.name;
    title.append(a);
    const count = el('p', 'meta role-body-sm');
    count.textContent = T.products(m.count);
    const inner = el('div', 'reveal-inner');
    const chips = el('ul', 'chips', { 'aria-label': m.name });
    for (const f of m.families.slice(0, 3)) {
      const li = el('li');
      const l = el('a', 'chip role-label', { href: f.href });
      l.textContent = f.name;
      li.append(l);
      chips.append(li);
    }
    inner.append(chips);
    const reveal = el('div', 'reveal');
    reveal.append(inner);
    body.append(el('chint-icon-glass', 'glass', { icon: ICON[m.slug] || 'grid', size: big ? 'md' : 'sm' }), title, count, reveal);
    card.append(bg, stage, body);
    return card;
  }
}

ChintBentoCategories.define('chint-bento-categories');
