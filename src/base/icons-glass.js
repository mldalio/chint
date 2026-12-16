// Íconos «glass» (exploración, sin nodo en Figma todavía). Estilo glassmorphism plano, como el moodboard del equipo:
// una forma de azul de marca sólido detrás y otra de vidrio esmerilado delante; donde se cruzan, el azul se difumina.
// Sin base ni sombra: conviven con los patrones de fondo. Grilla de 64. Los colores salen de tokens semánticos.
// Cada ícono: back (forma sólida), front (forma de vidrio) y mark (detalle blanco sobre el vidrio).
// TODO (diseño): registrar el set en Figma antes de pasarlo a src/base/icons.js.
const W = 'fill="none" stroke-width="3.4"';
const dot = (x, y, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="none"/>`;

const SHAPES = {
  // ── Familias de producto ──
  'din-rail': {
    back: '<rect x="3" y="12" width="58" height="13" rx="5"/>',
    front: '<rect x="15" y="20" width="28" height="40" rx="8"/>',
    mark: `<rect x="23" y="29" width="12" height="14" rx="3.5" fill="#fff" stroke="none"/><path d="M22 51h14" ${W}/>`,
  },
  breaker: {
    back: '<rect x="24" y="4" width="34" height="44" rx="9"/>',
    front: '<rect x="6" y="16" width="38" height="44" rx="10"/>',
    mark: `<rect x="18" y="26" width="14" height="19" rx="4" fill="#fff" stroke="none"/><path d="M15 52h20" ${W}/>`,
  },
  'air-breaker': {
    back: '<rect x="16" y="4" width="44" height="34" rx="9"/>',
    front: '<rect x="4" y="22" width="52" height="36" rx="10"/>',
    mark: `<path d="M16 50V38M28 50V38M40 50V38" ${W}/><path d="M12 32h32" ${W}/>`,
  },
  fuse: {
    back: '<rect x="4" y="34" width="56" height="20" rx="7"/>',
    front: '<rect x="8" y="10" width="48" height="30" rx="15"/>',
    mark: `<path d="M17 25h7l4-7 6 14 4-7h9" ${W}/>`,
  },
  switch: {
    back: '<circle cx="42" cy="26" r="20"/>',
    front: '<rect x="4" y="26" width="46" height="28" rx="14"/>',
    mark: '<circle cx="18" cy="40" r="8" fill="#fff" stroke="none"/>',
  },
  motor: {
    back: '<circle cx="40" cy="24" r="20"/>',
    front: '<circle cx="26" cy="38" r="22"/>',
    mark: `<circle cx="26" cy="38" r="5.5" fill="#fff" stroke="none"/>${dot(26, 25.5)}${dot(26, 50.5)}${dot(13.5, 38)}${dot(38.5, 38)}`,
  },
  signal: {
    back: '<rect x="4" y="38" width="56" height="20" rx="7"/>',
    front: '<path d="M12 44V32a20 20 0 0 1 40 0v12z"/>',
    mark: `<path d="M21 33a11 11 0 0 1 8-10" ${W}/>`,
  },
  capacitor: {
    back: '<rect x="34" y="4" width="24" height="46" rx="9"/>',
    front: '<rect x="6" y="14" width="28" height="46" rx="9"/>',
    mark: `<path d="M20 28v14M13 35h14" ${W}/>`,
  },
  gauge: {
    back: '<circle cx="42" cy="22" r="18"/>',
    front: '<circle cx="26" cy="38" r="22"/>',
    mark: `<path d="M13 46a13 13 0 0 1 26 0" ${W}/><path d="m26 46 7-10" ${W}/>${dot(26, 46, 3.4)}`,
  },
  bolt: {
    back: '<circle cx="42" cy="22" r="19"/>',
    front: '<path d="M33 6 12 36h14l-3 22 25-33H34z" stroke-linejoin="round"/>',
    mark: '',
  },
  ev: {
    back: '<circle cx="44" cy="22" r="18"/>',
    front: '<rect x="8" y="14" width="34" height="46" rx="10"/>',
    mark: `<path d="m27 25-8 12h8l-3 12" ${W} stroke-linejoin="round"/>`,
  },
  shield: {
    back: '<path d="M40 4 58 10v16c0 11-8 20-18 24-10-4-18-13-18-24V10z" transform="translate(0 0)"/>',
    front: '<path d="M26 14 44 20v16c0 11-8 20-18 24-10-4-18-13-18-24V20z" transform="translate(-2 0)"/>',
    mark: `<path d="m17 36 6 6 10-12" ${W}/>`,
  },
  grid: {
    back: '<rect x="26" y="4" width="34" height="34" rx="10"/>',
    front: '<rect x="4" y="26" width="34" height="34" rx="10"/>',
    mark: '',
  },
  // ── Contenido: blog, descargas, contacto, catálogo ──
  blog: {
    back: '<circle cx="44" cy="22" r="18"/>',
    front: '<path d="M8 24a9 9 0 0 1 9-9h22a9 9 0 0 1 9 9v16a9 9 0 0 1-9 9H26l-9 8v-8a9 9 0 0 1-9-9z"/>',
    mark: `<path d="M18 27h20M18 36h12" ${W}/>`,
  },
  download: {
    back: '<rect x="4" y="6" width="36" height="32" rx="8"/>',
    front: '<rect x="18" y="22" width="42" height="36" rx="9"/>',
    mark: `<path d="M39 31v14M33 40l6 6 6-6" ${W}/>`,
  },
  contact: {
    back: '<circle cx="32" cy="22" r="16"/>',
    front: '<path d="M6 60v-8a16 16 0 0 1 16-16h20a16 16 0 0 1 16 16v8z"/>',
    mark: `<path d="M24 50h16" ${W}/>`,
  },
  catalog: {
    back: '<rect x="28" y="4" width="30" height="46" rx="8"/>',
    front: '<rect x="6" y="14" width="32" height="46" rx="8"/>',
    mark: `<path d="M14 28h16M14 37h16M14 46h9" ${W}/>`,
  },
  document: {
    back: '<rect x="26" y="4" width="32" height="42" rx="8"/>',
    front: '<path d="M10 20a8 8 0 0 1 8-8h12l12 12v28a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z"/>',
    mark: `<path d="M19 38h16M19 47h10" ${W}/>`,
  },
  datasheet: {
    back: '<rect x="28" y="4" width="30" height="40" rx="8"/>',
    front: '<rect x="6" y="14" width="36" height="46" rx="9"/>',
    mark: `<path d="M15 28h18M15 37h18" ${W}/><path d="M16 52v-5M24 52v-9M32 52v-7" ${W}/>`,
  },
  manual: {
    back: '<circle cx="44" cy="20" r="16"/>',
    front: '<rect x="6" y="14" width="38" height="46" rx="9"/>',
    mark: `${dot(16, 27)}${dot(16, 37)}${dot(16, 47)}<path d="M24 27h12M24 37h12M24 47h8" ${W}/>`,
  },
  ce: {
    back: '<circle cx="46" cy="20" r="16"/>',
    front: '<rect x="4" y="16" width="48" height="42" rx="12"/>',
    mark: `<path d="M26 30a8 8 0 1 0 0 14" ${W}/><path d="M43 30h-9v14h9M34 37h7" ${W}/>`,
  },
  iram: {
    back: '<path d="M30 40 20 62l10-5 10 5-6-22z"/>',
    front: '<circle cx="32" cy="26" r="22"/>',
    mark: `<path d="m21 27 8 8 14-16" ${W}/>`,
  },
  cad: {
    back: '<rect x="24" y="4" width="34" height="38" rx="8"/>',
    front: '<rect x="4" y="16" width="44" height="44" rx="10"/>',
    mark: `<path d="M14 50V28l22 22z" ${W} stroke-linejoin="round"/><path d="M14 28h7" ${W}/>`,
  },
  location: {
    back: '<rect x="4" y="40" width="56" height="18" rx="7"/>',
    front: '<path d="M32 4a16 16 0 0 1 16 16c0 12-16 32-16 32S16 32 16 20A16 16 0 0 1 32 4z"/>',
    mark: '<circle cx="32" cy="20" r="6" fill="#fff" stroke="none"/>',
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

/** Texto SVG del ícono `name`, o null si no existe. */
export function glassSvg(name) {
  const s = SHAPES[name];
  if (!s) return null;
  const k = `gi${++uid}`;
  return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <g id="${k}b">${s.back}</g>
    <g id="${k}f">${s.front}</g>
    <clipPath id="${k}c">${s.front}</clipPath>
    <filter id="${k}z" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
  </defs>
  <use href="#${k}b" style="fill:var(--chint-color-bg-brand)"/>
  <g clip-path="url(#${k}c)">
    <rect width="64" height="64" style="fill:var(--chint-color-bg-page)"/>
    <use href="#${k}b" filter="url(#${k}z)" style="fill:var(--chint-color-bg-brand)"/>
    <rect width="64" height="64" style="fill:color-mix(in srgb, var(--chint-color-bg-brand) 38%, var(--chint-color-bg-page))" opacity=".62"/>
  </g>
  <use href="#${k}f" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>
  <g stroke="#fff" stroke-linecap="round" stroke-linejoin="round">${s.mark}</g>
</svg>`;
}

/** SVG (elemento) del ícono `name`, o null si no existe. */
export function glassIcon(name) {
  const svg = glassSvg(name);
  if (!svg) return null;
  const wrap = document.createElement('div');
  wrap.innerHTML = svg;
  return wrap.firstElementChild;
}
