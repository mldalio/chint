// Pone las portadas de demo/assets/blog/portadas/ en las cards de blog de las páginas (src/pages y demo).
// PROVISORIO (demo): mapea por palabras del título. Las portadas reales vendrán de los datos del blog.
import { readFileSync, writeFileSync } from 'node:fs';

const MAP = [
  [/estrella-tri/i, 'arranque-estrella-triangulo'], [/capacitores/i, 'banco-capacitores'], [/relé térmico NXR/i, 'rele-termico-nxr-25'],
  [/6 kA/i, 'termicas-6ka-10ka'], [/módulo LED|luminosos/i, 'pulsadores-luminosos-np8'], [/manija rotativa/i, 'manija-rotativa-erh-m1'],
  [/bobina/i, 'cambio-bobina-nxc'], [/disparo remoto/i, 'rele-disparo-remoto'], [/medidor/i, 'medidor-multifuncion'],
  [/fusibles NH/i, 'fusibles-nh'], [/F5-T2/i, 'temporizador-f5-t2'], [/accesorios del NXM/i, 'accesorios-nxm'],
  [/emergencia|hongo/i, 'pulsador-hongo'], [/selectividad/i, 'selectividad-riel-din'],
];
const FILES = { 'src/pages': 'TODO-asset/blog/portadas/', demo: '/demo/assets/blog/portadas/' };
const PAGES = ['blog', 'home', 'nosotros', 'articulo'];

for (const [dir, prefix] of Object.entries(FILES)) {
  for (const p of PAGES) {
    const file = `${dir}/${p}.html`;
    let html = readFileSync(file, 'utf8');
    let n = 0;
    html = html.replace(/(<chint-card-blog-article\b[^>]*>)([\s\S]*?)(<\/chint-card-blog-article>)/g, (all, open, body, close) => {
      const title = (body.match(/<h[23] slot="title">([^<]*)</) || [])[1] || '';
      const hit = MAP.find(([re]) => re.test(title));
      if (!hit) { console.log(`  sin portada: ${file} · ${title}`); return all; }
      const img = `<img slot="image" src="${prefix}${hit[1]}.png" alt="">`;
      const has = /<img slot="image"[^>]*>/.test(body);
      const nb = has ? body.replace(/<img slot="image"[^>]*>/, img) : body.replace(/(\n?)([ \t]*)(<span slot="category">)/, `$1$2${img}\n$2$3`);
      n++;
      return open + nb + close;
    });
    writeFileSync(file, html);
    console.log(`${file}: ${n} cards`);
  }
}
