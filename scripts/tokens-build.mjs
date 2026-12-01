// npm run tokens
// Genera src/styles/tokens.css y src/styles/roles.css desde tokens/tokens.json con Style Dictionary.
// No editar los CSS generados a mano.
//
// tokens.css: primitivos + semánticos en :root (modo base, Desktop) y, por cada otro modo,
// un bloque @media con solo las variables que cambian (tokens/modes.json).
// roles.css: una clase .role-* por estilo de texto de Figma, para adoptar dentro del Shadow DOM.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import StyleDictionary from 'style-dictionary';
import { formattedVariables } from 'style-dictionary/utils';

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const tokens = JSON.parse(readFileSync(join(ROOT, 'tokens/tokens.json'), 'utf8'));
const modes = JSON.parse(readFileSync(join(ROOT, 'tokens/modes.json'), 'utf8'));
const OUT = join(ROOT, 'src/styles');
mkdirSync(OUT, { recursive: true });

const PREFIX = 'chint';
const cssName = (path) => `${PREFIX}-${path.join('-')}`;

StyleDictionary.registerTransform({
  name: 'chint/name',
  type: 'name',
  transform: (token) => cssName(token.path),
});

let captured = '';
let capturedResolved = '';
StyleDictionary.registerFormat({
  name: 'chint/declarations',
  format: ({ dictionary }) => {
    captured = formattedVariables({ format: 'css', dictionary, outputReferences: true, usesDtcg: true });
    capturedResolved = formattedVariables({ format: 'css', dictionary, outputReferences: false, usesDtcg: true });
    return captured;
  },
});

function merge(a, b) {
  const out = structuredClone(a);
  for (const [k, v] of Object.entries(b)) {
    if (v && typeof v === 'object' && v.$value === undefined && out[k] && out[k].$value === undefined) out[k] = merge(out[k], v);
    else out[k] = v; // el semántico pisa al primitivo de igual nombre (radius/full)
  }
  return out;
}

async function declarations(tree) {
  const sd = new StyleDictionary({
    tokens: tree,
    usesDtcg: true,
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: { css: { transforms: ['chint/name'], files: [{ destination: 'unused.css', format: 'chint/declarations' }] } },
  });
  await sd.formatPlatform('css');
  const parse = (text) => {
    const out = new Map();
    for (const line of text.split('\n').filter((l) => l.trim())) {
      const m = line.match(/^\s*(--[\w-]+):\s*(.+?);\s*(\/\*.*\*\/)?\s*$/);
      if (!m) throw new Error(`Línea de Style Dictionary sin reconocer: ${line}`);
      out.set(m[1], { value: m[2], comment: m[3] ?? '' });
    }
    return out;
  };
  const map = parse(captured); // nombre → { value (con var()), comment, resolved }
  for (const [k, d] of parse(capturedResolved)) map.get(k).resolved = d.value;
  return map;
}

// ---------- clamp() ----------
const F = modes.fluid;
const rem = (s) => (s === '0' ? 0 : /^-?[\d.]+rem$/.test(s) ? parseFloat(s) : null);
const num = (n) => String(Math.round(n * 10000) / 10000);
function clampOf(minDecl, maxDecl) {
  const a = rem(minDecl.resolved);
  const b = rem(maxDecl.resolved);
  if (a === null || b === null || a === b) return null;
  const lo = Math.min(a, b) === a ? minDecl : maxDecl;
  const hi = lo === minDecl ? maxDecl : minDecl;
  // valor(vw) = a + (b - a) · (vw - from) / (to - from), en rem y vw (base 16 px)
  const slope = ((b - a) * 16) / (F.toViewport - F.fromViewport); // px por px de viewport
  const intercept = a - (slope * F.fromViewport) / 16; // rem
  return `clamp(${lo.value}, ${num(intercept)}rem + ${num(slope * 100)}vw, ${hi.value})`;
}

