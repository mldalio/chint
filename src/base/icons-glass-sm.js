// Íconos «glass» chicos (2026-12-29, sin nodo en Figma): los de las secciones de filtros, a 32 px (icon/2xl).
// Misma receta que los de Descargas (src/base/icons-glass.js): azul de marca pleno detrás, vidrio lavanda delante, el azul
// difuminado donde se cruzan y el detalle en blanco. Lo que cambia es para que se lean a tamaño chico: grilla de 32, una
// sola idea por ícono, trazo más grueso y el vidrio un poco más cargado, para que el blanco se distinga.
// Los nombres son los del ícono de Lucide equivalente (src/base/icons.js): se cambia de estilo sin tocar la lista.

/** Engranaje de `n` dientes centrado en (cx, cy): un solo contorno, para que el filo no dibuje líneas adentro. */
function gear(cx, cy, n, outer, inner) {
  const step = (Math.PI * 2) / n;
  const at = (r, a) => `${(cx + r * Math.sin(a)).toFixed(2)} ${(cy - r * Math.cos(a)).toFixed(2)}`;
  let d = '';
  for (let i = 0; i < n; i += 1) {
    const a = i * step;
    d += `${i ? 'L' : 'M'}${at(inner, a - step * 0.3)}L${at(outer, a - step * 0.17)}A${outer} ${outer} 0 0 1 ${at(outer, a + step * 0.17)}L${at(inner, a + step * 0.3)}A${inner} ${inner} 0 0 1 ${at(inner, a + step * 0.7)}`;
  }
  return `<path d="${d}z"/>`;
}

const RHOMB = 'M14 4.1q2-1.1 4 0l10 5.7q2 1.2 0 2.4l-10 5.7q-2 1.1-4 0l-10-5.7q-2-1.2 0-2.4z';
const BOLT = 'M16.9 3.6c.9-1.1 2.4-.5 2.1.9L17.4 12h6.4c1.3 0 2 1.4 1.1 2.4L13.6 28.3c-.9 1.1-2.5.4-2.1-1L13.6 19H7.2c-1.3 0-2-1.5-1.1-2.5z';
const solid = (shape) => shape.replace('/>', ' fill="currentColor" stroke="none"/>');

