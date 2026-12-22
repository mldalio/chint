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
// Formatos: card (323:190, como card/blog-article) y wide (1360:640, la media del detalle del artículo).
const FORMATS = { card: { w: 1200, h: 706, suffix: '' }, wide: { w: 1360, h: 640, suffix: '-wide' } };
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

// Fondo gris plano (bg/subtle) con trama de circuito en transparencias de azul de marca, celeste de acento y gris; el producto cambia de lado según el tema.
const THEMES = { navy: 'right', indigo: 'left', brand: 'right' };

// Trama de circuito: pistas en ángulo recto con nodos, en celeste suave.
const CIRCUIT = `<svg class="circuit" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs>
<pattern id="c" width="640" height="640" patternUnits="userSpaceOnUse" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
<g stroke="var(--chint-color-brand-600)" opacity=".28"><path d="M0 120H140L200 180H380"/><circle cx="380" cy="180" r="5" fill="var(--chint-color-brand-600)"/></g>
<g stroke="var(--chint-color-light-blue-700)" opacity=".4"><path d="M640 460H500L440 400V320"/><circle cx="440" cy="320" r="5"/></g>
<g stroke="var(--chint-color-neutral-400)" opacity=".5"><path d="M180 640V540L240 480H320"/><circle cx="320" cy="480" r="5" fill="var(--chint-color-neutral-400)"/></g>
</pattern></defs><rect width="100%" height="100%" fill="url(#c)"/></svg>`;

const fontSize = (c, textW) => Math.max(48, Math.min(textW > 520 ? 84 : 76, Math.floor(textW / (Math.max(...c.lines.map((l) => l.length)) * 0.7))));

const cache = new Map();
const dataUri = async (url) => {
  if (!cache.has(url)) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    cache.set(url, `data:image/png;base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`);
  }
  return cache.get(url);
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const headline = (lines) => lines.map((l) => esc(l.toUpperCase())).join('<br>');

const page = (c, imgUri, logo, { w: W, h: H }) => {
  const D = Math.round(H * 0.82); // lado del área del producto
  const side = THEMES[c.theme];
  const textW = Math.round(W * (W > 1300 ? 0.5 : 0.43));
  const pos = side === 'right' ? 'right: 40px' : 'left: 40px';
  const txt = side === 'right' ? 'left: 72px' : 'right: 72px; text-align: right';
  return `<!doctype html><html lang="es"><meta charset="utf-8">
<link rel="stylesheet" href="${pathToFileURL(join(root, 'src/styles/tokens.css')).href}">
<style>
@font-face { font-family: "Futura BT"; font-weight: 700; src: url("${pathToFileURL(join(root, 'fonts/FuturaBT-Bold.TTF')).href}"); }
* { box-sizing: border-box; }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; }
.cover { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; font-family: "Futura BT", sans-serif; color: var(--chint-color-text-primary); background: var(--chint-color-bg-subtle); }
.circuit { position: absolute; inset: 0; }
.disc { position: absolute; width: ${D}px; height: ${D}px; ${pos}; top: ${Math.round((H - D) / 2)}px; }
.disc img { position: absolute; inset: ${Math.round(D * 0.112)}px; width: ${D - 2 * Math.round(D * 0.112)}px; height: ${D - 2 * Math.round(D * 0.112)}px; object-fit: contain; mix-blend-mode: multiply; }
.txt { opacity: .45; position: absolute; ${txt}; bottom: ${Math.round(H * 0.12)}px; width: ${textW}px; }
h1 { margin: 0; font-weight: 700; font-size: ${fontSize(c, textW)}px; line-height: 1.05; text-transform: uppercase; }
</style>
<div class="cover">
  ${CIRCUIT}
  <div class="disc"><img src="${imgUri}" alt=""></div>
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
