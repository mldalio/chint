// <chint-world-map> · Prueba 2026-12-23, sin nodo en Figma (TODO diseño). Ver README.md.
// Presencia de CHINT en el mundo para «Sobre CHINT» de 01 Home: mapa de puntos (centrado en el Pacífico, Europa a
// la izquierda y América a la derecha) con cinco regiones. Cada región es un círculo con anillos y sus países;
// unas curvas las conectan. Pasar el mouse por una región (o tocarla) la destaca: sus países muestran el nombre y sus
// conexiones se animan. Sin interacción, las regiones se recorren solas cada 4 s. Argentina · Coresa Group lleva un
// globo fijo. El mapa es decorativo (aria-hidden); un párrafo oculto resume regiones y países para lectores de pantalla.
import { ChintElement } from '../../base/chint-element.js';
import css from './world-map.css?inline';

// Tierra en una grilla de 2,5° (144 × 52), desde 25° O y 75° N. Generada desde Natural Earth 110m land (dominio
// público). Cada fila: tramos «inicio.largo» en base 36.
const LAND = ['0.2,v.2,17.c,1u.1,2w.4,38.2,3b.1,3o.c', '0.1,v.2,11.3,15.l,1r.8,2a.1,2j.1,2z.5,37.2,3a.7,3p.b', 'h.8,v.1,x.4,12.1,14.16,2f.l,31.1,33.1,38.3,3c.2,3g.3,3p.a', '3.1,f.9,p.1,s.1m,2g.w,3g.5,3p.7', '2.1,e.4,j.1q,2i.s,3b.1,3d.1,3h.3,3p.5', 'c.5,j.1i,22.5,2g.s,3f.2,3q.3', 'c.5,j.1c,22.1,2h.4,2r.i,3f.4,3k.1', '8.1,d.1,f.1,i.1b,20.3,2i.1,2t.i,3f.6', '6.2,9.1,d.1h,20.2,2u.j,3e.9', '8.1m,2v.t', '8.1m,2w.m,3j.1,3m.3', '9.d,n.1,p.5,v.y,2w.o', '9.4,e.1,g.5,q.3,u.y,1v.1,2w.m', '6.5,f.2,i.4,n.2,q.4,w.u,1u.1,2w.l', '6.4,g.1,i.1,l.9,w.p,1o.1,1u.1,2x.j', 'a.4,n.z,1p.1,1s.2,2x.j', '7.7,o.y,1r.1,2z.g', '6.b,i.3,m.1,o.z,2z.1,31.c', '6.n,u.t,30.8,3d.1', '4.k,p.5,w.q,32.5,3d.1', '4.k,p.8,11.k,1m.1,33.4', '3.m,q.8,12.7,1b.6,34.3,3a.1', '4.l,q.7,13.5,1c.4,1h.1,34.4,39.2,3h.2', '3.n,r.4,13.4,1d.4,1m.1,37.4', '3.q,14.2,1d.5,1m.2,3a.3', '4.n,t.1,14.2,1d.1,1f.2,3g.1,3i.1', '5.p,1d.1,1o.1,3d.1,3f.7', '6.5,c.i,16.1,1e.1,3f.8', 'e.f,1d.2,1j.2,3f.b', 'e.e,1e.2,1i.3,3e.c', 'e.d,1e.2,1i.3,1m.1,1q.2,3e.e', 'e.c,1f.1,1m.1,1s.4,3e.h', 'f.b,1g.1,1t.4,3e.i', 'f.b,1l.2,1o.1,1u.1,3e.i', 'f.b,3f.g', 'f.b,t.1,1q.2,3f.f', 'f.b,s.2,1n.6,1v.1,3h.d', 'f.9,s.2,1n.a,3i.c', 'f.9,r.2,1k.e,3i.c', 'g.8,r.2,1j.f,3i.a', 'g.7,1j.g,3i.9', 'h.6,1k.f,3h.9', 'h.5,1k.f,3h.9', 'h.3,1k.4,1s.7,3h.8', '1u.4,3h.6', '1w.1,28.1,3h.5', '1w.1,27.1,3g.4', '26.1,3h.3', '25.1,3g.3', '3g.3', '3g.2,3m.1', '3h.2'];
const CELL = 10;
const W = 144 * CELL;
const H = 52 * CELL;
// Longitud y latitud → coordenadas del mapa (equirrectangular, igual que la grilla).
const px = (lon, lat) => [((((lon + 25) % 360) + 360) % 360) * 4, (75 - lat) * 4];

