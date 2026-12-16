// Íconos de vidrio de la Home futurista (exploración, rama feat/chint-home-futurista).
// Objetos translúcidos como los del moodboard: cuerpo con degradé azul de marca, brillo curvo arriba, borde de luz y
// sombra proyectada. Grilla de 64. Los colores salen de tokens semánticos (stop-color con var()).
// TODO (diseño): registrar el set en Figma antes de pasarlo a src/base/icons.js.
const SHAPES = {
  shield: { body: '<path d="M32 5 53 12.5V30c0 13-9 23.5-21 29C20 53.5 11 43 11 30V12.5z"/>', mark: '<path d="m22.5 31 7 7 12.5-14" fill="none" stroke-width="4.5"/>' },
  bolt: { body: '<path d="M37 4 13 36h15l-4 24 27-35H36z"/>', mark: '' },
  ev: {
    body: '<rect x="12" y="6" width="32" height="52" rx="8"/><path d="M44 30h5a7 7 0 0 1 7 7v10a4 4 0 0 1-8 0V38"/>',
    mark: '<rect x="18" y="13" width="20" height="14" rx="4" fill="#fff" stroke="none" opacity=".85"/><path d="m29 31-5 8h6l-2 8" fill="none" stroke-width="3.2"/>',
  },
  motor: {
    body: '<g>' + [0, 45, 90, 135].map((a) => `<rect x="26.5" y="4" width="11" height="56" rx="3.5" transform="rotate(${a} 32 32)"/>`).join('') + '</g><circle cx="32" cy="32" r="20"/>',
    mark: '<circle cx="32" cy="32" r="8" fill="#fff" stroke="none" opacity=".8"/>',
  },
  'din-rail': {
    body: '<rect x="15" y="5" width="34" height="54" rx="8"/>',
    mark: '<rect x="22" y="14" width="20" height="20" rx="5" fill="#fff" stroke="none" opacity=".85"/><rect x="26" y="38" width="12" height="12" rx="3" fill="#fff" stroke="none" opacity=".55"/>',
  },
  grid: {
    body: '<rect x="8" y="8" width="22" height="22" rx="7"/><rect x="34" y="8" width="22" height="22" rx="7"/><rect x="8" y="34" width="22" height="22" rx="7"/><rect x="34" y="34" width="22" height="22" rx="7"/>',
    mark: '',
  },
  document: {
    body: '<path d="M16 5h22l13 13v36a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5V10a5 5 0 0 1 5-5z"/>',
    mark: '<path d="M22 32h20M22 40h20M22 24h8" fill="none" stroke-width="3.2"/>',
  },
  download: {
    body: '<circle cx="32" cy="32" r="26"/>',
    mark: '<path d="M32 18v20M23 30l9 9 9-9M22 46h20" fill="none" stroke-width="4"/>',
  },
  gauge: {
    body: '<circle cx="32" cy="32" r="26"/>',
    mark: '<path d="M16 40a16 16 0 0 1 32 0" fill="none" stroke-width="3.5"/><path d="m32 40 9-12" fill="none" stroke-width="4"/><circle cx="32" cy="40" r="3.5" fill="#fff" stroke="none"/>',
  },
  breaker: {
    body: '<rect x="10" y="6" width="44" height="52" rx="9"/>',
    mark: '<rect x="25" y="14" width="14" height="20" rx="4" fill="#fff" stroke="none" opacity=".9"/><rect x="28.5" y="16" width="7" height="9" rx="2.5" fill="#fff" stroke="none" opacity=".6"/><path d="M20 44h24M20 50h24" fill="none" stroke-width="3"/>',
  },
  'air-breaker': {
    body: '<rect x="5" y="10" width="54" height="44" rx="9"/>',
    mark: '<path d="M16 42V30a6 6 0 0 1 12 0v12M36 42V30a6 6 0 0 1 12 0v12" fill="none" stroke-width="3.6"/><path d="M14 47h36" fill="none" stroke-width="3"/>',
  },
  fuse: {
    body: '<rect x="3" y="21" width="58" height="22" rx="11"/>',
    mark: '<path d="M14 32h7l4-6 6 12 6-12 4 6h9" fill="none" stroke-width="3.2"/>',
  },
  switch: {
    body: '<rect x="7" y="7" width="50" height="50" rx="14"/>',
    mark: '<circle cx="32" cy="32" r="13" fill="none" stroke-width="3.2"/><path d="M32 32V19" fill="none" stroke-width="4.5"/>',
  },
  signal: {
    body: '<path d="M13 40a19 19 0 0 1 38 0z"/><rect x="8" y="40" width="48" height="14" rx="5"/>',
    mark: '<path d="M22 33a10 10 0 0 1 7-9" fill="none" stroke-width="3.2"/><path d="M18 47h28" fill="none" stroke-width="3" opacity=".7"/>',
  },
  capacitor: {
    body: '<rect x="8" y="8" width="18" height="48" rx="6"/><rect x="38" y="8" width="18" height="48" rx="6"/>',
    mark: '<path d="M17 20v10M12 25h10M43 25h10" fill="none" stroke-width="3.2"/>',
  },
};

/** Ícono de vidrio de cada familia (slug de macrofamilia, como lo arma `skuToSlug`). */
export const FAMILY_GLASS_ICON = {
  'riel-din': 'din-rail',
  'interruptor-caja-moldeada': 'breaker',
  'interruptor-abierto-en-aire': 'air-breaker',
  'fusible-y-base': 'fuse',
  'seccionador-y-conmutador': 'switch',
  'comando-motor': 'motor',
  senalizacion: 'signal',
  'factor-de-potencia': 'capacitor',
  medicion: 'gauge',
  'cargador-de-auto-electrico': 'ev',
  automatismo: 'bolt',
};

export const glassIconNames = Object.keys(SHAPES);
let uid = 0;

/** SVG (elemento) del ícono de vidrio `name`, o null si no existe. */
export function glassIcon(name) {
  const s = SHAPES[name];
  if (!s) return null;
  const k = `gi${++uid}`;
  const wrap = document.createElement('div');
  wrap.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <g id="${k}s">${s.body}</g>
    <clipPath id="${k}c"><use href="#${k}s"/></clipPath>
    <linearGradient id="${k}b" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0" style="stop-color:color-mix(in srgb, var(--chint-color-bg-accent) 55%, var(--chint-color-bg-page))"/>
      <stop offset="0.5" style="stop-color:var(--chint-color-bg-accent)"/>
      <stop offset="1" style="stop-color:var(--chint-color-bg-brand)"/>
    </linearGradient>
    <linearGradient id="${k}g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${k}r" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/>
    </linearGradient>
    <filter id="${k}f" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="2.6"/></filter>
  </defs>
  <use href="#${k}s" transform="translate(0 4)" filter="url(#${k}f)" style="fill:var(--chint-color-bg-brand)" opacity=".38"/>
  <use href="#${k}s" fill="url(#${k}b)" fill-opacity=".94"/>
  <g clip-path="url(#${k}c)">
    <path d="M0 0H64V34C44 42 22 38 0 26z" fill="url(#${k}g)" opacity=".7"/>
    <ellipse cx="22" cy="14" rx="9" ry="4" fill="#fff" opacity=".55" transform="rotate(-24 22 14)"/>
  </g>
  <use href="#${k}s" fill="none" stroke="url(#${k}r)" stroke-width="1.1"/>
  <g stroke="#fff" stroke-linecap="round" stroke-linejoin="round" fill="#fff" opacity=".96">${s.mark}</g>
</svg>`;
  return wrap.firstElementChild;
}
