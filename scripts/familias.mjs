/**
 * Árbol del mega menú (categoría → familia, con cantidad y la foto del primer producto).
 *
 * Lo lee src/data/familias.js desde el bundle: el menú no consulta Typesense al abrir la página.
 * Se vuelve a correr después de sincronizar el catálogo (n8n). Las cantidades y las fotos pueden
 * quedar desactualizadas hasta entonces. Nombres y orden siguen en nombres-familias.json.
 *
 * Uso: node scripts/familias.mjs
 * Salida: src/data/menu-familias.json
 *
 * La imagen es la del primer producto con url_imagen, en el orden en que Typesense devuelve q=*
 * (la misma regla que el catálogo en vivo, decisión 2026-12-09).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { typesense as cfg } from '../src/data/typesense.config.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'src/data/menu-familias.json');
const PER_PAGE = 250;

const first = (v) => (Array.isArray(v) ? v[0] : v) ?? null;
const text = (v) => {
  const s = first(v);
  return s === null || s === undefined || String(s).trim() === '' ? null : String(s).trim();
};
// Igual que catalogo.js: la base a veces trae espacios sin codificar.
const url = (v) => {
  const u = text(v);
  if (!u) return null;
  try { return encodeURI(decodeURI(u)); } catch { return encodeURI(u); }
};

async function search(page) {
  const endpoint = new URL(`${cfg.protocol}://${cfg.host}:${cfg.port}/collections/${encodeURIComponent(cfg.collection)}/documents/search`);
  endpoint.searchParams.set('q', '*');
  endpoint.searchParams.set('include_fields', 'macro_familia,familia,url_imagen');
  endpoint.searchParams.set('per_page', String(PER_PAGE));
  endpoint.searchParams.set('page', String(page));
  endpoint.searchParams.set('x-typesense-api-key', cfg.searchKey);
  const r = await fetch(endpoint);
  if (!r.ok) throw new Error(`Typesense respondió ${r.status}`);
  return r.json();
}

async function documents() {
  const firstPage = await search(1);
  const pages = Math.ceil(firstPage.found / PER_PAGE);
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => search(i + 2)));
  return [firstPage, ...rest].flatMap((p) => p.hits.map((h) => h.document));
}

const docs = await documents();
const macros = new Map();
for (const d of docs) {
  const macro = text(d.macro_familia);
  const family = text(d.familia);
  const image = url(d.url_imagen);
  if (!macro) continue;
  if (!macros.has(macro)) macros.set(macro, { code: macro, count: 0, families: new Map() });
  const m = macros.get(macro);
  m.count += 1;
  if (!family) continue;
  if (!m.families.has(family)) m.families.set(family, { code: family, count: 0, image: null });
  const f = m.families.get(family);
  f.count += 1;
  if (!f.image && image) f.image = image;
}

const out = {
  _nota: 'Generado con scripts/familias.mjs desde Typesense. El mega menú, la Home, Nosotros y el blog lo importan: no consultan Typesense al abrir la página. Volver a correr el script después de sincronizar el catálogo. Nombres y orden: nombres-familias.json.',
  macros: [...macros.values()].map((m) => ({
    code: m.code,
    count: m.count,
    families: [...m.families.values()],
  })),
};

fs.writeFileSync(OUT, `${JSON.stringify(out, null, 2)}\n`);
const families = out.macros.reduce((n, m) => n + m.families.length, 0);
console.log(`menu-familias.json: ${out.macros.length} categorías · ${families} familias · ${docs.length} productos`);
