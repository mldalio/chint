// <chint-bento-categories> · Categorías de 01 Home en formato bento (exploración 2026-12-16; toque azul «nodos», 2026-12-17).
// Sin nodo en Figma todavía (TODO diseño). Ver README.md.
// Cards en bg/subtle (como las de familia de Descargas), circuito fino con pads azules sutiles que esquiva el título;
// con hover la card se pone bg/brand y corren los pulsos. Collage de 3 productos entero dentro de la card y flecha
// cuadrada blanca abajo a la izquierda.
// Cantidad por ancho del contenedor: 4 (celular y laptop) · 5 (tablet y desktop) · 6 (wide). El producto no se mueve.
// Datos de src/data/familias.js (imagen: `collage`, o `image` si no hay collage).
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

/** Pistas de circuito (SVG) en px reales de la card (w × h), con una semilla por card. Cada pista entra por un borde y
 *  recorre la card hasta salir por otro; las que terminan adentro lo hacen en un pad (punto), nunca en el aire. Los pads
 *  solo caen en la zona libre (abajo y a la derecha del título). Pulsos quietos hasta el hover o el foco. */
function circuit(seed, w, h) {
  let s = (seed * 7919) % 2147483647 || 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const C = 24; // paso de la grilla, en px
  const D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const snap = (v) => Math.round(v / C) * C;
  const inside = (x, y) => x > 0 && x < w && y > 0 && y < h;
  const free = (x, y) => x > w * 0.4 && x < w - 2 * C && y > h * 0.45 && y < h - 2 * C;
  let out = '';
  let pads = 0;
  // Densidad según el tamaño: las cards chicas llevan menos pistas, un solo pad y menos azul intenso, para que no pesen.
  // ~290 × 290 → 5 pistas · ~600 × 290 → 7 · ~430 × 600 → 9.
  const count = Math.max(4, Math.min(9, Math.round(3 + (w * h) / 40000)));
  const big = count >= 7;
  const maxPads = big ? 3 : 1;
  for (let t = 0; t < count; t++) {
    // Entrada: un borde al azar y dirección hacia adentro (0 → derecha, 2 → abajo, 4 → izquierda, 6 → arriba).
    const edge = Math.floor(rnd() * 4);
    let x = edge === 0 ? 0 : edge === 2 ? w : snap(C + rnd() * (w - 2 * C));
    let y = edge === 1 ? 0 : edge === 3 ? h : snap(C + rnd() * (h - 2 * C));
    const inward = [0, 2, 4, 6][edge];
    let dir = inward;
    const wantsPad = pads < maxPads && t % 3 === 1; // hasta 3 pistas (1 en las chicas) terminan en un pad
    let d = `M${x} ${y}`;
    let pad = null;
    for (let k = 0; k < 14; k++) {
      const len = 2 + Math.floor(rnd() * 4);
      x += D[dir][0] * C * len; y += D[dir][1] * C * len; d += `L${x} ${y}`;
      if (!inside(x, y)) break; // salió por un borde
      if (wantsPad && k >= 1 && free(x, y)) { pad = [x, y]; break; }
      // Gira 45° o sigue derecho, sin alejarse más de 45° de la dirección de entrada (así cruza la card).
      const r = rnd();
      const next = r < 0.35 ? (dir + 1) % 8 : r < 0.7 ? (dir + 7) % 8 : dir;
      const off = Math.min((next - inward + 8) % 8, (inward - next + 8) % 8);
      dir = off <= 1 ? next : inward;
    }
    // Si no salió ni encontró dónde poner el pad, la pista sigue derecho hasta el borde.
    if (!pad && inside(x, y)) {
      while (inside(x, y)) { x += D[dir][0] * C; y += D[dir][1] * C; }
      d += `L${x} ${y}`;
    }
    const dur = (1.4 + rnd() * 0.8).toFixed(2), delay = (-rnd() * 2).toFixed(2);
    // Tres tonos: las pistas con pad (van a la zona vacía) y una de cada tres en azul intenso, otra de cada tres en azul
    // suave y el resto en gris. Así el azul llena los espacios libres y el patrón tiene profundidad.
    // El pulso lleva el mismo tono que su pista, así en hover se siguen distinguiendo.
    const tone = pad || (t % 3 === 0 && (big || t === 0)) ? 'strong' : t % 3 === 2 ? 'soft' : 'muted';
    out += `<path class="trace trace-${tone}" d="${d}"/>`
      // Tren de pulsos (dash 24 cada 200 px) a velocidad pareja: en hover siempre hay alguno pasando.
      + `<path class="pulse pulse-${tone}" d="${d}" stroke-dasharray="24 176" stroke-dashoffset="200" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`;
    if (pad) { out += `<circle class="node" cx="${pad[0]}" cy="${pad[1]}" r="2.5"/>`; pads++; }
  }
  return out;
}

const svgEl = () => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'circuit');
  svg.setAttribute('aria-hidden', 'true');
  return svg;
};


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

  /** Las 7 de la grilla: MAIN (o `featured`), completadas con las de más productos. La primera (Riel DIN) es la destacada. */
  _pick() {
    const bySlug = new Map(this._data.map((m) => [m.slug, m]));
    const asked = (this.getAttribute('featured') || '').split(/[\s,]+/).filter(Boolean);
    const list = (asked.length ? asked : MAIN).map((s) => bySlug.get(s)).filter(Boolean);
    const taken = new Set(list.map((m) => m.slug));
    const rest = this._data.filter((m) => (m.collage || m.image) && !taken.has(m.slug)).sort((a, b) => b.count - a.count);
    return [...list, ...rest].slice(0, COUNT);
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

  _circuits() {
    [...this._grid.children].forEach((card, i) => {
      const { width: w, height: h, left, top } = card.getBoundingClientRect();
      if (!w) return;
      // La zona que el circuito esquiva sigue al texto real del título y la cantidad (los títulos largos son más anchos).
      const body = card.querySelector('.body');
      const range = document.createRange();
      range.selectNodeContents(body);
      const text = range.getBoundingClientRect();
      const pad = (parseFloat(getComputedStyle(body).paddingBottom) || 0) / 2;
      card.style.setProperty('--clear-x', `${Math.round(text.right + pad - left)}px`);
      card.style.setProperty('--clear-y', `${Math.round(text.bottom + pad - top)}px`);
      const svg = card.querySelector('.circuit');
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.innerHTML = circuit(i + 3, Math.round(w), Math.round(h));
    });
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
    // Flecha solo en Mobile (2026-12-17): ahí no hay hover que ponga la card azul, así que indica que se puede tocar.
    // En Desktop no se muestra: toda la card es el link y el hover la pone azul.
    const go = el('span', 'go', { 'aria-hidden': 'true' });
    const arrow = icon('arrow-up-right');
    arrow.classList.add('icon-md');
    go.append(arrow);
    card.append(body, go);
    return card;
  }
}

ChintBentoCategories.define('chint-bento-categories');
