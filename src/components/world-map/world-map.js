// <chint-world-map> · Prueba 2026-12-23, sin nodo en Figma (TODO diseño). Ver README.md.
// Presencia de CHINT en el mundo para «Sobre CHINT» de 01 Home: mapa de puntos (centrado en el Pacífico, Europa a
// la izquierda y América a la derecha) con cinco regiones. Cada región es un círculo con anillos y sus países;
// unas curvas las conectan. Pasar el mouse por una región (o tocarla) la destaca: sus países muestran el nombre y sus
// conexiones se animan. Sin interacción, las regiones se recorren solas cada 4 s. Argentina · Coresa Group se
// despliega al destacarse Sudamérica, con link al sitio de Coresa Group. El mapa es decorativo (aria-hidden); un párrafo oculto resume regiones y países para lectores de pantalla.
import { ChintElement } from '../../base/chint-element.js';
import { landRuns, REGIONS, LINKS, ARGENTINA, CORESA_URL, T, summaryText } from './world-data.js';
import css from './world-map.css?inline';

const CELL = 10;
const W = 144 * CELL;
const H = 52 * CELL;
// Longitud y latitud → coordenadas del mapa (equirrectangular, igual que la grilla).
const px = (lon, lat) => [((((lon + 25) % 360) + 360) % 360) * 4, (75 - lat) * 4];

const AUTO_MS = 4000;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function dotsPath() {
  return landRuns().map(([r, c, l]) => `M${c * CELL + CELL / 2} ${r * CELL + CELL / 2}h${(l - 1) * CELL}`).join('');
}

function hubSvg(region) {
  const [cx, cy] = px(...region.at);
  const r = region.r;
  const arc = (from, to, rr) => {
    const a = (d) => [cx + rr * Math.cos((d * Math.PI) / 180), cy + rr * Math.sin((d * Math.PI) / 180)];
    const [x1, y1] = a(from);
    const [x2, y2] = a(to);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${rr} ${rr} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };
  const countries = region.countries.map(([name, lon, lat, side, home, xy]) => {
    const [x, y] = xy ? [xy.x, xy.y] : px(lon, lat);
    const lx = side === 'l' ? x - 16 : side === 'r' ? x + 16 : x;
    const ly = side === 'b' ? y + 32 : side === 't' ? y - 16 : y + 7;
    const anchor = side === 'l' ? 'end' : side === 'r' ? 'start' : 'middle';
    return `<g class="country${home ? ' home' : ''}">
      ${home ? `<circle class="pulse" cx="${x}" cy="${y}" r="11"/><circle class="pulse pulse-late" cx="${x}" cy="${y}" r="11"/>` : ''}
      <circle class="pin" cx="${x}" cy="${y}" r="${home ? 11 : 7}"/>
      ${home ? '' : `<text class="label" font-size="26" x="${lx}" y="${ly}" text-anchor="${anchor}">${esc(name)}</text>`}
    </g>`;
  }).join('');
  return `<g class="hub" data-region="${region.id}">
    <circle class="glow" cx="${cx}" cy="${cy}" r="${r}"/>
    <circle class="core" cx="${cx}" cy="${cy}" r="${r * 0.42}"/>
    <circle class="ring-outer" cx="${cx}" cy="${cy}" r="${r * 1.2}"/>
    <circle class="ring" cx="${cx}" cy="${cy}" r="${r}"/>
    <g class="spin" style="transform-origin:${cx}px ${cy}px">
      <path class="segment" d="${arc(-80, -40, r)}"/>
      <path class="segment" d="${arc(100, 140, r)}"/>
    </g>
    <circle class="hit" cx="${cx}" cy="${cy}" r="${r * 1.2}"/>
    ${countries}
  </g>`;
}

function linkSvg([a, b, bend]) {
  const [x1, y1] = px(...REGIONS.find((r) => r.id === a).at);
  const [x2, y2] = px(...REGIONS.find((r) => r.id === b).at);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1);
  // Curva hacia arriba (bend −1) o hacia abajo (+1), proporcional a la distancia.
  const cy = my + bend * len * 0.28;
  return `<path class="link" data-a="${a}" data-b="${b}" d="M${x1} ${y1}Q${mx} ${cy.toFixed(1)} ${x2} ${y2}"/>`;
}

