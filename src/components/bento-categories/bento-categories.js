// <chint-bento-categories> · Categorías de 01 Home en formato bento (exploración 2026-12-16; toque azul «nodos», 2026-12-17).
// Sin nodo en Figma todavía (TODO diseño). Ver README.md.
// Cards en bg/subtle (como las de familia de Descargas), circuito fino con pads azules sutiles que esquiva el título;
// con hover la card se pone bg/brand y corren los pulsos. Collage de 3 productos entero dentro de la card y flecha
// cuadrada blanca abajo a la izquierda.
// Cantidad por ancho del contenedor: 4 (celular y laptop) · 5 (tablet y desktop) · 6 (wide). El producto no se mueve.
// Datos de src/data/familias.js (imagen: `collage`, o `image` si no hay collage).
import { ChintElement } from '../../base/chint-element.js';
import { getMenuFamilies } from '../../data/familias.js';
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

/** Un solo circuito para todo el bento, en px de la grilla (W × H). `cards`: rectángulos de cada card visible en esas
 *  coordenadas. Cada card muestra su parte (mismo dibujo, viewBox corrido), así las pistas siguen de una card a la otra
 *  a través del espacio entre cards y la red se lee como una sola forma.
 *  - Buses (azul intenso): pocas pistas largas que cruzan toda la grilla de borde a borde.
 *  - Suaves (azul claro) y grises: completan la red, también de borde a borde.
 *  - Pads: ramitas cortas que salen de un bus dentro de una card y terminan en un punto en su zona libre (abajo y a la
 *    derecha del título). 1 por card chica, hasta 2 por card grande. Ninguna pista termina en el aire. */
function network(seed, W, H, cards) {
  let s = (seed * 7919) % 2147483647 || 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const C = 24; // paso de la grilla, en px
  const D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const snap = (v) => Math.round(v / C) * C;
  const inside = (x, y) => x > 0 && x < W && y > 0 && y < H;
  const cardAt = (x, y) => cards.find((c) => x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h);
  const free = (c, x, y) => x > c.x + c.w * 0.4 && x < c.x + c.w - 2 * C && y > c.y + c.h * 0.45 && y < c.y + c.h - 2 * C;
  const traces = [];

  /** Pista que entra por un borde de la grilla y la cruza hasta salir; devuelve sus vértices. */
  const walk = (edge, minLen, maxLen) => {
    let x = edge === 0 ? 0 : edge === 2 ? W : snap(C + rnd() * (W - 2 * C));
    let y = edge === 1 ? 0 : edge === 3 ? H : snap(C + rnd() * (H - 2 * C));
    const inward = [0, 2, 4, 6][edge];
    let dir = inward;
    const pts = [[x, y]];
    for (let k = 0; k < 60 && (k === 0 || inside(x, y)); k++) {
      const len = minLen + Math.floor(rnd() * (maxLen - minLen + 1));
      x += D[dir][0] * C * len; y += D[dir][1] * C * len;
      pts.push([x, y]);
      const r = rnd();
      const next = r < 0.3 ? (dir + 1) % 8 : r < 0.6 ? (dir + 7) % 8 : dir;
      const off = Math.min((next - inward + 8) % 8, (inward - next + 8) % 8);
      dir = off <= 1 ? next : inward; // nunca más de 45° fuera de la dirección de entrada: cruza la grilla
    }
    return pts;
  };

  // Cantidades según el área de la grilla (1360 × 600 → 4 buses, 5 suaves, 7 grises).
  const area = (W * H) / 200000;
  const nBus = Math.max(2, Math.min(6, Math.round(area)));
  // Buses: alternan entrada por la izquierda y por arriba, para que se crucen.
  for (let t = 0; t < nBus; t++) traces.push({ tone: 'strong', pts: walk(t % 2 ? 1 : 0, 3, 7) });
  for (let t = 0; t < Math.round(nBus * 1.25); t++) traces.push({ tone: 'soft', pts: walk(Math.floor(rnd() * 4), 2, 5) });
  for (let t = 0; t < Math.round(nBus * 1.75); t++) traces.push({ tone: 'muted', pts: walk(Math.floor(rnd() * 4), 2, 5) });

  // Pads: ramitas que salen de un vértice de bus dentro de una card hacia su zona libre.
  const pads = new Map();
  const nodes = [];
  for (const bus of traces.filter((t) => t.tone === 'strong')) {
    for (const [vx, vy] of bus.pts) {
      const c = cardAt(vx, vy);
      if (!c) continue;
      const max = c.w * c.h > 150000 ? 2 : 1;
      if ((pads.get(c) ?? 0) >= max) continue;
      // Ramita de 2 o 3 tramos que se va a 45° hacia abajo o la derecha; vale si termina en la zona libre de la card.
      let x = vx, y = vy;
      const dir = [1, 0, 2, 7][Math.floor(rnd() * 4)];
      const pts = [[x, y]];
      for (let k = 0; k < 2 + Math.floor(rnd() * 2); k++) { x += D[dir][0] * C * 2; y += D[dir][1] * C * 2; pts.push([x, y]); }
      if (!free(c, x, y)) continue;
      traces.push({ tone: 'strong', pts });
      nodes.push([x, y]);
      pads.set(c, (pads.get(c) ?? 0) + 1);
    }
  }

  let out = '';
  for (const { tone, pts } of traces) {
    const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
    const dur = (1.4 + rnd() * 0.8).toFixed(2), delay = (-rnd() * 2).toFixed(2);
    // Tren de pulsos (dash 24, cada 200 px) a velocidad pareja: siempre hay alguno pasando por la card en hover.
    out += `<path class="trace trace-${tone}" d="${d}"/>`;
    if (tone !== 'muted') out += `<path class="pulse pulse-${tone}" d="${d}" stroke-dasharray="24 176" stroke-dashoffset="200" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`;
  }
  for (const [x, y] of nodes) out += `<circle class="node" cx="${x}" cy="${y}" r="2.5"/>`;
  return out;
}