// back: forma sólida · front: vidrio · mark: detalle (trazo en currentColor).
const SHAPES = {
  // Familia: cuatro bloques sobre uno.
  'layout-grid': {
    back: '<rect x="8" y="8" width="16" height="16" rx="4"/>',
    front: [[3, 3], [17, 3], [3, 17], [17, 17]].map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="12" rx="3.5"/>`).join(''),
    mark: '',
  },
  // Subfamilia: dos capas.
  layers: { back: `<path d="${RHOMB}" transform="translate(0 10)"/>`, front: `<path d="${RHOMB}"/>`, mark: '' },
  // Tipo de producto: caja con su cinta.
  package: {
    back: '<rect x="12" y="3" width="17" height="17" rx="5"/>',
    front: '<rect x="3" y="9" width="20" height="20" rx="5.5"/>',
    mark: '<path d="M10 12.5v5l3-2 3 2v-5"/><path d="M8.5 24h4"/>',
  },
  // Polos: tres polos sobre su barra.
  'columns-3': {
    back: '<rect x="2" y="12" width="28" height="9" rx="4"/>',
    front: '<rect x="4" y="3" width="6.5" height="26" rx="3.25"/><rect x="12.75" y="3" width="6.5" height="26" rx="3.25"/><rect x="21.5" y="3" width="6.5" height="26" rx="3.25"/>',
    mark: [7.25, 16, 24.75].map((x) => solid(`<circle cx="${x}" cy="7.5" r="1.5"/>`)).join(''),
  },
  // Corriente: el rayo va sólido; de vidrio se perdía a 32 px.
  zap: { back: '<circle cx="21" cy="11" r="9"/>', front: '<circle cx="14" cy="18" r="11.5"/>', mark: solid(`<path d="${BOLT}" transform="translate(4.7 8.4) scale(.6)"/>`) },
  // Tensión: onda en una pantalla.
  activity: {
    back: '<circle cx="21" cy="11" r="9"/>',
    front: '<rect x="2.5" y="9" width="24" height="19" rx="6"/>',
    mark: '<path d="M7 18.5c2-6 5-6 7.5 0s5.5 6 7.5 0"/>',
  },
  // Potencia: medidor con aguja.
  gauge: {
    back: '<circle cx="21" cy="11" r="9"/>',
    front: '<circle cx="14" cy="18" r="11.5"/>',
    mark: '<path d="M7.5 21a7 7 0 0 1 13 0M14 21l2-2.9"/>',
  },
  // Grado de protección (IP): agua.
  droplets: {
    back: '<path d="M21 2.5c4 4.6 7.5 8.4 7.5 12.8a7.5 7.5 0 0 1-15 0c0-4.4 3.5-8.2 7.5-12.8z"/>',
    front: '<path d="M12 8.5c4.7 5 8.5 8.5 8.5 12.5a8.5 8.5 0 0 1-17 0c0-4 3.8-7.5 8.5-12.5z"/>',
    mark: '<path d="M8 21a4 4 0 0 0 4 4"/>',
  },
  // Tipo de protección.
  'shield-check': {
    back: '<path d="M19.6 2.8q.9-.3 1.8 0l5.7 2q1.4.5 1.4 2v5.7c0 5-3.2 8.6-7.2 10.3q-.8.3-1.6 0c-4-1.7-7.2-5.3-7.2-10.3V6.8q0-1.5 1.4-2z"/>',
    front: '<path d="M12 7.3q1-.35 2 0l6.9 2.4q1.6.6 1.6 2.3v6c0 5.5-3.8 9.5-8.6 11.5q-.9.35-1.8 0c-4.8-2-8.6-6-8.6-11.5v-6q0-1.7 1.6-2.3z"/>',
    mark: '<path d="M8.7 18.3l3 3 5.6-6.2"/>',
  },
  // Corriente de cortocircuito: el rayo y el contacto que se abre.
  'zap-off': {
    back: `<path d="${BOLT}" transform="translate(5 -1.5)"/>`,
    front: '<rect x="2.5" y="13" width="23" height="15.5" rx="6"/>',
    mark: '<path d="M6.5 22.5h3.5l6.5-4.5M18.5 22.5h3"/>',
  },
  // Contactos auxiliares: llave.
  'toggle-right': {
    back: '<circle cx="21" cy="11.5" r="8.5"/>',
    front: '<rect x="2.5" y="12.5" width="26" height="15" rx="7.5"/>',
    mark: solid('<circle cx="21" cy="20" r="4"/>'),
  },
  // Categoría de empleo.
  cog: {
    back: '<circle cx="21.5" cy="10.5" r="8.5"/>',
    front: gear(14, 18, 8, 12, 9),
    mark: solid('<circle cx="14" cy="18" r="3.8"/>'),
  },
  // Sensibilidad de fuga: detección.
  radar: {
    back: '<circle cx="21" cy="11" r="9"/>',
    front: '<circle cx="14" cy="18" r="11.5"/>',
    mark: `${solid('<circle cx="10.5" cy="21.5" r="2.4"/>')}<path d="M10.5 13.5a8 8 0 0 1 8 8"/>`,
  },

  // ── Tipos de consulta (09 Contacto, exploración 2026-12-30) ──
  // Comerciales: maletín.
  briefcase: {
    back: '<circle cx="21" cy="10.5" r="8.5"/>',
    front: '<path d="M8.5 11h1.2V9.6A3.6 3.6 0 0 1 13.3 6h2.4a3.6 3.6 0 0 1 3.6 3.6V11h1.2a5.5 5.5 0 0 1 5.5 5.5v7a5.5 5.5 0 0 1-5.5 5.5h-12A5.5 5.5 0 0 1 3 23.5v-7A5.5 5.5 0 0 1 8.5 11z"/>',
    mark: '<path d="M8 19.5h13M14.5 17.7v3.8"/>',
  },
  // Trabajá con nosotros: dos personas.
  users: {
    back: '<circle cx="21.5" cy="8" r="5.5"/><path d="M13 23c0-5 3.6-8 8.5-8s8 3 8 7.5q0 2.5-2.5 2.5H15q-2 0-2-2z"/>',
    front: '<circle cx="12" cy="12" r="5.8"/><path d="M2.5 26.5c0-4.8 4-7.5 9.5-7.5s9.5 2.7 9.5 7.5q0 2.7-2.7 2.7H5.2q-2.7 0-2.7-2.7z"/>',
    mark: '<path d="M8.5 24.6h7"/>',
  },

  // Tipo de contenido (08 Blog): hoja con dos renglones.
  'file-text': {
    back: '<rect x="13" y="2.5" width="16" height="20" rx="5"/>',
    front: '<path d="M8.5 7h7.3q1.5 0 2.6 1.1l4 4q1.1 1.1 1.1 2.6v8.8a5.5 5.5 0 0 1-5.5 5.5H8.5A5.5 5.5 0 0 1 3 23.5V12.5A5.5 5.5 0 0 1 8.5 7z"/>',
    mark: '<path d="M8.5 17.5h9.5M8.5 23h5.5"/>',
  },
  // ── Tipos de documento (05 Descargas, «Explorá por tipo de documento»): nombres de src/base/icons-glass.js ──
  // Ficha técnica: hoja con barras.
  datasheet: {
    back: '<rect x="13" y="2.5" width="16" height="20" rx="5"/>',
    front: '<rect x="3" y="7.5" width="20" height="21.5" rx="5.5"/>',
    mark: '<path d="M8.5 23.5v-4M13 23.5V13M17.5 23.5v-7"/>',
  },
  // Manual: libro abierto.
  manual: {
    back: '<circle cx="21" cy="11" r="9"/>',
    front: '<path d="M5 9.5h5.5q3.5 0 5 2.2q1.5-2.2 5-2.2H26q2.5 0 2.5 2.5v12q0 2.5-2.5 2.5h-6q-3 0-4.5 2.2q-1.5-2.2-4.5-2.2H5q-2.5 0-2.5-2.5V12q0-2.5 2.5-2.5z"/>',
    mark: '<path d="M15.5 15.5v8.5"/>',
  },
  // Certificado: sello con cintas.
  iram: {
    back: '<path d="M9.5 17h13l2.8 11.3q.4 1.7-1.2 1.1L16 26l-8.1 3.4q-1.6.6-1.2-1.1z"/>',
    front: '<circle cx="16" cy="13.5" r="11"/>',
    mark: '<path d="M11 13.8l3.6 3.6 6.6-7.4"/>',
  },
  // Plano CAD: escuadra.
  cad: {
    back: '<rect x="12" y="3" width="17" height="17" rx="5"/>',
    front: '<rect x="3" y="8" width="21" height="21" rx="5.5"/>',
    mark: '<path d="M8.5 23.5V13.5l10 10z"/>',
  },
  // Catálogo: tapa con cuatro productos.
  catalog: {
    back: '<rect x="13" y="2.5" width="16" height="20" rx="5"/>',
    front: '<rect x="3" y="7.5" width="20" height="21.5" rx="5.5"/>',
    mark: [[7.5, 12.75], [14, 12.75], [7.5, 19.25], [14, 19.25]].map(([x, y]) => solid(`<rect x="${x}" y="${y}" width="4.5" height="4.5" rx="1.3"/>`)).join(''),
  },
  // Folleto: tríptico.
  document: {
    back: '<circle cx="21" cy="11" r="9"/>',
    front: '<path d="M5 9.2l5.3-2.3q.9-.4 1.8 0l6.2 2.7q.9.4 1.8 0l5.1-2.2q2.3-1 2.3 1.5v14.3q0 1.5-1.4 2.1l-6 2.6q-.9.4-1.8 0l-6.2-2.7q-.9-.4-1.8 0l-5 2.2Q3 28.4 3 25.9V11.5q0-1.6 2-2.3z"/>',
    mark: '<path d="M11.2 11.5v9M19.2 14.5v9"/>',
  },
};

let uid = 0;

/** SVG (elemento) del ícono `name`, o null si no existe. Decorativo. */
export function glassIconSm(name) {
  return SHAPES[name] ? draw(SHAPES[name]) : null;
}

function draw(s) {
  const k = `gs${(uid += 1)}`;
  const wrap = document.createElement('div');
  wrap.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="${k}c">${s.front}</clipPath>
    <filter id="${k}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.8"/></filter>
  </defs>
  <g style="fill:var(--chint-color-bg-brand)">${s.back}</g>
  <g clip-path="url(#${k}c)">
    <rect width="32" height="32" style="fill:var(--chint-color-bg-page)"/>
    <g filter="url(#${k}b)" style="fill:var(--chint-color-bg-brand)">${s.back}</g>
    <rect width="32" height="32" style="fill:color-mix(in srgb, var(--chint-color-bg-brand) 45%, var(--chint-color-bg-page))" opacity=".7"/>
  </g>
  <g fill="none" stroke-width=".6" style="stroke:var(--chint-color-bg-page)" stroke-opacity=".7">${s.front}</g>
  <g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="color:var(--chint-color-icon-inverse)">${s.mark}</g>
</svg>`;
  return wrap.firstElementChild;
}
