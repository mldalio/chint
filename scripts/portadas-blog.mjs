// Genera las portadas del blog (demo/assets/blog/portadas/*.png) con Chrome headless.
// PROVISORIO (demo): arte de ejemplo para ver las cards con portadas trabajadas. Las portadas reales las diseña el equipo.
// Usa solo la paleta de marca (variables de src/styles/tokens.css), el logo del repo y fotos de producto de S3.
// Uso: node scripts/portadas-blog.mjs [id ...]   (sin ids, genera todas; las marcadas wide también en 1360 × 640)
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'demo/assets/blog/portadas');
// Formatos: card (323:190, como card/blog-article) y wide (16:9, la media del detalle del artículo).
const FORMATS = { card: { w: 1200, h: 706, suffix: '' }, wide: { w: 1280, h: 720, suffix: '-wide' } };
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (!CHROME) throw new Error('No encontré Chrome ni Edge.');

const S3 = 'https://s3.coresagroup.com/CHINT/B2B/';
const BK = 'https://imagescoresabucket.s3.amazonaws.com/CHINT/';
const IMG = {
  nxc: `${S3}925735.png`,
  cap: `${S3}799025.png`,
  mcb: `${S3}814008.png`,
  nxr: `${BK}NXR-25%2012-18A.png`,
  nxm: `${BK}NXM-125S_3300%20100A.png`,
  erh: `${BK}ERH-M1.png`,
  sht: `${BK}SHT-X1%20AC230V_400V.png`,
  f5: `${BK}F5-T2.png`,
  nh: `${BK}NH40-100_3.png`,
  np8: `${BK}NP8-01BN%20RED.png`,
  medidor: `${BK}DDSU666%20230V%205(80)A%202P.png`,
};

// theme: navy (bg/inverse), indigo (gradient/indigo), brand (brand 600 → 950)
export const COVERS = [
  { id: 'arranque-estrella-triangulo', cat: 'Comando motor', lines: ['Arranque', 'estrella-', 'triángulo'], img: 'nxc', theme: 'navy', wide: true },
  { id: 'banco-capacitores', cat: 'Factor de potencia', lines: ['Banco de', 'capacitores', 'inteligente'], img: 'cap', theme: 'indigo' },
  { id: 'rele-termico-nxr-25', cat: 'Comando motor', lines: ['Relé térmico', 'NXR-25'], img: 'nxr', theme: 'brand' },
  { id: 'termicas-6ka-10ka', cat: 'Riel DIN', lines: ['Térmicas', '6 kA vs 10 kA'], img: 'mcb', theme: 'navy' },
  { id: 'pulsadores-luminosos-np8', cat: 'Señalización', lines: ['Pulsadores', 'luminosos', 'NP8'], img: 'np8', theme: 'indigo' },
  { id: 'manija-rotativa-erh-m1', cat: 'Interruptor caja moldeada', lines: ['Manija', 'rotativa', 'ERH-M1'], img: 'erh', theme: 'navy' },
  { id: 'cambio-bobina-nxc', cat: 'Comando motor', lines: ['Cambio de', 'bobina NXC'], img: 'nxc', theme: 'brand' },
  { id: 'rele-disparo-remoto', cat: 'Riel DIN', lines: ['Relé de', 'disparo', 'remoto'], img: 'sht', theme: 'indigo' },
  { id: 'medidor-multifuncion', cat: 'Medición', lines: ['Medidor', 'multifunción'], img: 'medidor', theme: 'navy' },
  { id: 'fusibles-nh', cat: 'Fusible y base', lines: ['Fusibles NH', 'calibre', 'y base'], img: 'nh', theme: 'brand' },
  { id: 'temporizador-f5-t2', cat: 'Comando motor', lines: ['Temporizador', 'F5-T2'], img: 'f5', theme: 'indigo' },
  { id: 'accesorios-nxm', cat: 'Interruptor caja moldeada', lines: ['Accesorios', 'del NXM'], img: 'nxm', theme: 'navy' },
  { id: 'pulsador-hongo', cat: 'Señalización', lines: ['Pulsador', 'de emergencia', 'tipo hongo'], img: 'np8', theme: 'brand' },
  { id: 'selectividad-riel-din', cat: 'Riel DIN', lines: ['Selectividad', 'entre', 'térmicas'], img: 'mcb', theme: 'indigo' },
];

// Fondo azul de marca (bg/brand) con un linear de la escala de marca (brand 900 → 600 → 500) que lo aclara de izquierda a derecha, y la trama de circuito detrás del producto en blanco
// con tres transparencias (intensa, suave y tenue, como las cards bento de la Home, sin hover ni movimiento). Siempre texto a la izquierda y producto a la derecha.
const THEMES = { navy: 'right', indigo: 'right', brand: 'right' };

// Trama de circuito: pistas en ángulo recto con nodos, en blanco con tres opacidades.
const CIRCUIT = `<svg class="circuit" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs>
<pattern id="c" width="640" height="640" patternUnits="userSpaceOnUse" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
<g opacity=".55"><path d="M0 120H140L200 180H380"/><circle cx="380" cy="180" r="5" fill="#fff" stroke="none"/></g>
<g opacity=".22"><path d="M640 460H500L440 400V320"/><path d="M0 300H90L150 360V460"/><circle cx="440" cy="320" r="5"/></g>
<g opacity=".1"><path d="M180 640V540L240 480H320"/><path d="M640 40H540L480 100H400"/><circle cx="320" cy="480" r="5" fill="#fff" stroke="none"/></g>
</pattern></defs><rect width="100%" height="100%" fill="url(#c)"/></svg>`;