const svgEl = () => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'circuit');
  svg.setAttribute('aria-hidden', 'true');
  return svg;
};


export class ChintBentoCategories extends ChintElement {
  static styles = css;
  static observedAttributes = ['featured'];

  render() {
    this._grid = el('div', 'grid');
    this._status = el('p', 'status role-body', { role: 'status' });
    this.shadowRoot.append(this._grid, this._status);
    this._data = null;
    this._load();
  }

  update() { if (this._data) this._build(); }

  disconnectedCallback() { this._ro?.disconnect(); }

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
    // El circuito se dibuja con el tamaño real de cada card; se rearma si cambia el tamaño.
    this._ro?.disconnect();
    this._ro = new ResizeObserver(() => {
      cancelAnimationFrame(this._raf);
      this._raf = requestAnimationFrame(() => this._circuits());
    });
    this._ro.observe(this._grid);
  }

  /** Dibuja el circuito de toda la grilla y le da a cada card su parte (viewBox en la posición de la card). */
  _circuits() {
    const grid = this._grid.getBoundingClientRect();
    const cards = [...this._grid.children].map((el) => {
      const r = el.getBoundingClientRect();
      return { el, x: Math.round(r.left - grid.left), y: Math.round(r.top - grid.top), w: Math.round(r.width), h: Math.round(r.height) };
    }).filter((c) => c.w > 0);
    if (!cards.length) return;
    const markup = network(7, Math.round(grid.width), Math.round(grid.height), cards);
    for (const c of cards) {
      // La zona que el circuito esquiva sigue al bloque real del título y la cantidad (los títulos largos son más anchos).
      // Se mide el texto (Range), no la caja, que es más ancha que el título.
      const range = document.createRange();
      range.selectNodeContents(c.el.querySelector('.body'));
      const text = range.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(c.el.querySelector('.body')).paddingBottom) || 0;
      const body = { right: text.right + pad / 2, bottom: text.bottom + pad / 2 };
      const card = c.el.getBoundingClientRect();
      c.el.style.setProperty('--clear-x', `${Math.round(body.right - card.left)}px`);
      c.el.style.setProperty('--clear-y', `${Math.round(body.bottom - card.top)}px`);
      const svg = c.el.querySelector('.circuit');
      svg.setAttribute('viewBox', `${c.x} ${c.y} ${c.w} ${c.h}`);
      svg.innerHTML = markup;
    }
  }

  _card(m, i) {
    const card = el('div', 'card', { 'data-i': i });
    card.append(svgEl());
    const src = m.collage || m.image;
    if (src) {
      const stage = el('div', 'stage', { 'aria-hidden': 'true' });
      stage.append(el('img', 'prod', { src, alt: '', loading: 'lazy', decoding: 'async' }));
      card.append(stage);
    }
    const body = el('div', 'body');
    // El título no es un encabezado: los h1–h6 los escribe la página (AGENTS.md · Componentes).
    const title = el('p', 'title role-heading-3');
    const a = el('a', 'cover', { href: m.href });
    a.textContent = m.name;
    title.append(a);
    const count = el('p', 'meta role-body');
    count.textContent = T.products(m.count);
    body.append(title, count);
    // Sin flecha por ahora (2026-12-17): toda la card es el link y con hover se pone azul. TODO (equipo): ¿indicador en touch?
    card.append(body);
    return card;
  }
}

ChintBentoCategories.define('chint-bento-categories');
