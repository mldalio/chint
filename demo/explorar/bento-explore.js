// EXPLORACIÓN (rama explore/home-direccion). No es un componente del sitio: no entra en dist/ ni tiene nodo en Figma.
// Cards de Categorías de 01 Home, dirección «Patrón vivo»: el patrón está quieto y solo se mueve con hover o foco.
// Tres layouts, inspirados en la sección de referencias de Figma (1796:21831):
//   bento  · una card grande y el resto chicas; la cantidad cambia con el ancho (3 laptop · 4 desktop · 5 wide).
//   centro · grilla pareja, producto centrado sobre un halo con líneas de construcción (anillos y cruz).
//   fila   · cards altas en una fila con scroll; acción cuadrada en la esquina superior izquierda.
// Solo tokens semánticos, para pasar lo elegido a Figma y después a un componente real.
import { ChintElement } from '../../src/base/chint-element.js';
import { getMenuFamilies } from '../../src/data/familias.js';
import { icon, iconStyles } from '../../src/base/icons.js';
import css from './bento-explore.css?inline';

const MAIN = ['riel-din', 'interruptor-caja-moldeada', 'cargador-de-auto-electrico', 'comando-motor'];

const el = (tag, cls, attrs = {}) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) n.setAttribute(k, v === true ? '' : v);
  return n;
};

/** Pistas de circuito (SVG): pistas y nodos quietos; los pulsos solo corren con hover. */
function circuit(seed) {
  let s = (seed * 7919) % 2147483647 || 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const W = 600, H = 400, C = 40;
  const D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  let out = '';
  for (let t = 0; t < 12; t++) {
    let x = Math.round((rnd() * W) / C) * C, y = Math.round((rnd() * H) / C) * C, dir = Math.floor(rnd() * 4) * 2;
    let d = `M${x} ${y}`;
    const a = [x, y];
    for (let k = 0; k < 3 + Math.floor(rnd() * 3); k++) {
      const len = 1 + Math.floor(rnd() * 3);
      x += D[dir][0] * C * len; y += D[dir][1] * C * len; d += `L${x} ${y}`;
      dir = (dir + (rnd() < 0.5 ? 1 : 7)) % 8;
    }
    const dur = (2.2 + rnd() * 2.4).toFixed(1), delay = (-rnd() * 4).toFixed(1);
    out += `<path class="trace" d="${d}"/><circle class="node" cx="${a[0]}" cy="${a[1]}" r="3"/><circle class="node" cx="${x}" cy="${y}" r="3"/>`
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

/** Líneas de construcción alrededor del producto: anillos concéntricos y cruz (como las referencias de Figma). */
function guides() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 400 400');
  svg.setAttribute('class', 'guides');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `
    <path class="g-line" d="M0 200H400M200 0V400M40 120H360M40 280H360"/>
    <circle class="g-ring" cx="200" cy="200" r="70"/>
    <circle class="g-ring g-ring-2" cx="200" cy="200" r="120"/>
    <circle class="g-ring g-ring-3" cx="200" cy="200" r="175"/>
    <circle class="g-dot" cx="200" cy="80" r="4"/><circle class="g-dot" cx="320" cy="200" r="4"/>`;
  return svg;
}

class ExploreBento extends ChintElement {
  static styles = iconStyles + css;
  static observedAttributes = ['layout'];

  render() {
    this._grid = el('div', 'grid');
    this.shadowRoot.append(this._grid);
    getMenuFamilies().then((data) => { this._data = data; this.update(); });
  }

  update() {
    if (!this._data) return;
    const layout = this.getAttribute('layout') || 'bento';
    const bySlug = new Map(this._data.map((m) => [m.slug, m]));
    const main = MAIN.map((s) => bySlug.get(s)).filter(Boolean);
    const taken = new Set(main.map((m) => m.slug));
    const rest = this._data.filter((m) => m.image && !taken.has(m.slug)).sort((a, b) => b.count - a.count);
    const list = [...main, ...rest].slice(0, layout === 'fila' ? 9 : 5);
    this._grid.dataset.layout = layout;
    this._grid.replaceChildren(...list.map((m, i) => this._card(m, i, layout)));
  }

  _card(m, i, layout) {
    const card = el('div', 'card', { 'data-i': i });
    card.append(circuit(i + 3));
    if (layout === 'centro') card.append(guides());
    if (m.image) {
      const stage = el('div', 'stage');
      stage.append(el('img', 'prod', { src: m.image, alt: '', loading: 'lazy' }));
      card.append(stage);
    }
    const body = el('div', 'body');
    const title = el('p', 'title role-heading-3');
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