export class ChintWorldMap extends ChintElement {
  static styles = css;

  render() {
    const svg = `<svg class="map" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="glow"><stop offset="0" class="glow-a"/><stop offset="1" class="glow-b"/></radialGradient>
      </defs>
      <path class="land" d="${dotsPath()}"/>
      <g class="links">${LINKS.map(linkSvg).join('')}</g>
      ${REGIONS.map(hubSvg).join('')}
    </svg>`;
    const stage = document.createElement('div');
    stage.className = 'stage';
    const frame = document.createElement('div');
    frame.className = 'frame';
    frame.innerHTML = svg;

    // Argentina · Coresa Group: etiqueta que se despliega hacia abajo desde el punto de Argentina cuando Sudamérica
    // está destacada (recorrido o mouse). «Coresa Group» es un link a su sitio. Con el teclado, el link se puede
    // enfocar siempre y la etiqueta se abre al recibir el foco.
    const [ax, ay] = px(...ARGENTINA);
    const badge = document.createElement('div');
    badge.className = 'badge';
    badge.style.setProperty('--x', String(ax / W));
    badge.style.setProperty('--y', String(ay / H));
    const country = document.createElement('span');
    country.className = 'badge-country';
    country.textContent = T.country;
    const partner = document.createElement('span');
    partner.className = 'badge-partner';
    const link = document.createElement('a');
    link.href = CORESA_URL;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = T.partner;
    partner.append(link);
    const role = document.createElement('span');
    role.className = 'badge-role';
    role.textContent = T.role;
    partner.append(role);
    badge.append(country, partner);
    frame.append(badge);
    this._badge = badge;
    // Sobre la etiqueta (o con foco en el link): Sudamérica queda destacada y el recorrido se pausa.
    const hold = () => { this._paused = true; this._select('sa'); };
    badge.addEventListener('pointerenter', hold);
    badge.addEventListener('focusin', hold);
    badge.addEventListener('focusout', () => { this._paused = false; });
    stage.append(frame);

    // Para lectores de pantalla: el mapa es decorativo; esto resume lo que muestra.
    const summary = document.createElement('p');
    summary.className = 'sr-only';
    summary.textContent = summaryText();

    this.shadowRoot.append(stage, summary);

    // Mouse sobre una región: se destaca y el recorrido automático se pausa hasta que el mouse sale del mapa.
    stage.querySelectorAll('.hub').forEach((hub) => {
      hub.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { this._paused = true; this._select(hub.dataset.region); } });
      hub.addEventListener('click', () => { this._paused = true; this._select(hub.dataset.region); });
    });
    stage.addEventListener('pointerleave', () => { this._paused = false; });
    this._svg = frame.querySelector('svg');
    this._select('sa');
  }

  connectedCallback() {
    super.connectedCallback?.();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    // Recorrido automático solo mientras el mapa está a la vista.
    this._io = new IntersectionObserver(([entry]) => {
      clearInterval(this._timer);
      if (entry.isIntersecting) {
        this._timer = setInterval(() => {
          if (this._paused) return;
          const i = REGIONS.findIndex((r) => r.id === this._active);
          this._select(REGIONS[(i + 1) % REGIONS.length].id);
        }, AUTO_MS);
      }
    });
    this._io.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    clearInterval(this._timer);
    this._io?.disconnect();
  }

  _select(id) {
    this._active = id;
    this._svg.querySelectorAll('.hub').forEach((h) => h.toggleAttribute('data-active', h.dataset.region === id));
    this._svg.querySelectorAll('.link').forEach((l) => l.toggleAttribute('data-active', l.dataset.a === id || l.dataset.b === id));
    this._badge.toggleAttribute('data-open', id === 'sa');
  }
}

ChintWorldMap.define('chint-world-map');
