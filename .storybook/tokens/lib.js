// Ayudas de las páginas de tokens de Storybook. Los datos salen de tokens/tokens.json (generado desde Figma) y los
// valores se leen del CSS real (src/styles/tokens.css), así que no hay nada copiado a mano. Solo andamiaje visual.
import '../../src/styles/tokens.css';
import '../../src/styles/roles.css';
import tokens from '../../tokens/tokens.json';

const semantic = tokens.semantic.Desktop;

/** Aplana un grupo del semántico: [{ figma, css, description }]. `prefix` limita a un subgrupo (por ejemplo `bg`). */
export function list(group, prefix) {
  const out = [];
  const walk = (node) => {
    for (const [k, v] of Object.entries(node)) {
      if (v && v.$value !== undefined) {
        const figma = v.$extensions?.chint?.figma ?? '';
        if (!prefix || figma.startsWith(`${group}/${prefix}/`)) out.push({ figma, css: `--chint-${figma.replace(/\//g, '-')}`, description: v.$description ?? '' });
      } else if (v && typeof v === 'object' && !k.startsWith('$')) walk(v);
    }
  };
  walk(semantic[group] ?? {});
  return out;
}

export const roles = tokens.$roles;

/** Crea un elemento: h('div', { class: 'x', style: '…' }, hijos…). */
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  for (const kid of kids.flat()) if (kid != null) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}

const probe = () => {
  let p = document.getElementById('chint-token-probe');
  if (!p) { p = h('div', { id: 'chint-token-probe', style: 'position:absolute;visibility:hidden;pointer-events:none' }); document.body.append(p); }
  return p;
};

/** Valor declarado en el CSS (puede ser un clamp()) y valor resuelto en el ancho actual. */
export function value(cssVar, prop = 'width') {
  const declared = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
  const p = probe();
  p.style.cssText = `position:absolute;visibility:hidden;${prop}:var(${cssVar})`;
  const resolved = getComputedStyle(p)[prop];
  return { declared, resolved };
}

export const toHex = (rgb) => {
  const m = rgb.match(/[\d.]+/g)?.map(Number);
  if (!m) return rgb;
  const hex = m.slice(0, 3).map((n) => Math.round(n).toString(16).padStart(2, '0')).join('');
  return `#${hex}${m[3] !== undefined && m[3] < 1 ? Math.round(m[3] * 255).toString(16).padStart(2, '0') : ''}`;
};

const css = `
.tk { font-family: var(--chint-font-family-sans); color: var(--chint-color-text-primary); }
.tk h2 { margin: 32px 0 12px; font-size: 20px; }
.tk h2:first-child { margin-top: 0; }
.tk .intro { max-width: 720px; color: var(--chint-color-text-secondary); margin: 0 0 24px; line-height: 1.5; }
.tk .grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); }
.tk .card { border: 1px solid var(--chint-color-border-default); border-radius: 12px; overflow: hidden; background: #fff; cursor: copy; }
.tk .card:hover { border-color: var(--chint-color-border-brand); }
.tk .meta { padding: 10px 12px; font-size: 12px; line-height: 1.4; }
.tk .name { font-weight: 700; font-size: 13px; }
.tk code { font-family: ui-monospace, Consolas, monospace; font-size: 11px; color: var(--chint-color-text-tertiary); word-break: break-all; }
.tk .desc { color: var(--chint-color-text-secondary); margin-top: 4px; }
.tk .row { display: grid; grid-template-columns: 220px 1fr; gap: 16px; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--chint-color-border-subtle); }
.tk .row .info { font-size: 12px; line-height: 1.4; }
.tk .note { font-size: 12px; color: var(--chint-color-text-tertiary); margin-top: 24px; }
@media (max-width: 700px) { .tk .row { grid-template-columns: 1fr; } }
`;

/** Envuelve una página de tokens: estilos de andamiaje, intro y clic para copiar el nombre de la variable. */
export function page(intro, ...sections) {
  const root = h('div', { class: 'tk' }, h('style', {}, css), h('p', { class: 'intro' }, intro), ...sections);
  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-var]');
    if (t) navigator.clipboard?.writeText(`var(${t.dataset.var})`);
  });
  return root;
}
