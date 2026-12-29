// Fundamentos · Color. Muestras de los semánticos de color (un solo modo, Light). Clic en una muestra copia var(--chint-…).
import { list, h, value, toHex, page } from './lib.js';

// Muestra de tokens: incluye texto disabled y muted sobre blanco a propósito, para verlos.
export default { title: 'Fundamentos/Color', parameters: { layout: 'padded', a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } } };

const GROUPS = [
  ['bg', 'Fondos', 'color/bg/*: fondo de página, bandas, controles y bloques de marca.'],
  ['text', 'Texto', 'color/text/*: jerarquía del texto y texto sobre fondos de color.'],
  ['border', 'Bordes', 'color/border/*: divisores, controles, foco y error.'],
  ['icon', 'Íconos', 'color/icon/*: íconos por jerarquía y estado.'],
];

export const Semantic = {
  name: 'Semánticos',
  render: () => page(
    'Solo los componentes usan estos tokens (nunca los primitivos). Se leen de tokens/tokens.json y del CSS real: si cambian en Figma y se corre npm run tokens, esta página se actualiza sola. Clic para copiar la variable.',
    ...GROUPS.flatMap(([g, title, sub]) => {
      const cards = list('color', g).map((t) => {
        const v = value(t.css, 'color');
        const isText = g === 'text';
        const swatch = h('div', { style: `height:72px;display:grid;place-items:center;border-bottom:1px solid var(--chint-color-border-subtle);${isText ? `background:#fff;color:var(${t.css});font-size:28px;font-weight:700` : g === 'icon' ? `background:#fff;color:var(${t.css});font-size:28px` : g === 'border' ? `background:#fff;box-shadow:inset 0 0 0 3px var(${t.css})` : `background:var(${t.css})`}` }, isText ? 'Aa' : g === 'icon' ? '●' : '');
        if (t.figma === 'color/text/inverse' || t.figma === 'color/text/on-brand' || t.figma === 'color/icon/inverse') swatch.style.background = '#333';
        return h('div', { class: 'card', 'data-var': t.css }, swatch, h('div', { class: 'meta' }, h('div', { class: 'name' }, t.figma), h('code', {}, `${t.css} · ${toHex(v.resolved)}`), h('div', { class: 'desc' }, t.description)));
      });
      return [h('h2', {}, title), h('p', { class: 'note', style: 'margin:0 0 12px' }, sub), h('div', { class: 'grid' }, cards)];
    }),
  ),
};
