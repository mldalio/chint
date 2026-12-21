// npm run tokens:import
// Lee el export de Figma (tokens/figma/*.json) y genera tokens/tokens.json (formato DTCG).
// No editar tokens.json a mano: se regenera con este script.
//
// - Primitive: un solo modo («Value»).
// - Semantic: un árbol por modo de código (tokens/modes.json), que combina
//   Color, Type y Dimension según el modo de Figma que corresponde a cada uno.
// - Unidades: color en hex; texto, espaciado y layout en rem (base 16 px);
//   radios, bordes, breakpoints y layout/viewport en px; opacidad como número de 0 a 1
//   (Figma la guarda de 0 a 100) (DESIGN.md §2).
// - tokens/overrides.json pisa valores de Figma con motivo documentado.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const FIGMA = join(ROOT, 'tokens/figma');
const readJSON = (p) => JSON.parse(readFileSync(p, 'utf8'));

const modes = readJSON(join(ROOT, 'tokens/modes.json'));
const overrides = readJSON(join(ROOT, 'tokens/overrides.json')).values;

// ---------- leer export ----------
const exportsByCollection = {}; // { 'Semantic · Dimension': { Desktop: [...vars] } }
for (const file of readdirSync(FIGMA).filter((f) => f.endsWith('.json'))) {
  const data = readJSON(join(FIGMA, file));
  if (!data.variables) continue; // text-styles / effect-styles van aparte
  const key = data.collection.replace(/^\d+ · /, '');
  (exportsByCollection[key] ??= {})[data.mode] = data.variables;
}

// ---------- conversiones ----------
const PX_PREFIXES = ['radius/', 'border/', 'breakpoint/', 'layout/viewport'];
const isPx = (name) => PX_PREFIXES.some((p) => name.startsWith(p));
const round = (n) => Math.round(n * 10000) / 10000;
const toDimension = (name, n) => (n === 0 ? '0' : isPx(name) ? `${n}px` : `${round(n / 16)}rem`);
const hex2 = (n) => Math.round(n * 255).toString(16).padStart(2, '0');
const toHex = ([r, g, b, a = 1]) => `#${hex2(r)}${hex2(g)}${hex2(b)}${a < 1 ? hex2(a) : ''}`;
const ref = (name) => `{${name.split('/').join('.')}}`;

function typeOf(v) {
  if (v.type === 'COLOR') return 'color';
  if (v.type === 'FLOAT' && v.name.startsWith('opacity/')) return 'number';
  if (v.type === 'FLOAT') return 'dimension';
  if (v.name.includes('family')) return 'fontFamily';
  if (v.name.includes('weight')) return 'fontWeight';
  return 'string';
}

function toToken(v, level) {
  const $type = typeOf(v);
  let $value;
  if (overrides[v.name] && !v.alias) $value = overrides[v.name].value;
  else if (v.alias) $value = ref(v.alias);
  else if ($type === 'color') $value = toHex(v.value);
  else if ($type === 'dimension') $value = toDimension(v.name, v.value);
  else if ($type === 'number') $value = round(v.value / 100);
  else $value = v.value;
  const token = { $type, $value };
  if (v.description) token.$description = v.description;
  token.$extensions = { chint: { level, figma: v.name } };
  if (overrides[v.name] && !v.alias) token.$extensions.chint.override = overrides[v.name];
  return token;
}

function setPath(tree, name, token) {
  const parts = name.split('/');
  let node = tree;
  for (const p of parts.slice(0, -1)) node = node[p] ??= {};
  node[parts.at(-1)] = token;
}

// ---------- Primitive ----------
const primitive = {};
const primitiveNames = new Set();
for (const [collection, byMode] of Object.entries(exportsByCollection)) {
  if (!collection.startsWith('Primitive')) continue;
  for (const v of byMode.Value) {
    setPath(primitive, v.name, toToken(v, 'primitive'));
    primitiveNames.add(v.name);
  }
}