// Regiones y países de la referencia del equipo (2026-12-23). TODO (equipo): confirmar la lista y pasarla a datos.
// side: de qué lado del punto va el nombre (r · l · t · b). Europa va en posiciones esquemáticas ({ x, y } en
// unidades del mapa): en escala real sus países quedan encimados.
const REGIONS = [
  { id: 'eu', name: 'Europa', at: [24, 51], r: 70, countries: [
    ['Reino Unido', { x: 150, y: 52 }, 0, 'l'], ['Países Bajos', { x: 196, y: 40 }, 0, 't'], ['Polonia', { x: 250, y: 58 }, 0, 'r'],
    ['Francia', { x: 150, y: 100 }, 0, 'l'], ['República Checa', { x: 214, y: 90 }, 0, 'r'], ['Rumania', { x: 262, y: 124 }, 0, 'r'],
    ['España', { x: 140, y: 146 }, 0, 'l'], ['Italia', { x: 206, y: 150 }, 0, 'r'], ['Turquía', { x: 300, y: 168 }, 0, 'r']] },
  { id: 'af', name: 'África y Medio Oriente', at: [27.5, 6], r: 80, countries: [
    ['Egipto', 30, 27, 'l'], ['Arabia Saudita', 45, 23, 'b'], ['Emiratos Árabes', 54, 25, 'r'], ['Nigeria', 8, 9, 'l'], ['Kenia', 38, 0, 'r']] },
  { id: 'as', name: 'Asia Pacífico', at: [104, 18], r: 108, countries: [
    ['Kazajistán', 67, 48, 'r'], ['India', 78, 22, 'l'], ['Corea del Sur', 127, 37, 'r'], ['Shanghái', 121, 31, 'r'], ['Hong Kong', 114, 22, 'r'],
    ['Vietnam', 106, 15, 'r'], ['Malasia', 102, 4, 'l'], ['Singapur', 104, 0, 'r'], ['Indonesia', 112, -6, 'r']] },
  { id: 'na', name: 'Norteamérica', at: [-100, 40], r: 92, countries: [
    ['Canadá', -100, 56, 'r'], ['Estados Unidos', -98, 38, 'r'], ['México', -102, 23, 'r']] },
  { id: 'sa', name: 'Sudamérica', at: [-62, -20], r: 92, countries: [
    ['Perú', -75, -10, 'l'], ['Brasil', -50, -11, 'r'], ['Argentina', -64, -35, 'l', true]] },
];
const LINKS = [['eu', 'as', -1], ['eu', 'na', -1], ['af', 'as', 1], ['as', 'na', -1], ['as', 'sa', 1], ['af', 'sa', 1], ['eu', 'af', -1]];
// Textos provisorios de la prueba. TODO (equipo): revisar.
const T = {
  country: 'Argentina',
  partner: 'Coresa Group',
  role: ' · Representante exclusivo',
  summary: 'Presencia de CHINT en el mundo.',
};
const AUTO_MS = 4000;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function dotsPath() {
  let d = '';
  LAND.forEach((row, r) => {
    if (!row) return;
    const y = r * CELL + CELL / 2;
    for (const run of row.split(',')) {
      const [s, l] = run.split('.').map((v) => parseInt(v, 36));
      d += `M${s * CELL + CELL / 2} ${y}h${(l - 1) * CELL}`;
    }
  });
  return d;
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
  const countries = region.countries.map(([name, lon, lat, side, home]) => {
    const [x, y] = typeof lon === 'object' ? [lon.x, lon.y] : px(lon, lat);
    const lx = side === 'l' ? x - 16 : side === 'r' ? x + 16 : x;
    const ly = side === 'b' ? y + 32 : side === 't' ? y - 16 : y + 7;
    const anchor = side === 'l' ? 'end' : side === 'r' ? 'start' : 'middle';
    return `<g class="country${home ? ' home' : ''}">
      ${home ? `<circle class="pulse" cx="${x}" cy="${y}" r="11"/><circle class="pulse pulse-late" cx="${x}" cy="${y}" r="11"/>` : ''}
      <circle class="pin" cx="${x}" cy="${y}" r="${home ? 11 : 7}"/>
      ${home ? '' : `<text class="label" font-size="22" x="${lx}" y="${ly}" text-anchor="${anchor}">${esc(name)}</text>`}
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

    // Argentina · Coresa Group: globo fijo junto al punto de Argentina, siempre a la vista.
    const [ax, ay] = px(-64, -35);
    const badge = document.createElement('div');
    badge.className = 'badge';
    badge.setAttribute('aria-hidden', 'true');
    badge.style.setProperty('--x', String(ax / W));
    badge.style.setProperty('--y', String(ay / H));
    const country = document.createElement('span');
    country.className = 'badge-country';
    country.textContent = T.country;
    const partner = document.createElement('span');
    partner.className = 'badge-partner';
    partner.textContent = T.partner;
    const role = document.createElement('span');
    role.className = 'badge-role';
    role.textContent = T.role;
    partner.append(role);
    badge.append(country, partner);
    frame.append(badge);
    stage.append(frame);

    // Para lectores de pantalla: el mapa es decorativo; esto resume lo que muestra.
    const summary = document.createElement('p');
    summary.className = 'sr-only';
    summary.textContent = [T.summary, ...REGIONS.map((reg) => `${reg.name}: ${reg.countries.map(([n]) => n).join(', ')}.`), `${T.country}: ${T.partner}${T.role}.`].join(' ');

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
  }
}

ChintWorldMap.define('chint-world-map');
