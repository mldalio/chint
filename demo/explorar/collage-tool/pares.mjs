// Fotos de «Nuestras líneas destacadas» (01 Home): dos productos por línea, superpuestos y apoyados en la misma línea.
// Escribe dos PNG del mismo tamaño por línea (-0 atrás/izquierda, -1 adelante/derecha), uno con cada producto: el
// componente sube el de atrás y le dibuja a cada uno su reflejo. Uso: node demo/explorar/collage-tool/pares.mjs
import fs from 'node:fs';
import { decode, encode, bbox } from './png.mjs';
const OUT = new URL('../../assets/home/pares/', import.meta.url);
const all = Object.values(JSON.parse(fs.readFileSync(new URL('./numbered.json', import.meta.url)))).flat();
const url = (n) => all.find((p) => p.n === n).image;
const s3 = 'https://imagescoresabucket.s3.amazonaws.com/CHINT/';
// [atrás, adelante]
const PAIRS = {
  'riel-din': [url(47), url(21)],
  'interruptor-caja-moldeada': [url(81), url(88)],
  'comando-motor': [url(137), url(123)],
  medicion: [url(204), url(202)],
  'seccionador-y-conmutador': [url(194), url(196)],
  'factor-de-potencia': [url(317), url(300)],
  'fusible-y-base': [s3 + 'RT36-4%20800A%20gG.png', s3 + 'RT28-32%2010A%20gG.png'],
};
const H = 600;
for (const [slug, urls] of Object.entries(PAIRS)) {
  const parts = [];
  for (const u of urls) {
    const r = await fetch(u);
    if (!r.ok) throw new Error(`${r.status} ${u}`);
    const im = decode(Buffer.from(await r.arrayBuffer()));
    parts.push({ im, b: bbox(im) });
  }
  // Un producto vertical ocupa todo el alto; uno apaisado, un poco menos.
  const ps = parts.map((q) => { const a = q.b.w / q.b.h, h = Math.round(H * (a > 1 ? 1 / Math.sqrt(a) : 1)); return { ...q, h, w: Math.round(h * a) }; });
  const ov = Math.round(Math.min(...ps.map((q) => q.w)) * (slug === 'riel-din' ? 0.24 : 0.18));
  ps[0].x = 0;
  ps[1].x = ps[0].w - ov;
  const W = ps[1].x + ps[1].w;
  ps.forEach((q, i) => {
    const out = { w: W, h: H, data: Buffer.alloc(W * H * 4) };
    const sx = q.b.w / q.w, sy = q.b.h / q.h;
    for (let y = 0; y < q.h; y++) for (let X = 0; X < q.w; X++) {
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      const u0 = Math.floor(q.b.x0 + X * sx), v0 = Math.floor(q.b.y0 + y * sy);
      for (let v = v0; v <= Math.min(q.b.y1, v0 + Math.ceil(sy) - 1); v++) for (let u = u0; u <= Math.min(q.b.x1, u0 + Math.ceil(sx) - 1); u++) {
        const o = (v * q.im.w + u) * 4, al = q.im.data[o + 3];
        r += q.im.data[o] * al; g += q.im.data[o + 1] * al; b += q.im.data[o + 2] * al; a += al; n++;
      }
      if (a) out.data.set([r / a, g / a, b / a, a / n], ((y + H - q.h) * W + X + q.x) * 4);
    }
    fs.writeFileSync(new URL(`${slug}-${i}.png`, OUT), encode(out));
  });
  console.log(slug, `${W}x${H}`);
}
