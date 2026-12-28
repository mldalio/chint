// <chint-bento-categories> · «Nuestras líneas destacadas» de 01 Home en formato bento. Sin nodo en Figma (TODO diseño).
// Cards en bg/soft con nombre y cantidad arriba a la izquierda, dos productos superpuestos con reflejo abajo a la
// derecha y el patrón de puntos del mapa en el lado vacío (decisión 2026-12-28). Hover: bg/brand.
// Cantidad por ancho del contenedor: 4 (celular) · 7 (tablet) · 5 (desktop) · 7 (desde 1300).
// Datos de src/data/familias.js (`pair`: las dos fotos; sin ellas, `collage` o `image`).
import { ChintElement } from '../../base/chint-element.js';
import { getMenuFamilies } from '../../data/familias.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './bento-categories.css?inline';

// Orden de las categorías. `featured` (slugs separados por espacio) lo reemplaza.
// Riel DIN destacada (alta, a la izquierda) y 6 más en 3 columnas × 2 filas (pedido 2026-12-23).
const COUNT = 7;
const MAIN = ['riel-din', 'interruptor-caja-moldeada', 'comando-motor', 'medicion', 'seccionador-y-conmutador', 'factor-de-potencia'];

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

// Cuánto pesa un conjunto de fotos: con áreas parecidas, uno ancho va más bajo y uno angosto más alto (en cqb).
const pairHeight = (ratio) => Math.min(46, 35 * Math.sqrt(1.25 / ratio));

export class ChintBentoCategories extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['featured'];

  render() {
    this._grid = el('div', 'grid');
    this._status = el('p', 'status role-body', { role: 'status' });
    this.shadowRoot.append(this._grid, this._status);
    this._data = null;
    this._load();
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

  /** Las 7 de la grilla: MAIN (o `featured`), completadas con las de más productos. La primera (Riel DIN) es la destacada. */
  _pick() {
    const bySlug = new Map(this._data.map((m) => [m.slug, m]));
    const asked = (this.getAttribute('featured') || '').split(/[\s,]+/).filter(Boolean);
    const list = (asked.length ? asked : MAIN).map((s) => bySlug.get(s)).filter(Boolean);
    const taken = new Set(list.map((m) => m.slug));
    const rest = this._data.filter((m) => (m.pair || m.collage || m.image) && !taken.has(m.slug)).sort((a, b) => b.count - a.count);
    return [...list, ...rest].slice(0, COUNT);
  }

  _build() {
    this._grid.replaceChildren(...this._pick().map((m, i) => this._card(m, i)));
  }

  _card(m, i) {
    const card = el('div', 'card', { 'data-i': i });
    const sources = m.pair || [m.collage || m.image].filter(Boolean);
    if (sources.length) {
      const pair = el('div', 'pair', { 'aria-hidden': 'true' });
      for (const src of sources) {
        const layer = el('div', 'layer');
        // La copia invertida es el reflejo.
        for (const cls of ['prod', 'mirror']) layer.append(el('img', cls, { src, alt: '', loading: 'lazy', decoding: 'async' }));
        pair.append(layer);
      }
      const first = pair.querySelector('img');
      first.addEventListener('load', () => card.style.setProperty('--h', pairHeight(first.naturalWidth / first.naturalHeight) + 'cqb'));
      card.append(pair);
    }
    // Los puntos siguen al mouse; al salir vuelven a su lugar (CSS).
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', e.clientX - r.left + 'px');
      card.style.setProperty('--y', e.clientY - r.top + 'px');
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--x');
      card.style.removeProperty('--y');
    });
    const body = el('div', 'body');
    // El título no es un encabezado: los h1–h6 los escribe la página (AGENTS.md · Componentes).
    const title = el('p', 'title role-heading-3');
    const a = el('a', 'cover', { href: m.href });
    a.textContent = m.name;
    title.append(a);
    const count = el('p', 'meta role-body');
    count.textContent = T.products(m.count);
    body.append(title, count);
    // Flecha solo en Mobile (2026-12-17): ahí no hay hover que ponga la card azul, así que indica que se puede tocar.
    const go = el('span', 'go', { 'aria-hidden': 'true' });
    const arrow = icon('arrow-up-right');
    arrow.classList.add('icon-md');
    go.append(arrow);
    card.append(body, go);
    return card;
  }
}

ChintBentoCategories.define('chint-bento-categories');
