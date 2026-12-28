// Genera las portadas del blog (demo/assets/blog/portadas/*.png) con Chrome headless.
// PROVISORIO (demo): arte de ejemplo para ver las cards con portadas trabajadas. Las portadas reales las diseña el equipo.
// Usa la paleta de marca (variables de src/styles/tokens.css), fotos del repo (demo/assets) y de producto de S3.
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

// Criterio (2026-12-28): el estilo lo da el tipo de publicación, para distinguirlas de un vistazo.
//   video     foto real a sangre (el play va encima)
//   artículo  fondo claro con grilla de líneas y halo; alterna azul de marca (brand) y celeste (accent)
//   guía      degradé azul oscuro con la misma grilla de líneas, siempre el mismo
// En artículos y guías el producto va centrado y todos ocupan lo mismo (FIT). Sin título adentro: ya está en la card.
// TODO (equipo): un cuadro de cada video; hoy hay fotos de ejemplo (demo/assets/blog/fotos/README.md).
const A = 'demo/assets/';
const PARES = `${A}home/pares/`;
const TABLERO = `${A}blog/tablero-cableado.jpg`;
const FOTOS = `${A}blog/fotos/`;
const video = (id, img, position, zoom = 1, wide) => ({ id, style: 'foto', img, position, zoom, wide });
const article = (id, img, tone = 'brand') => ({ id, style: 'claro', tone, img });
const guide = (id, img) => ({ id, style: 'oscuro', img });
export const COVERS = [
  video('arranque-estrella-triangulo', TABLERO, '40% 32%', 1, true),
  video('rele-termico-nxr-25', `${FOTOS}tecnico-tablero.jpg`, '45% 40%'),
  video('pulsadores-luminosos-np8', TABLERO, '48% 14%', 1.9),
  video('cambio-bobina-nxc', `${FOTOS}dos-tecnicos.jpg`, '50% 30%'),
  video('fusibles-nh', `${FOTOS}medicion-fusibles.jpg`, '0% 8%', 1.9),
  video('accesorios-nxm', `${FOTOS}tecnica-gabinete.jpg`, '45% 40%'),
  article('banco-capacitores', `${PARES}factor-de-potencia-1.png`),
  article('termicas-6ka-10ka', `${PARES}riel-din-0.png`, 'accent'),
  article('rele-disparo-remoto', `${PARES}riel-din-1.png`),
  article('temporizador-f5-t2', IMG.f5, 'accent'),
  article('selectividad-riel-din', IMG.mcb),
  guide('manija-rotativa-erh-m1', IMG.erh),
  guide('medidor-multifuncion', `${PARES}medicion-0.png`),
  guide('pulsador-hongo', IMG.np8),
];

const cache = new Map();
const dataUri = async (url) => {
  if (!cache.has(url)) {
    let bytes;
    if (/^https:/.test(url)) {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      bytes = Buffer.from(await r.arrayBuffer());
    } else bytes = readFileSync(join(root, url));
    const mime = /\.jpe?g$/i.test(url) ? 'image/jpeg' : 'image/png';
    cache.set(url, `data:${mime};base64,${bytes.toString('base64')}`);
  }
  return cache.get(url);
};

// FIT: deja transparente el fondo blanco (relleno desde los bordes, con borde suave), recorta a la silueta y da a
// todos los productos la misma superficie en la portada (con tope de alto y ancho), centrados.
const FIT = (white, W, H) => `const im = document.getElementById('p');
function go() {
  im.onload = null;
  const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, w, h), a = d.data, T = 251, seen = new Uint8Array(w * h), st = [];
  const isWhite = (i) => a[i * 4 + 3] < 8 || (${white} && a[i * 4] > T && a[i * 4 + 1] > T && a[i * 4 + 2] > T);
  const push = (i) => { if (!seen[i] && isWhite(i)) { seen[i] = 1; st.push(i); } };
  for (let i = 0; i < w; i++) { push(i); push((h - 1) * w + i); }
  for (let j = 0; j < h; j++) { push(j * w); push(j * w + w - 1); }
  while (st.length) { const i = st.pop(), px = i % w; if (px > 0) push(i - 1); if (px < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < w * (h - 1)) push(i + w); }
  for (let i = 0; i < w * h; i++) if (seen[i]) a[i * 4 + 3] = 0;
  if (${white}) for (let i = 0; i < w * h; i++) if (!seen[i]) { const px = i % w; if ((px > 0 && seen[i - 1]) || (px < w - 1 && seen[i + 1]) || (i >= w && seen[i - w]) || (i < w * (h - 1) && seen[i + w])) a[i * 4 + 3] = 140; }
  x.putImageData(d, 0, 0);
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (a[(j * w + i) * 4 + 3] > 40) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, out = document.createElement('canvas'); out.width = bw; out.height = bh;
  out.getContext('2d').drawImage(c, x0, y0, bw, bh, 0, 0, bw, bh);
  const W = ${W}, H = ${H}, k = Math.min(Math.sqrt(W * H * 0.2 / (bw * bh)), H * 0.76 / bh, W * 0.52 / bw);
  Object.assign(im.style, { width: bw * k + 'px', height: bh * k + 'px', left: (W - bw * k) / 2 + 'px', top: (H - bh * k) / 2 + 'px' });
  im.src = out.toDataURL();
}
im.complete ? go() : (im.onload = go);`;

