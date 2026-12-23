/**
 * Arma el JSON de productos de la demo desde el CSV (ficha de producto).
 *
 * PROVISORIO: mientras Typesense no esté configurado (AGENTS.md · Datos). Cuando exista, src/data/productos.js consulta
 * Typesense con la misma interfaz y este script se borra. Ver docs/decisiones.md (2026-12-01).
 *
 * Por SKU: identificación, clasificación, imagen, datasheet, medidas y las columnas U_ (etiqueta = lo que sigue a «|»).
 * Además infiere los grupos de variantes:
 *   - Grupo = Familia + Sub_Familia, solo si chint-filtros.csv marca la subfamilia como «Variante» y tiene más de un SKU.
 *   - Ejes = columnas de filtro de esa subfamilia (chint-filtros.csv) cuyo valor cambia dentro del grupo.
 * Y los chips de la card (pills): los valores de las columnas de filtro de su subfamilia, hasta 3 (decisión 2026-12-01; tope de 3 desde 2026-12-23).
 *
 * Uso: node scripts/productos.mjs
 * Salida: demo/fixtures/productos.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { skuToSlug } from '../src/data/slug.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'demo/fixtures/source/chint-productos.csv');
const FILTERS = path.join(root, 'demo/fixtures/source/chint-filtros.csv');
const OUT = path.join(root, 'demo/fixtures/productos.json');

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

// Nombre de filtro de chint-filtros.csv → columna U_ de la base.
const FILTER_COLUMN = {
  'Tensión': 'U_Tension',
  'Tipo de protección (curva/clase)': 'U_Tipo_proteccion',
  Corriente: 'U_Corriente',
  Potencia: 'U_Potencia',
  'Potencia HP': 'U_Potencia_HP',
  Polos: 'U_Polos',
  'Tipo de montaje': 'U_Tipo_Montaje',
  IP: 'U_Proteccion_IP',
  'Comunicación': 'U_Comunicacion',
  'Sección de cable': 'U_Seccion_cable',
  'Tiempo de transferencia': 'U_Tiempo_transferencia',
  'Sensibilidad (mA)': 'U_Sensibilidad_fuga',
  'Entradas/Salidas': 'U_Entradas_Salidas',
  'Activación': 'U_activacion',
  'Modo de conexión': 'U_Modo_conexion',
};

const [header, ...rows] = parseCsv(fs.readFileSync(SRC, 'utf8')).filter((r) => r.length > 1);
const col = (name) => header.indexOf(name);
const get = (r, name) => (r[col(name)] ?? '').trim();
// Columnas U_: «U_clave | Etiqueta visible».
const specCols = header
  .map((h, i) => ({ h, i }))
  .filter(({ h }) => h.startsWith('U_'))
  .map(({ h, i }) => {
    const [key, label] = h.split('|').map((s) => s.trim());
    return { key, label: label || key, i };
  });

// URL con espacios sin codificar en la base (docs/typesense-schema.md): se codifica acá, sin tocar lo ya codificado.
const url = (u) => (u ? encodeURI(decodeURI(u)) : null);
const num = (v) => (v === '' ? null : v);
// Clave Familia|Sub_Familia normalizada (NFC): los dos CSV codifican distinto algunas tildes (p. ej. «Vacío»).
const subKey = (fam, sub) => `${(fam ?? '').trim()}|${(sub ?? '').trim()}`.normalize('NFC');

const products = rows.map((r) => {
  const specs = {};
  for (const { key, i } of specCols) {
    const v = (r[i] ?? '').trim();
    if (v) specs[key] = v;
  }
  return {
    sku: get(r, 'SKU'),
    slug: skuToSlug(get(r, 'SKU')),
    description: get(r, 'Descripcion') || null,
    macro: get(r, 'Macro_Familia') || null,
    family: get(r, 'Familia') || null,
    subfamily: get(r, 'Sub_Familia') || null,
    image: url(get(r, 'URL_Imagen')),
    datasheet: url(get(r, 'URL_Datasheet')),
    size: { height: num(get(r, 'Alto_cm')), width: num(get(r, 'Ancho_cm')), depth: num(get(r, 'Largo_cm')), weight: num(get(r, 'Peso_kg')) },
    specs,
  };
});

// Variantes: subfamilias «Variante» de chint-filtros.csv.
const [, ...frows] = parseCsv(fs.readFileSync(FILTERS, 'utf8')).filter((r) => r.length > 1);
const variantSubfamilies = new Map();
const subfamilyFilters = new Map();
for (const r of frows) {
  const cols = [r[5], r[6]].join(',').split(',').map((s) => FILTER_COLUMN[s.trim()]).filter(Boolean);
  subfamilyFilters.set(subKey(r[1], r[2]), [...new Set(cols)]);
  if ((r[7] || '').trim() !== 'Variante') continue;
  const filters = [r[5], r[6]].join(',').split(',').map((s) => s.trim()).filter(Boolean);
  variantSubfamilies.set(subKey(r[1], r[2]), filters.map((f) => FILTER_COLUMN[f]).filter(Boolean));
}
// Chips de la card: valores de las columnas de filtro de la subfamilia, en el orden de chint-filtros.csv, hasta 4.
for (const p of products) {
  const cols = subfamilyFilters.get(subKey(p.family, p.subfamily)) ?? [];
  const pills = [...new Set(cols.map((c) => p.specs[c]).filter(Boolean))].slice(0, 3);
  if (pills.length) p.pills = pills;
}

const groups = new Map();
for (const p of products) {
  const k = subKey(p.family, p.subfamily);
  if (!variantSubfamilies.has(k)) continue;
  if (!groups.has(k)) groups.set(k, []);
  groups.get(k).push(p);
}
const variantGroups = [];
for (const [k, members] of groups) {
  if (members.length < 2) continue;
  const axes = [...new Set(variantSubfamilies.get(k))].filter((key) => new Set(members.map((p) => p.specs[key] ?? '')).size > 1);
  if (!axes.length) continue;
  const id = skuToSlug(k);
  variantGroups.push({
    id,
    axes: axes.map((key) => ({ key, label: specCols.find((c) => c.key === key)?.label ?? key })),
    skus: members.map((p) => p.sku),
  });
  for (const p of members) p.variantGroup = id;
}

const labels = Object.fromEntries(specCols.map(({ key, label }) => [key, label]));
// Filtros del listado (04 Productos) por Familia (decisión 2026-12-01):
//   - filters: columnas de filtro de sus subfamilias (chint-filtros.csv; primero las «detectadas», después las
//     «disponibles»), solo las que tienen más de un valor dentro de la Familia.
//   - types: true si sus subfamilias son tipos de producto («Categoría») y hay más de una: el listado las muestra
//     como el filtro «Tipo de producto». Las subfamilias «Variante» (p. ej. «Bipolar Clase A 30mA») no: se desarman
//     en los filtros técnicos.
const familyRows = new Map();
for (const r of frows) {
  const fam = (r[1] || '').trim();
  if (!fam) continue;
  if (!familyRows.has(fam)) familyRows.set(fam, []);
  familyRows.get(fam).push(r);
}
const families = {};
for (const [fam, frs] of familyRows) {
  const members = products.filter((p) => p.family === fam);
  if (!members.length) continue;
  const cols = [];
  for (const idx of [5, 6]) for (const r of frs) for (const s of (r[idx] || '').split(',')) {
    const key = FILTER_COLUMN[s.trim()];
    if (key && !cols.includes(key)) cols.push(key);
  }
  const filters = cols.filter((key) => new Set(members.map((p) => p.specs[key]).filter(Boolean)).size > 1);
  const subfamilies = new Set(members.map((p) => p.subfamily).filter(Boolean));
  const types = subfamilies.size > 1 && frs.every((r) => (r[7] || '').trim() !== 'Variante');
  families[fam] = { filters, types };
}

const out = {
  _aviso: 'PROVISORIO. Generado con scripts/productos.mjs desde el CSV de la base. Solo para la demo; se reemplaza por Typesense.',
  generado: new Date().toISOString().slice(0, 10),
  labels,
  families,
  variantGroups,
  products,
};
fs.writeFileSync(OUT, JSON.stringify(out) + '\n');
const withVariants = products.filter((p) => p.variantGroup).length;
console.log(`productos.json: ${products.length} productos · ${variantGroups.length} grupos de variantes (${withVariants} SKU) · ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`);
