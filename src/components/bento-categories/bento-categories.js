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
  const all = [];
  for (let t = 0; t < 12; t++) {
    let x = Math.round((rnd() * W) / C) * C, y = Math.round((rnd() * H) / C) * C, dir = Math.floor(rnd() * 4) * 2;
    let d = `M${x} ${y}`;
    const pts = [];
    for (let k = 0; k < 3 + Math.floor(rnd() * 3); k++) {
      const len = 1 + Math.floor(rnd() * 3);
      x += D[dir][0] * C * len; y += D[dir][1] * C * len; d += `L${x} ${y}`;
      pts.push([x, y]);
      dir = (dir + (rnd() < 0.5 ? 1 : 7)) % 8;
    }
    const dur = (2.2 + rnd() * 2.4).toFixed(1), delay = (-rnd() * 4).toFixed(1);
    out += `<path class="trace" d="${d}"/>`
      + `<path class="pulse" pathLength="100" d="${d}" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`;
    // Variante «nodos»: una de cada tres pistas termina en un pad azul (como una soldadura de placa).
    all.push(...pts);
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.setAttribute('class', 'circuit');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = out;
  svg._points = all; // quiebres de las pistas, para los pads de la variante «nodos»
  return svg;
}

/** Variante «producto»: pistas que nacen debajo del producto (cx, cy, r en px de la card) y se van hacia afuera.
 *  Cada pista empieza con un pad azul pegado al producto. */
function circuitFromProduct(seed, w, h, cx, cy, r) {
  let s = (seed * 7919) % 2147483647 || 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const C = 24;
  const D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const snap = (v) => Math.round(v / C) * C;
  let out = '';
  for (let t = 0; t < 10; t++) {
    const a = (t / 10) * Math.PI * 2 + rnd() * 0.5;
    let x = snap(cx + Math.cos(a) * r * 0.5), y = snap(cy + Math.sin(a) * r * 0.5);
    const x0 = x, y0 = y;
    const out8 = (Math.round(a / (Math.PI / 4)) + 8) % 8; // dirección hacia afuera
    let dir = out8;
    let d = `M${x} ${y}`;
    for (let k = 0; k < 3 + Math.floor(rnd() * 3); k++) {
      const len = 2 + Math.floor(rnd() * 3);
      x += D[dir][0] * C * len; y += D[dir][1] * C * len; d += `L${x} ${y}`;
      // Gira 45° a un lado u otro, sin volver hacia el producto.
      const next = (dir + (rnd() < 0.5 ? 1 : 7)) % 8;
      dir = Math.min((next - out8 + 8) % 8, (out8 - next + 8) % 8) <= 1 ? next : out8;
    }
    const dur = (2.2 + rnd() * 2.4).toFixed(1), delay = (-rnd() * 4).toFixed(1);
    out += `<path class="trace" d="${d}"/>`
      + `<path class="pulse" pathLength="100" d="${d}" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`
      + `<circle class="node" cx="${x0}" cy="${y0}" r="3.5"/>`;
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('class', 'circuit');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = out;
  return svg;
}

/** Variantes de la exploración del toque azul (2026-12-17). Sin atributo: la actual (degradé). */
const VARIANTS = ['degrade', 'nodos', 'producto', 'flecha'];

export class ChintBentoCategories extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['featured', 'variant'];

  render() {
    this._grid = el('div', 'grid');
    this._status = el('p', 'status role-body', { role: 'status' });
    this.shadowRoot.append(this._grid, this._status);
    this._data = null;
    this._load();
  }

  update() { if (this._data) this._build(); }

  get _variant() {
    const v = this.getAttribute('variant');
    return VARIANTS.includes(v) ? v : 'degrade';
  }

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
    // «producto»: el circuito depende de dónde quedó el producto en cada card; se rearma si cambia el tamaño.
    this._ro?.disconnect();
    if (this._variant === 'producto' || this._variant === 'nodos') {
      this._ro = new ResizeObserver(() => {
        cancelAnimationFrame(this._raf);
        this._raf = requestAnimationFrame(() => (this._variant === 'nodos' ? this._nodes() : this._productCircuits()));
      });
      this._ro.observe(this._grid);
    }
  }

  /** «nodos»: 3 pads azules por card, en quiebres de las pistas que se ven (el SVG se recorta con «slice») y que caen en
   *  la zona libre: abajo y a la derecha del título, lejos del borde y de la flecha. */
  _nodes() {
    const W = 600, H = 400, M = 24;
    [...this._grid.children].forEach((card) => {
      const svg = card.querySelector('.circuit');
      const box = card.getBoundingClientRect();
      if (!svg || !box.width) return;
      svg.querySelectorAll('.node').forEach((n) => n.remove());
      const k = Math.max(box.width / W, box.height / H); // escala de «slice»
      const vw = box.width / k, vh = box.height / k, x0 = (W - vw) / 2, y0 = (H - vh) / 2;
      const free = svg._points.filter(([x, y]) => {
        const u = (x - x0) / vw, v = (y - y0) / vh; // posición relativa dentro de la card (0 a 1)
        return u > 0.35 && u < 1 - M / box.width && v > 0.4 && v < 1 - M / box.height;
      });
      const seen = new Set();
      free.filter(([x, y]) => !seen.has(`${x},${y}`) && seen.add(`${x},${y}`)).slice(0, 3).forEach(([x, y]) => {
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('class', 'node');
        c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', String(4 / k));
        svg.append(c);
      });
    });
  }

  _productCircuits() {
    [...this._grid.children].forEach((card, i) => {
      const box = card.getBoundingClientRect();
      if (!box.width) return;
      const stage = card.querySelector('.stage');
      const p = stage ? stage.getBoundingClientRect() : { left: box.right - box.width / 3, top: box.bottom - box.height / 3, width: 0, height: 0 };
      const svg = circuitFromProduct(i + 3, box.width, box.height,
        p.left - box.left + p.width / 2, p.top - box.top + p.height / 2, Math.max(p.width, p.height) / 2);
      card.querySelector('.circuit').replaceWith(svg);
    });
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
    const title = el('p', 'title role-heading-3');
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