const header = `/* Generado por npm run tokens desde tokens/tokens.json (Figma: Wireframes - CHINT). No editar a mano. */\n`;
let css = header;
const tree = (mode) => merge(tokens.primitive, tokens.semantic[mode]);
const base = await declarations(tree(modes.base));
const byMode = { [modes.base]: base };
for (const mode of modes.order.filter((m) => m !== modes.base)) byMode[mode] = await declarations(tree(mode));

const fluid = new Map(); // nombre → clamp()
for (const [k, d] of byMode[F.to]) {
  const c = clampOf(byMode[F.from].get(k), d);
  if (c) fluid.set(k, c);
}
const between = (x, a, b) => x !== null && x >= Math.min(a, b) && x <= Math.max(a, b);

// Tracking de los estilos role/* (letterSpacing en % en Figma → em). Una variable por familia de tamaño
// (type/heading-1/tracking), para que los encabezados que llegan por slot puedan usarla sin la clase .role-*.
const trackingName = (r) => r.fontSize.replace(/\/size$/, '/tracking');
const tracking = new Map();
for (const r of tokens.$roles) {
  if (!r.letterSpacing) continue;
  const name = `--${cssName(trackingName(r).split('/'))}`;
  const value = `${num(r.letterSpacing / 100)}em`;
  if (tracking.has(name) && tracking.get(name).value !== value) throw new Error(`Tracking distinto en estilos que comparten ${name}`);
  tracking.set(name, { value, comment: `/** Tracking del estilo ${r.name.replace(/-strong$/, '')} (${r.letterSpacing} % en Figma). */` });
}

css += `\n:root {\n${[...base].map(([k, d]) => `  ${k}: ${fluid.get(k) ?? d.value};${d.comment ? ` ${d.comment}` : ''}`).join('\n')}\n${[...tracking].map(([k, t]) => `  ${k}: ${t.value}; ${t.comment}`).join('\n')}\n}\n`;

const summary = [`${modes.base}: ${base.size} variables (${fluid.size} con clamp)`];
for (const mode of modes.order.filter((m) => m !== modes.base)) {
  const decl = byMode[mode];
  const diff = [...decl].filter(([k, d]) => {
    if (base.get(k)?.resolved === d.resolved) return false;
    if (!fluid.has(k)) return true;
    if (mode === F.from) return false; // lo cubre el clamp
    // Un modo intermedio (Tablet, entre 390 y 1440 px) con valor entre Mobile y Desktop lo cubre el clamp.
    // Large y Wide están por encima de 1440 px, donde el clamp ya vale Desktop: van como escalón.
    const intermediate = (modes.modes[mode].viewport ?? 0) < F.toViewport;
    if (intermediate && between(rem(d.resolved), rem(byMode[F.from].get(k).resolved), rem(base.get(k).resolved))) return false;
    return true;
  });
  summary.push(`${mode}: ${diff.length} escalones`);
  if (!diff.length) continue;
  css += `\n/* ${mode} */\n@media ${modes.modes[mode].media} {\n  :root {\n${diff.map(([k, d]) => `    ${k}: ${d.value};`).join('\n')}\n  }\n}\n`;
}
writeFileSync(join(OUT, 'tokens.css'), css);

// ---------- roles.css ----------
const v = (figmaName) => `var(--${cssName(figmaName.split('/'))})`;
let roles = `${header}/* Estilos de texto role/* de Figma. Se adoptan dentro del Shadow DOM (ChintElement). */\n`;
for (const r of tokens.$roles) {
  const ls = r.letterSpacing ? `  letter-spacing: ${v(trackingName(r))};\n` : '';
  roles += `\n.${r.name.replace('/', '-')} {\n  font-family: ${v(r.fontFamily)};\n  font-weight: ${v(r.fontWeight)};\n  font-size: ${v(r.fontSize)};\n  line-height: ${v(r.lineHeight)};\n${ls}}\n`;
}
writeFileSync(join(OUT, 'roles.css'), roles);

console.log(`tokens.css → ${summary.join(' · ')}`);
console.log(`roles.css → ${tokens.$roles.length} estilos`);
