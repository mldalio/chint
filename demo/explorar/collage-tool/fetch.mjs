import fs from 'node:fs'; import { decode, bbox } from './png.mjs';
const dir = new URL('./src/', import.meta.url); fs.mkdirSync(dir, { recursive: true });
const s = JSON.parse(fs.readFileSync(new URL('./numbered.json', import.meta.url)));
const only = process.argv.slice(2).map(Number);
for (const list of Object.values(s)) for (const p of list) {
  if (!p.n || (only.length && !only.includes(p.n))) continue;
  const f = new URL(`./src/${p.n}.png`, dir.href.replace(/src\/$/, ''));
  if (!fs.existsSync(f)) fs.writeFileSync(f, Buffer.from(await (await fetch(p.image)).arrayBuffer()));
  try { const im = decode(fs.readFileSync(f)); const b = bbox(im); console.log(p.n, p.sku, im.w + 'x' + im.h, b && `${b.w}x${b.h} @${b.x0},${b.y0}`); }
  catch (e) { console.log(p.n, p.sku, 'ERR', e.message); }
}
