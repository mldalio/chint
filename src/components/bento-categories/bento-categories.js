// <chint-bento-categories> · Categorías de 01 Home en formato bento, dirección «gris con toque azul» (exploración 2026-12-16).
// Sin nodo en Figma todavía (TODO diseño). Ver README.md.
// Cards en bg/soft con un degradé bg/brand-subtle muy suave que sale de la zona vacía, circuito fino que esquiva el título
// y corre solo con hover o foco, collage de 3 productos entero dentro de la card y flecha cuadrada blanca abajo a la izquierda.
// Cantidad por ancho del contenedor: 4 (celular y laptop) · 5 (tablet y desktop) · 6 (wide). El producto no se mueve.
// Datos de src/data/familias.js (imagen: `collage`, o `image` si no hay collage).
import { ChintElement } from '../../base/chint-element.js';
import { getMenuFamilies } from '../../data/familias.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './bento-categories.css?inline';

// Orden de las categorías. `featured` (slugs separados por espacio) lo reemplaza.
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

/** Pistas de circuito (SVG) con una semilla por card: pistas quietas y pulsos que solo corren con hover o foco. */
function circuit(seed) {
  let s = (seed * 7919) % 2147483647 || 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const W = 600, H = 400, C = 40;
  const D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  let out = '';
  for (let t = 0; t < 12; t++) {
    let x = Math.round((rnd() * W) / C) * C, y = Math.round((rnd() * H) / C) * C, dir = Math.floor(rnd() * 4) * 2;
    let d = `M${x} ${y}`;
    for (let k = 0; k < 3 + Math.floor(rnd() * 3); k++) {
      const len = 1 + Math.floor(rnd() * 3);
      x += D[dir][0] * C * len; y += D[dir][1] * C * len; d += `L${x} ${y}`;
      dir = (dir + (rnd() < 0.5 ? 1 : 7)) % 8;
    }
    const dur = (2.2 + rnd() * 2.4).toFixed(1), delay = (-rnd() * 4).toFixed(1);
    out += `<path class="trace" d="${d}"/>`
      + `<path class="pulse" pathLength="100" d="${d}" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`;
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.setAttribute('class', 'circuit');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = out;
  return svg;
}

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

  /** Las 6 de MAIN (o de `featured`), completadas con las de más productos si falta alguna. */
  _pick() {
    const bySlug = new Map(this._data.map((m) => [m.slug, m]));
    const asked = (this.getAttribute('featured') || '').split(/[\s,]+/).filter(Boolean);
    const list = (asked.length ? asked : MAIN).map((s) => bySlug.get(s)).filter(Boolean);
    const taken = new Set(list.map((m) => m.slug));
    const rest = this._data.filter((m) => (m.collage || m.image) && !taken.has(m.slug)).sort((a, b) => b.count - a.count);
    return [...list, ...rest].slice(0, 6);
  }

  _build() {
    this._grid.replaceChildren(...this._pick().map((m, i) => this._card(m, i)));
  }

  _card(m, i) {
    const card = el('div', 'card', { 'data-i': i });
    card.append(circuit(i + 3));
    const src = m.collage || m.image;
    if (src) {
      const stage = el('div', 'stage', { 'aria-hidden': 'true' });
      stage.append(el('img', 'prod', { src, alt: '', loading: 'lazy', decoding: 'async' }));
      card.append(stage);
    }
    const body = el('div', 'body');
    // El título no es un encabezado: los h1–h6 los escribe la página (AGENTS.md · Componentes).
    const title = el('p', 'title role-body-xl-strong');
    const a = el('a', 'cover', { href: m.href });
    a.textContent = m.name;
    title.append(a);
    const count = el('p', 'meta role-body');
    count.textContent = T.products(m.count);
    body.append(title, count);
    const go = el('span', 'go', { 'aria-hidden': 'true' });
    const arrow = icon('arrow-up-right');
    arrow.classList.add('icon-md');
    go.append(arrow);
    card.append(body, go);
    return card;
  }
}

ChintBentoCategories.define('chint-bento-categories');