// Fondo y disposición de cada estilo. Medidas en % del lienzo, así sirven para card y wide.
const color = (name) => `var(--chint-color-${name})`;
const LIGHT = {
  brand: { bg: color('bg-brand-subtle'), glow: color('brand-500'), shadow: color('brand-900') },
  accent: { bg: color('bg-accent-subtle'), glow: color('light-blue-500'), shadow: color('light-blue-900') },
};
const STYLES = {
  foto: (c) => `.cover img { width: 100%; height: 100%; object-fit: cover; object-position: ${c.position}; transform: scale(${c.zoom}); transform-origin: ${c.position}; }`,
  claro: (c) => {
    const t = LIGHT[c.tone];
    return `.cover { background: radial-gradient(circle at 50% 58%, color-mix(in srgb, ${t.glow} 32%, transparent), transparent 48%), ${t.bg}; }
    .grid { position: absolute; inset: 0; background-image: linear-gradient(var(--chint-color-bg-page) 2px, transparent 2px), linear-gradient(90deg, var(--chint-color-bg-page) 2px, transparent 2px); background-size: 9% 15.3%; -webkit-mask-image: radial-gradient(circle, #000 20%, transparent 68%); }
    .cover img { position: absolute; filter: drop-shadow(0 26px 26px color-mix(in srgb, ${t.shadow} 30%, transparent)); }`;
  },
  oscuro: () => `.cover { background: linear-gradient(135deg, var(--chint-color-brand-950) 15%, var(--chint-color-brand-700)); }
    .grid { position: absolute; inset: 0; background-image: linear-gradient(color-mix(in srgb, var(--chint-color-bg-page) 28%, transparent) 2px, transparent 2px), linear-gradient(90deg, color-mix(in srgb, var(--chint-color-bg-page) 28%, transparent) 2px, transparent 2px); background-size: 9% 15.3%; -webkit-mask-image: radial-gradient(circle, #000 20%, transparent 68%); }
    .cover img { position: absolute; filter: drop-shadow(0 28px 30px color-mix(in srgb, var(--chint-color-bg-inverse) 60%, transparent)); }`,
};
const EXTRA = {
  claro: () => '<div class="grid"></div>',
  oscuro: () => '<div class="grid"></div>',
};

const page = (c, imgUri, { w: W, h: H }) => `<!doctype html><html lang="es"><meta charset="utf-8">
<link rel="stylesheet" href="${pathToFileURL(join(root, 'src/styles/tokens.css')).href}">
<style>
@font-face { font-family: "Futura BT"; font-weight: 700; src: url("${pathToFileURL(join(root, 'fonts/FuturaBT-Bold.TTF')).href}"); }
* { box-sizing: border-box; }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; }
.cover { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; font-family: "Futura BT", sans-serif; }
.cover img { display: block; }
${STYLES[c.style](c)}
</style>
<div class="cover">${EXTRA[c.style]?.(c) ?? ''}<img id="p" src="${imgUri}" alt="">${c.style === 'foto' ? '' : `<script>${FIT(/^https:/.test(c.img), W, H)}</script>`}</div></html>`;

const ids = process.argv.slice(2);
const todo = COVERS.filter((c) => !ids.length || ids.includes(c.id));
mkdirSync(out, { recursive: true });
const tmp = join(tmpdir(), 'chint-portadas');
mkdirSync(tmp, { recursive: true });

for (const c of todo) {
  for (const [name, fmt] of Object.entries(FORMATS)) {
    if (name === 'wide' && !c.wide) continue;
    const html = join(tmp, `${c.id}${fmt.suffix}.html`);
    writeFileSync(html, page(c, await dataUri(c.img), fmt));
    const png = join(out, `${c.id}${fmt.suffix}.png`);
    execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${fmt.w},${fmt.h}`,
      '--force-device-scale-factor=1', '--virtual-time-budget=4000', `--screenshot=${png}`, pathToFileURL(html).href], { stdio: 'ignore' });
    console.log(`${c.id}${fmt.suffix}`, `${Math.round(statSync(png).size / 1024)} KB`);
  }
}
rmSync(tmp, { recursive: true, force: true });
