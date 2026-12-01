/**
 * Infiere accesorios a partir de las descripciones del CSV de productos.
 *
 * PROVISORIO: la base no tiene un campo de accesorios. Esto sirve solo para
 * probar el sitio. Cuando exista el campo real en la base, este script y su
 * salida se borran.
 *
 * Uso: node scripts/accesorios-inferidos.mjs
 * Salida:
 *   demo/fixtures/accesorios-inferidos.json  ← lo que lee src/data/ en la demo
 *   docs/accesorios-revision.csv             ← para que el equipo revise cada vínculo
 *   docs/accesorios-grupos.csv               ← propuesta de planilla: grupo y etiquetas de cada accesorio
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { skuToSlug } from '../src/data/slug.js';
import { classifyAccessory, GROUPS } from './accesorios-grupos.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'demo/fixtures/source/chint-productos.csv');

// ---------- CSV ----------
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false; }
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = ''; }
    else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.length > 1);
}

const [header, ...raw] = parseCsv(fs.readFileSync(SRC, 'utf8'));
const idx = (name) => header.indexOf(name);
const products = raw.map((r) => ({
  sku: r[0],
  desc: r[idx('Descripcion')] || '',
  familia: r[idx('Familia')] || '',
  subfamilia: r[idx('Sub_Familia')] || '',
  polos: r[idx('Polos')] || '',
  tension: r[idx('Tension_Entrada')] || '',
}));

const isAccessoryFamily = (p) => /ACC\.|ACCESORIO/.test(p.familia);
const firstInt = (s) => { const m = String(s).match(/\d+/); return m ? Number(m[0]) : null; };
const startsWith = (...prefixes) => (t) => prefixes.some((pre) => t.sku.toUpperCase().startsWith(pre.toUpperCase()));

// ---------- Datos de los productos destino ----------
const nxm = (t) => { const m = t.sku.match(/^(NXMLE|NXMS|NXM)-(\d+)/); return m && { fam: m[1], size: Number(m[2]) }; };
const nxc = (t) => { const m = t.sku.match(/^NXC-(\d+)(M)?[ /]/); return m && { amp: Number(m[1]), mini: !!m[2] }; };
const nf2 = (t) => { const m = t.sku.match(/^NF2-(\d+)\/3?(DIR|DOB|BO|HB|HHRIM)/); return m && { amp: Number(m[1]), type: m[2] }; };

// ---------- Reglas ----------
// Cada regla recibe el accesorio y devuelve un filtro de destinos (o null si no aplica).
const rules = [
  {
    name: 'NXM / NXMLE / NXMS por tamaño',
    match(a) {
      const famMap = { NXM: ['NXM'], NXMLE: ['NXMLE'], NXMS: ['NXMS'], 'NXM(LE)': ['NXM', 'NXMLE'], 'NXM(S)': ['NXM', 'NXMS'] };
      const refs = [...a.desc.matchAll(/\b(NXM\((?:LE|S)\)|NXMLE|NXMS|NXM)-(\d{2,4})(?:\s*\((\d{2,4})\))?/g)];
      if (!refs.length) return null;
      const wanted = refs.map((m) => ({ fams: famMap[m[1]], sizes: [Number(m[2]), m[3] && Number(m[3])].filter(Boolean) }));
      return (t) => {
        const p = nxm(t);
        if (!p) return false;
        return wanted.some((w) => w.sizes.includes(p.size) && (w.fams.includes(p.fam)
          // NXM-1000 / NXM-1600 solo existen como NXMS en el catálogo
          || (w.fams.includes('NXM') && p.fam === 'NXMS' && !products.some((o) => { const q = nxm(o); return q && q.fam === 'NXM' && q.size === p.size; }))));
      };
    },
  },
  {
    name: 'Bobina NXC por rango y tensión',
    match(a) {
      const m = a.sku.match(/^NXC-(\d+)-(\d+) COIL/i);
      if (!m) return null;
      const [lo, hi, v] = [Number(m[1]), Number(m[2]), firstInt(a.tension)];
      return (t) => { const p = nxc(t); return p && !p.mini && p.amp >= lo && p.amp <= hi && firstInt(t.tension) === v; };
    },
  },
  {
    name: 'Enclavamiento NXC por rango',
    match(a) {
      const m = a.sku.match(/^NXC-(\d+)-(\d+) Mechanical interlock/i);
      if (!m) return null;
      const [lo, hi] = [Number(m[1]), Number(m[2])];
      return (t) => { const p = nxc(t); return p && !p.mini && p.amp >= lo && p.amp <= hi; };
    },
  },
  {
    name: 'Accesorio NXC mini',
    match(a) { return /P\/NXC-06M\/09M\/12M/i.test(a.desc) ? startsWith('NXC-12M') : null; },
  },
  {
    name: 'Accesorio serie NXC (9–100 A)',
    match(a) {
      if (!/P\/NXC(\s+SERIES|\s+RET|\s+Tipo|\s*-\s|\s*$|\s*\()/i.test(a.desc) || /COIL|interlock/i.test(a.sku)) return null;
      return (t) => { const p = nxc(t); return p && !p.mini && p.amp >= 9 && p.amp <= 100; };
    },
  },
  {
    name: 'Accesorio guardamotor NS2',
    match(a) {
      if (a.familia !== 'ACC. GUARDAMOTORES') return null;
      const text = `${a.desc} ${a.subfamilia}`;
      const sizes = new Set([...text.matchAll(/(?:NS2[ -]?|\b)(25X?|32[XH]?|80)(?=\b|A)/g)].map((m) => m[1].replace(/[XH]$/, '')));
      if (!sizes.size) return startsWith('NS2-');
      const pre = [];
      if (sizes.has('25')) pre.push('NS2-25');
      if (sizes.has('32')) pre.push('NS2-32');
      if (sizes.has('80')) pre.push('NS2-80');
      return startsWith(...pre);
    },
  },
  {
    name: 'Accesorio seccionador NF2',
    match(a) {
      if (a.familia !== 'ACC. SECCIONADORES NF2') return null;
      const r = a.desc.match(/In:\s*(\d+)\s*a\s*(\d+)\s*A/i);
      let types;
      if (/para HB/i.test(a.desc)) types = ['HB'];
      else if (/NF2-DOB/i.test(a.desc)) types = ['DOB'];
      else types = ['DIR', 'DOB', 'BO', 'HHRIM'];
      return (t) => { const p = nf2(t); return p && types.includes(p.type) && (!r || (p.amp >= Number(r[1]) && p.amp <= Number(r[2]))); };
    },
  },
  {
    name: 'Tapa de peine CBB por polos',
    allowAccessoryTargets: true, // el peine CBB también está en una familia de accesorios
    match(a) {
      if (!/Peine puente recto CBB/i.test(a.desc)) return null;
      return (t) => t.sku.startsWith('CBB-') && /RECTO/i.test(t.desc) && t.polos === a.polos;
    },
  },
  {
    name: 'Accesorio NXA por tamaño',
    match(a) {
      if (a.familia !== 'ACC. INT. ABIERTO EN AIRE') return null;
      const text = `${a.sku} ${a.desc}`;
      const pre = [];
      if (/NXA16/i.test(text)) pre.push('NXA16N');
      if (/NXA ?20|tamaño 20 a 32/i.test(text)) pre.push('NXA20N', 'NXA32N');
      return pre.length ? startsWith(...pre) : null;
    },
  },
  // Referencias simples por serie (solo si la descripción dice "p/" o "para", o la familia es de accesorios)
  ...[
    ['NXB-63H', /NXB-63H\b/, startsWith('NXB-63H ')],
    ['NXB-63', /NXB-63(?!H)\b/, startsWith('NXB-63 ')],
    ['NXB-125', /NXB-125\b/, startsWith('NXB-125 ')],
    ['NB1-63DC', /NB1-63\b/, startsWith('NB1-63DC')],
    ['NM8N', /NM8N/, startsWith('NM8N-')],
    ['NVF2G-S-3.7/TS4', /NVF2G-S-3\.7\/TS4/, startsWith('NVF2G-S-3.7/TS4')],
    ['Variadores NVF2G', /NVF2G\(|VARIADOR DE VELOCIDAD CHINT: EXT/, startsWith('NVF2G')],
    ['Arranques suaves NJR2', /arranque suave NJR2/i, startsWith('NJR2-')],
    ['Bancos BAGB', /BANCO DE CAPACITORES INTELIGENTES BAGB/, startsWith('BAGB')],
  ].map(([name, re, filter]) => ({
    name: `Serie ${name}`,
    match(a) {
      if (!re.test(a.desc)) return null;
      if (!isAccessoryFamily(a) && !/\b[pP]\/|\b[pP]ara\b|PARA\b|Prolongador/.test(a.desc)) return null;
      return filter;
    },
  })),
];

// ---------- Inferencia ----------
const byAccessory = {};
const revision = [];
for (const a of products) {
  const targets = new Set();
  const used = [];
  for (const rule of rules) {
    const filter = rule.match(a);
    if (!filter) continue;
    const found = products.filter((t) => t.sku !== a.sku && (rule.allowAccessoryTargets || !isAccessoryFamily(t)) && filter(t));
    if (found.length) { found.forEach((t) => targets.add(t.sku)); used.push(rule.name); }
  }
  if (targets.size) {
    byAccessory[a.sku] = [...targets].sort();
    revision.push([a.sku, a.desc, used.join(' + '), targets.size, [...targets].sort().join(' | ')]);
  }
}

const byProduct = {};
for (const [acc, targets] of Object.entries(byAccessory)) {
  for (const t of targets) (byProduct[t] ||= []).push(acc);
}
for (const list of Object.values(byProduct)) list.sort();

// ---------- Slugs: control de colisiones ----------
const slugs = {};
for (const p of products) (slugs[skuToSlug(p.sku)] ||= []).push(p.sku);
const collisions = Object.entries(slugs).filter(([, skus]) => skus.length > 1);

// ---------- Grupos y etiquetas (propuesta de planilla) ----------
const bySkuRow = new Map(products.map((p) => [p.sku, p]));
const groupsBySku = {};
for (const sku of Object.keys(byAccessory).sort()) groupsBySku[sku] = classifyAccessory(bySkuRow.get(sku));
const outside = Object.entries(groupsBySku).filter(([, g]) => !GROUPS.includes(g.group));

// ---------- Salida ----------
fs.writeFileSync(path.join(root, 'demo/fixtures/accesorios-inferidos.json'), JSON.stringify({
  _aviso: 'PROVISORIO. Accesorios inferidos de las descripciones con scripts/accesorios-inferidos.mjs. Solo para pruebas; se reemplaza por el campo real de la base.',
  generado: new Date().toISOString().slice(0, 10),
  accesoriosPorProducto: byProduct,
  productosPorAccesorio: byAccessory,
  // PROVISORIO (scripts/accesorios-grupos.mjs): grupo y etiquetas de cada accesorio.
  grupos: groupsBySku,
}, null, 2) + '\n');

const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
fs.writeFileSync(path.join(root, 'docs/accesorios-revision.csv'),
  ['accesorio_sku,descripcion,regla,cantidad_destinos,destinos', ...revision.map((r) => r.map(esc).join(','))].join('\n') + '\n');

fs.writeFileSync(path.join(root, 'docs/accesorios-grupos.csv'),
  ['SKU,Descripcion,Grupo_accesorio,Etiquetas_accesorio,Compatible_con',
    ...Object.entries(groupsBySku).map(([sku, g]) => [sku, bySkuRow.get(sku).desc, g.group, g.tags.join('; '), byAccessory[sku].join('; ')].map(esc).join(','))].join('\n') + '\n');

const accFamilyRows = products.filter(isAccessoryFamily);
const missing = accFamilyRows.filter((a) => !byAccessory[a.sku]);
console.log(`Accesorios con vínculos: ${Object.keys(byAccessory).length}`);
console.log(`Productos con al menos un accesorio: ${Object.keys(byProduct).length}`);
console.log(`Filas de familias de accesorios sin vínculo: ${missing.length}`);
missing.forEach((a) => console.log(`  - ${a.sku} | ${a.desc}`));
console.log(`Accesorios con grupo fuera de la lista: ${outside.length}`);
outside.forEach(([sku, g]) => console.log(`  - ${sku} | ${g.group}`));
console.log(`Colisiones de slug: ${collisions.length}`);
collisions.forEach(([s, skus]) => console.log(`  - ${s}: ${skus.join(' / ')}`));