// ---------- Semantic (un árbol por modo de código) ----------
const warnings = [];
const semantic = {};
for (const [codeMode, cfg] of Object.entries(modes.modes)) {
  const tree = {};
  const sources = [
    ['Semantic · Color', cfg.color],
    ['Semantic · Type', cfg.type],
    ['Semantic · Dimension', cfg.dimension],
  ];
  for (const [collection, figmaMode] of sources) {
    const vars = exportsByCollection[collection]?.[figmaMode];
    if (!vars) throw new Error(`Falta el export de ${collection} · ${figmaMode}`);
    for (const v of vars) {
      let token = toToken(v, 'semantic');
      // Un semántico con el mismo nombre que su primitivo (radius/full) generaría
      // la misma variable CSS: se queda con el valor del primitivo, sin referencia.
      if (primitiveNames.has(v.name)) {
        if (v.alias === v.name) {
          const prim = exportsByCollection[Object.keys(exportsByCollection).find((c) => c.startsWith('Primitive') && exportsByCollection[c].Value.some((p) => p.name === v.name))].Value.find((p) => p.name === v.name);
          token = { ...toToken(prim, 'semantic'), $description: v.description };
        }
        if (codeMode === modes.base) warnings.push(`«${v.name}» existe como Primitive y como Semantic: se genera una sola variable CSS.`);
      }
      setPath(tree, v.name, token);
    }
  }
  // Effect styles → sombras (no son variables en Figma, pero el código las necesita como CSS)
  for (const s of readJSON(join(FIGMA, 'effect-styles.json')).styles) {
    const value = s.effects
      .map((e) => `${e.offset.x}px ${e.offset.y}px ${e.radius}px ${e.spread}px ${toHex(e.color)}`)
      .join(', ');
    setPath(tree, s.name, { $type: 'shadow', $value: value, ...(s.description ? { $description: s.description } : {}), $extensions: { chint: { level: 'semantic', figma: s.name, style: 'effect' } } });
  }
  // Paint styles de gradiente → linear-gradient(). El ángulo sale de gradientTransform:
  // el gradiente avanza en la dirección (a, b) de la primera fila; en CSS 0deg = arriba, 90deg = derecha.
  for (const s of readJSON(join(FIGMA, 'paint-styles.json')).styles) {
    const [a, b] = s.transform[0];
    const angle = Math.round(((Math.atan2(a, -b) * 180) / Math.PI + 360) % 360);
    const stops = s.stops.map((st) => `${toHex(st.color)} ${Math.round(st.position * 100)}%`).join(', ');
    setPath(tree, s.name, { $type: 'gradient', $value: `linear-gradient(${angle}deg, ${stops})`, ...(s.description ? { $description: s.description } : {}), $extensions: { chint: { level: 'semantic', figma: s.name, style: 'paint' } } });
  }
  semantic[codeMode] = tree;
}

// ---------- Estilos de texto role/* ----------
const textStyleOverrides = readJSON(join(ROOT, 'tokens/overrides.json')).textStyles ?? {};
const roles = readJSON(join(FIGMA, 'text-styles.json')).styles.map((s) => ({
  name: s.name,
  fontFamily: 'font/family/sans',
  fontWeight: s.bound.fontStyle,
  fontSize: s.bound.fontSize,
  lineHeight: s.bound.lineHeight,
  // Tracking: Figma lo guarda en % del tamaño en el estilo (no se puede enlazar a una variable en %).
  // -2 % = -0.02em. 0 = sin letter-spacing.
  letterSpacing: textStyleOverrides.letterSpacing ? textStyleOverrides.letterSpacing.value : (s.letterSpacing ?? 0), // override 2026-12-21: sin tracking negativo
}));

const out = {
  $description: 'Generado por npm run tokens:import desde tokens/figma/. No editar a mano.',
  primitive,
  semantic,
  $roles: roles,
};
writeFileSync(join(ROOT, 'tokens/tokens.json'), JSON.stringify(out, null, 2) + '\n');

const count = (t) => Object.values(t).reduce((n, x) => n + (x.$value !== undefined ? 1 : count(x)), 0);
console.log(`tokens.json: ${count(primitive)} primitivos · ${count(semantic[modes.base])} semánticos por modo (${Object.keys(semantic).join(', ')}) · ${roles.length} estilos role/*`);
for (const w of new Set(warnings)) console.warn(`aviso: ${w}`);