// Mismo tamaño de título en todas las portadas (proporcional al ancho del formato: 56 px a 1200, 60 px a 1280).
const fontSize = (c, textW, W) => Math.round(W * 0.0467);

const cache = new Map();
const dataUri = async (url) => {
  if (!cache.has(url)) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    cache.set(url, `data:image/png;base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`);
  }
  return cache.get(url);
};

// Recorta el fondo blanco de la foto: relleno desde los bordes con las zonas casi blancas, con borde suave.
const CUTOUT = `const im = document.getElementById('p');
function go() {
  const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, w, h), a = d.data, T = 251, seen = new Uint8Array(w * h), st = [];
  const white = (i) => a[i * 4 + 3] < 8 || (a[i * 4] > T && a[i * 4 + 1] > T && a[i * 4 + 2] > T);
  const push = (i) => { if (!seen[i] && white(i)) { seen[i] = 1; st.push(i); } };
  for (let i = 0; i < w; i++) { push(i); push((h - 1) * w + i); }
  for (let j = 0; j < h; j++) { push(j * w); push(j * w + w - 1); }
  while (st.length) { const i = st.pop(), px = i % w; if (px > 0) push(i - 1); if (px < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < w * (h - 1)) push(i + w); }
  for (let i = 0; i < w * h; i++) if (seen[i]) a[i * 4 + 3] = 0;
  // borde suave: los píxeles que tocan el recorte pierden la mitad de opacidad
  for (let i = 0; i < w * h; i++) if (!seen[i]) { const px = i % w; if ((px > 0 && seen[i - 1]) || (px < w - 1 && seen[i + 1]) || (i >= w && seen[i - w]) || (i < w * (h - 1) && seen[i + w])) a[i * 4 + 3] = 140; }
  x.putImageData(d, 0, 0); im.src = c.toDataURL();
}
im.complete ? go() : (im.onload = go);`;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const headline = (lines) => lines.map((l) => esc(l.toUpperCase())).join('<br>');

const page = (c, imgUri, logo, { w: W, h: H }) => {
  const D = Math.round(H * 0.82); // lado del área del producto
  const side = THEMES[c.theme];
  const textW = Math.round(W * 0.43);
  const pos = side === 'right' ? 'right: 40px' : 'left: 40px';
  const txt = side === 'right' ? 'left: 72px' : 'right: 72px; text-align: right';
  return `<!doctype html><html lang="es"><meta charset="utf-8">
<link rel="stylesheet" href="${pathToFileURL(join(root, 'src/styles/tokens.css')).href}">
<style>
@font-face { font-family: "Futura BT"; font-weight: 700; src: url("${pathToFileURL(join(root, 'fonts/FuturaBT-Bold.TTF')).href}"); }
* { box-sizing: border-box; }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; }
.cover { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; font-family: "Futura BT", sans-serif; color: var(--chint-color-text-on-brand); background: linear-gradient(105deg, var(--chint-color-brand-900) 0%, var(--chint-color-brand-800) 22%, var(--chint-color-brand-600) 62%, var(--chint-color-brand-500) 100%); }
.circuit { position: absolute; inset: 0; -webkit-mask-image: linear-gradient(to right, transparent 34%, #000 58%); }
.disc { position: absolute;  width: ${D}px; height: ${D}px; ${pos}; top: ${Math.round((H - D) / 2)}px; }
.disc img { position: absolute; inset: ${Math.round(D * 0.112)}px; width: ${D - 2 * Math.round(D * 0.112)}px; height: ${D - 2 * Math.round(D * 0.112)}px; object-fit: contain; filter: drop-shadow(0 24px 32px rgba(8, 16, 41, .35)); }
.txt { opacity: .85; position: absolute; ${txt}; bottom: ${Math.round(H * 0.12)}px; width: ${textW}px; }
h1 { margin: 0; font-weight: 700; font-size: ${fontSize(c, textW, W)}px; line-height: 1.05; text-transform: uppercase; }
</style>
<div class="cover">
  ${CIRCUIT}
  <div class="disc"><img id="p" src="${imgUri}" alt=""></div>
  <script>${CUTOUT}</script>
  <div class="txt"><h1>${headline(c.lines)}</h1></div>
</div></html>`;
};

const logo = readFileSync(join(root, 'src/components/logo/logo-lg-on-dark.svg'), 'utf8');
const ids = process.argv.slice(2);
const todo = COVERS.filter((c) => !ids.length || ids.includes(c.id));
mkdirSync(out, { recursive: true });
const tmp = join(tmpdir(), 'chint-portadas');
mkdirSync(tmp, { recursive: true });

for (const c of todo) {
  for (const [name, fmt] of Object.entries(FORMATS)) {
    if (name === 'wide' && !c.wide) continue;
    const html = join(tmp, `${c.id}${fmt.suffix}.html`);
    writeFileSync(html, page(c, await dataUri(IMG[c.img]), logo, fmt));
    const png = join(out, `${c.id}${fmt.suffix}.png`);
    execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${fmt.w},${fmt.h}`,
      '--force-device-scale-factor=1', '--virtual-time-budget=4000', `--screenshot=${png}`, pathToFileURL(html).href], { stdio: 'ignore' });
    console.log(`${c.id}${fmt.suffix}`, `${Math.round(statSync(png).size / 1024)} KB`);
  }
}
rmSync(tmp, { recursive: true, force: true });
