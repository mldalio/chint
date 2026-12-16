// Collage fijo de 3 productos por familia: el del centro adelante y más grande, los costados detrás y un poco más arriba.
// Uso: node compose.mjs <carpeta de salida>
import fs from 'node:fs'; import { decode, encode, bbox } from './png.mjs';
const OUT = process.argv[2], SIZE = 800, MARGIN = 0.04;
// [izquierda, centro, derecha] → n° de foto de la hoja de contactos. alto relativo de cada una.
const SETS = {
  'riel-din': { items: [47, 21, 13], h: [0.78, 1, 0.74] },
  'interruptor-caja-moldeada': { items: [81, 88, 83], h: [0.74, 1, 0.82] },
  'comando-motor': { items: [116, 137, 123], h: [0.72, 0.9, 1] },
  // Seccionador: 2 productos (con 3 quedaba muy ancho y cargado). Adelante la manija rotativa negra (la amarilla no iba con la paleta), detrás el seccionador.
  'seccionador-y-conmutador': { items: [176, 179], h: [0.62, 1], ov: 0.3, front: 0 },
  // Factor de potencia: todos apoyados en la misma línea; el controlador (el más cercano a cámara) va adelante para que la base del capacitor del medio no lo pise.
  'factor-de-potencia': { items: [317, 300, 313], h: [0.86, 1, 0.6], ov: 0.06, front: 2, raise: 0 },
  'medicion': { items: [198, 204, 202], h: [0.85, 0.8, 0.85] },
};
const load = (n) => { const im = decode(fs.readFileSync(new URL(`./src/${n}.png`, import.meta.url))); const b = bbox(im); return { im, b }; };
// Remuestreo por área (para achicar) con muestreo bilineal si agranda.
function sample(im, b, sx, sy, sw, sh) {
  let r = 0, g = 0, bl = 0, a = 0, n = 0;
  const x0 = Math.floor(sx), x1 = Math.max(x0 + 1, Math.ceil(sx + sw)), y0 = Math.floor(sy), y1 = Math.max(y0 + 1, Math.ceil(sy + sh));
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const X0 = 0; const X = Math.min(b.x1, Math.max(b.x0, x)), Y = Math.min(b.y1, Math.max(b.y0, y)), o = (Y * im.w + X) * 4, al = im.data[o + 3] < 24 ? 0 : im.data[o + 3];
    r += im.data[o] * al; g += im.data[o + 1] * al; bl += im.data[o + 2] * al; a += al; n++;
  }
  return a ? [r / a, g / a, bl / a, a / n] : [0, 0, 0, 0];
}
fs.mkdirSync(OUT, { recursive: true });
for (const [slug, set] of Object.entries(SETS)) {
  const parts = set.items.map(load);
  // Tamaños: cada producto a su alto relativo; los costados se apoyan 6 % más arriba (profundidad).
  let H = 1000;
  const lay = () => {
    const front = set.front ?? 1;
    const ps = parts.map((p, i) => { const h = H * set.h[i]; return { ...p, h, w: (p.b.w / p.b.h) * h }; });
    const ov = set.ov ?? 0.14; // superposición entre vecinos (fracción del más angosto)
    let x = 0; ps.forEach((p, i) => { if (i) x -= Math.min(ps[i - 1].w, p.w) * ov; p.x = x; x += p.w; });
    const base = H; ps.forEach((p, i) => { p.y = base - p.h - (i === front ? 0 : H * (set.raise ?? 0.06)); });
    const minY = Math.min(...ps.map((p) => p.y)), W = x, HH = base - minY;
    return { ps, W, HH, minY };
  };
  let L = lay(); const k = (SIZE * (1 - 2 * MARGIN)) / Math.max(L.W, L.HH); H *= k; L = lay();
  const ox = (SIZE - L.W) / 2, oy = SIZE * (1 - MARGIN) - H; // apoyado abajo
  const out = { w: SIZE, h: SIZE, data: Buffer.alloc(SIZE * SIZE * 4) };
  const front = set.front ?? 1;
  for (const i of [...parts.keys()].filter((i) => i !== front).concat(front)) {
    const p = L.ps[i], sx = p.b.w / p.w, sy = p.b.h / p.h;
    for (let y = Math.max(0, Math.floor(oy + p.y)); y < Math.min(SIZE, Math.ceil(oy + p.y + p.h)); y++)
      for (let x = Math.max(0, Math.floor(ox + p.x)); x < Math.min(SIZE, Math.ceil(ox + p.x + p.w)); x++) {
        const [r, g, b, a] = sample(p.im, p.b, p.b.x0 + (x - ox - p.x) * sx, p.b.y0 + (y - oy - p.y) * sy, sx, sy);
        if (!a) continue;
        const o = (y * SIZE + x) * 4, A = a / 255, Bd = out.data[o + 3] / 255, Ao = A + Bd * (1 - A);
        out.data[o] = (r * A + out.data[o] * Bd * (1 - A)) / Ao; out.data[o + 1] = (g * A + out.data[o + 1] * Bd * (1 - A)) / Ao;
        out.data[o + 2] = (b * A + out.data[o + 2] * Bd * (1 - A)) / Ao; out.data[o + 3] = Ao * 255;
      }
  }
  // Recorte al contenido (más un margen chico): la card decide el tamaño.
  const bb = bbox(out, 8), pad = 8, cx0 = Math.max(0, bb.x0 - pad), cy0 = Math.max(0, bb.y0 - pad);
  const cw = Math.min(SIZE, bb.x1 + pad + 1) - cx0, ch = Math.min(SIZE, bb.y1 + pad + 1) - cy0, crop = Buffer.alloc(cw * ch * 4);
  for (let y = 0; y < ch; y++) out.data.copy(crop, y * cw * 4, ((cy0 + y) * SIZE + cx0) * 4, ((cy0 + y) * SIZE + cx0 + cw) * 4);
  fs.writeFileSync(`${OUT}/${slug}.png`, encode({ w: cw, h: ch, data: crop }));
  console.log(slug, cw + 'x' + ch);
}
