// EXPLORACIÓN (rama explore/home-direccion). No es un componente del sitio: no entra en dist/ ni tiene nodo en Figma.
// Cards de Categorías de 01 Home, dirección «Patrón vivo»: el patrón está quieto y solo se mueve con hover o foco.
// Bento sin líneas de construcción (solo el circuito, que esquiva el título), en dos tonos (tone): gris · azul (gris con un degradé azul muy suave).
// Cantidad por ancho: 4 laptop · 5 desktop · 6 wide. El producto no se mueve; con hover solo corre el patrón.
// Solo tokens semánticos, para pasar lo elegido a Figma y después a un componente real.
import { ChintElement } from '../../src/base/chint-element.js';
import { getMenuFamilies } from '../../src/data/familias.js';
import { icon, iconStyles } from '../../src/base/icons.js';
import css from './bento-explore.css?inline';

/* Layout «compensado»: dónde va el texto en cada card según el ancho (como las referencias: texto arriba en una,
   abajo en la vecina, producto del otro lado). Índice = orden de la card. Debajo de 900 px, todas arriba a la izquierda. */
const COMP = {
  laptop: ['bottom-center', 'bottom-left', 'top-center', 'bottom-left'],
  desktop: ['bottom-center', 'bottom-left', 'top-center', 'bottom-left', 'top-center'],
  wide: ['bottom-center', 'bottom-left', 'top-center', 'bottom-left', 'top-center', 'bottom-left'],
};
const compFor = (w, i) => (w < 900 ? 'top-left' : (COMP[w < 1300 ? 'laptop' : w < 1600 ? 'desktop' : 'wide'][i] || 'top-left'));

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

class ExploreBento extends ChintElement {
  static styles = iconStyles + css;
  static observedAttributes = ['layout', 'tone'];

  render() {
    this._grid = el('div', 'grid');
    this.shadowRoot.append(this._grid);
    new ResizeObserver(([e]) => { this._w = e.contentRect.width; this._comp(); }).observe(this);
    getMenuFamilies().then((data) => { this._data = data; this.update(); });
  }

  update() {
    if (!this._data) return;
    const layout = this.getAttribute('layout') || 'bento';
    const bySlug = new Map(this._data.map((m) => [m.slug, m]));
    const main = MAIN.map((s) => bySlug.get(s)).filter(Boolean);
    const taken = new Set(main.map((m) => m.slug));
    const rest = this._data.filter((m) => m.image && !taken.has(m.slug)).sort((a, b) => b.count - a.count);
    const list = [...main, ...rest].slice(0, 6);
    this._grid.dataset.layout = layout;
    this._grid.dataset.tone = this.getAttribute('tone') || 'gris';
    this._grid.replaceChildren(...list.map((m, i) => this._card(m, i, layout)));
    this._comp();
  }

  _comp() {
    if (this.getAttribute('layout') !== 'compensado' || !this._w) return;
    this._grid.querySelectorAll('.card').forEach((c, i) => { c.dataset.comp = compFor(this._w, i); });
  }

  _card(m, i, layout) {
    const card = el('div', 'card', { 'data-i': i });
    card.append(circuit(i + 3));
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
    const meta = el('p', 'meta role-body-lg');
    meta.textContent = `${m.count} productos`;
    body.append(title, meta);
    const go = el('span', 'go', { 'aria-hidden': 'true' });
    go.append(icon('arrow-up-right'));
    // Compensado: la flecha va junto a la cantidad, dentro del bloque de texto, no fija en una esquina.
    if (layout === 'compensado') { const foot = el('div', 'foot'); body.lastChild.remove(); foot.append(meta, go); body.append(foot); card.append(body); } else card.append(body, go);
    return card;
  }
}

customElements.get('chint-x-bento') || customElements.define('chint-x-bento', ExploreBento);
