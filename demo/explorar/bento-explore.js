// EXPLORACIÓN (rama explore/home-direccion). No es un componente del sitio: no entra en dist/ ni tiene nodo en Figma.
// Tres direcciones para las cards de Categorías de 01 Home, con los mismos datos (src/data/familias.js):
//   fill    · Rellenos + giro: cada card con su relleno de color; al pasar el mouse el producto gira (como hims.com).
//   pattern · Patrón vivo: pistas de circuito con pulsos lentos dentro de cada card; con hover se encienden.
//   glass   · Objeto de vidrio: ícono glass grande cortado por el borde (moodboard), que se desplaza con hover.
// Solo tokens semánticos, para que lo elegido se pueda pasar a Figma y después a un componente real.
import { ChintElement } from '../../src/base/chint-element.js';
import { getMenuFamilies } from '../../src/data/familias.js';
import { icon, iconStyles } from '../../src/base/icons.js';
import { glassSvg } from '../../src/base/icons-glass.js';
import '../../src/components/icon-glass/icon-glass.js';
import css from './bento-explore.css?inline';

const MAIN = ['riel-din', 'interruptor-caja-moldeada', 'cargador-de-auto-electrico', 'comando-motor'];
const ICON = { 'riel-din': 'din-rail', 'interruptor-caja-moldeada': 'breaker', 'cargador-de-auto-electrico': 'ev', 'comando-motor': 'motor', medicion: 'gauge', 'fusible-y-base': 'fuse' };
const AREAS = ['a', 'b', 'c', 'd', 'e', 'f'];
// Relleno de cada card en la dirección «fill» (la grande en azul de marca).
const FILLS = ['brand', 'brand-subtle', 'soft', 'accent-subtle', 'subtle', 'brand-subtle'];

const el = (tag, cls, attrs = {}) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) n.setAttribute(k, v === true ? '' : v);
  return n;
};

/** Pistas de circuito (SVG) con nodos y pulsos de luz. Misma idea que pattern-circuit, más chico, para una card. */
function circuit(seed) {
  let s = seed * 7919 % 2147483647 || 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const W = 600, H = 400, C = 40;
  const D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  let out = '';
  for (let t = 0; t < 14; t++) {
    let x = Math.round(rnd() * W / C) * C, y = Math.round(rnd() * H / C) * C, dir = Math.floor(rnd() * 4) * 2;
    let d = `M${x} ${y}`;
    const a = [x, y];
    for (let k = 0; k < 3 + Math.floor(rnd() * 3); k++) {
      const len = 1 + Math.floor(rnd() * 3);
      x += D[dir][0] * C * len; y += D[dir][1] * C * len; d += `L${x} ${y}`;
      dir = (dir + (rnd() < 0.5 ? 1 : 7)) % 8;
    }
    const dur = (9 + rnd() * 9).toFixed(1), delay = (-rnd() * 12).toFixed(1);
    out += `<path class="trace" d="${d}"/><circle class="node" cx="${a[0]}" cy="${a[1]}" r="3"/><circle class="node" cx="${x}" cy="${y}" r="3"/>`
      + `<path class="pulse" pathLength="100" d="${d}" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`;
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.setAttribute('class', 'circuit');
  svg.innerHTML = out;
  return svg;
}

/** Solo la pieza de vidrio del ícono glass: sin la forma azul sólida de atrás (pedido 2026-12-16). */
function glassOnly(name) {
  const src = glassSvg(name);
  if (!src) return null;
  const wrap = document.createElement('div');
  wrap.innerHTML = src;
  const svg = wrap.firstElementChild;
  svg.querySelectorAll(':scope > use, g[clip-path] > use').forEach((u) => { if (u.getAttribute('href')?.endsWith('b')) u.remove(); });
  // Sin la forma de atrás el vidrio queda muy claro: un velo de marca más presente y un borde de luz.
  const tint = svg.querySelector('g[clip-path] > rect:last-child');
  if (tint) { tint.setAttribute('opacity', '1'); tint.style.fill = 'color-mix(in srgb, var(--chint-color-bg-brand) 55%, var(--chint-color-bg-page))'; }
  svg.setAttribute('class', 'glass-only');
  return svg;
}

class ExploreBento extends ChintElement {
  static styles = iconStyles + css;
  static observedAttributes = ['variant'];

  render() {
    this._grid = el('div', 'bento');
    this.shadowRoot.append(this._grid);
    getMenuFamilies().then((data) => { this._data = data; this.update(); });
  }

  update() {
    if (!this._data) return;
    const bySlug = new Map(this._data.map((m) => [m.slug, m]));
    const main = MAIN.map((s) => bySlug.get(s)).filter(Boolean);
    const taken = new Set(main.map((m) => m.slug));
    const extra = this._data.filter((m) => m.image && !taken.has(m.slug)).sort((a, b) => b.count - a.count).slice(0, 2);
    this._grid.dataset.variant = this.getAttribute('variant') || 'fill';
    this._grid.replaceChildren(...[...main, ...extra].map((m, i) => this._card(m, i)));
  }

  _card(m, i) {
    const variant = this._grid.dataset.variant;
    const big = i === 0;
    const card = el('div', 'card', { 'data-big': big || null, 'data-fill': FILLS[i] });
    card.style.gridArea = AREAS[i];

    const v2 = variant === 'pattern2';
    if (variant === 'pattern' || v2) card.append(circuit(i + 3));
    if (variant === 'glass' && !big) card.append(el('chint-icon-glass', 'hero-glass', { icon: ICON[m.slug] || 'breaker', 'aria-hidden': 'true' }));
    if (m.image && (variant !== 'glass' || big)) card.append(el('img', 'prod', { src: m.image, alt: '', loading: 'lazy' }));

    const body = el('div', 'body');
    // v2: sin ícono; alcanzan el patrón y la foto (pedido 2026-12-16).
    if (v2) { /* sin ícono */ } else if (variant !== 'glass' || big) body.append(el('chint-icon-glass', 'glass', { icon: ICON[m.slug] || 'breaker', size: 'sm' }));
    // v2: todos los títulos del mismo tamaño.
    const title = el('p', v2 ? 'title role-heading-3' : big ? 'title role-heading-2' : 'title role-body-xl-strong');
    const a = el('a', 'cover', { href: m.href });
    a.textContent = m.name;
    title.append(a);
    const meta = el('p', 'meta role-body-sm');
    meta.textContent = `${m.count} productos`;
    body.append(title, meta);

    const go = el('span', 'go', { 'aria-hidden': 'true' });
    go.append(icon('arrow-up-right'));
    card.append(body, go);
    return card;
  }
}

customElements.get('chint-x-bento') || customElements.define('chint-x-bento', ExploreBento);
