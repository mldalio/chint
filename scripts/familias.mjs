/**
 * Arma el árbol de familias del catálogo (mega menú) desde el CSV de productos.
 *
 * PROVISORIO: mientras Typesense no esté configurado (AGENTS.md · Datos). Cuando exista, src/data/
 * hace esta misma agrupación con una consulta facetada y este script se borra.
 *
 * Nivel 1 = Macro_Familia · Nivel 2 = Familia. Por cada familia: cantidad de productos y la imagen del
 * primer producto que tiene URL_Imagen (la base no tiene imagen de familia, decisión 2026-11-30).
 *
 * Uso: node scripts/familias.mjs
 * Salida: demo/fixtures/familias.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { skuToSlug } from '../src/data/slug.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'demo/fixtures/source/chint-productos.csv');
const OUT = path.join(root, 'demo/fixtures/familias.json');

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
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (c !== '\r') field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const [header, ...rows] = parseCsv(fs.readFileSync(SRC, 'utf8'));
const col = (name) => header.indexOf(name);
const iMacro = col('Macro_Familia'), iFam = col('Familia'), iImg = col('URL_Imagen');

const macros = new Map();
for (const r of rows) {
  const macro = r[iMacro]?.trim(), fam = r[iFam]?.trim();
  if (!macro || !fam) continue;
  if (!macros.has(macro)) macros.set(macro, { code: macro, slug: skuToSlug(macro), count: 0, families: new Map() });
  const m = macros.get(macro);
  m.count++;
  if (!m.families.has(fam)) m.families.set(fam, { code: fam, slug: skuToSlug(fam), count: 0, image: null });
  const f = m.families.get(fam);
  f.count++;
  if (!f.image && r[iImg]?.trim()) f.image = r[iImg].trim();
}

const out = [...macros.values()].map((m) => ({ ...m, families: [...m.families.values()] }));
fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
console.log(`familias.json: ${out.length} macro familias · ${out.reduce((n, m) => n + m.families.length, 0)} familias`);
