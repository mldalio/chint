// Fundamentos · Radio, borde, elevación, gradientes, opacidad e íconos.
import { list, h, value, page } from './lib.js';

export default { title: 'Fundamentos/Forma y efectos', parameters: { layout: 'padded' } };

const cell = (t, shapeStyle, content = '') => {
  const v = value(t.css, 'width');
  return h('div', { class: 'card', 'data-var': t.css }, h('div', { style: 'height:96px;display:grid;place-items:center;background:var(--chint-color-bg-subtle)' }, h('div', { style: shapeStyle }, content)), h('div', { class: 'meta' }, h('div', { class: 'name' }, t.figma), h('code', {}, `${t.css} · ${v.declared.startsWith('var') || !v.declared ? v.resolved : v.declared}`), h('div', { class: 'desc' }, t.description)));
};

export const Radius = {
  name: 'Radio y borde',
  render: () => page(
    'Escala de radios: elegí por la altura del elemento (xs ≤ 20 px · sm ~32 · md 40–50 · lg 56–64 · xl ≥ 80). Se usa para revisar la coherencia entre componentes.',
    h('h2', {}, 'radius/*'),
    h('div', { class: 'grid' }, list('radius').map((t) => cell(t, `width:72px;height:72px;background:var(--chint-color-bg-page);border:1px solid var(--chint-color-border-strong);border-radius:var(${t.css})`))),
    h('h2', {}, 'border/*'),
    h('div', { class: 'grid' }, list('border').map((t) => cell(t, `width:72px;height:72px;background:var(--chint-color-bg-page);border:var(${t.css}) solid var(--chint-color-border-brand);border-radius:8px`))),
  ),
};

export const Effects = {
  name: 'Elevación, gradientes y opacidad',
  render: () => page(
    'Sombras, gradientes y opacidades semánticas.',
    h('h2', {}, 'elevation/*'),
    h('div', { class: 'grid' }, list('elevation').map((t) => cell(t, `width:120px;height:64px;background:var(--chint-color-bg-page);border-radius:12px;box-shadow:var(${t.css})`))),
    h('h2', {}, 'gradient/*'),
    h('div', { class: 'grid' }, list('gradient').map((t) => cell(t, `width:160px;height:56px;border-radius:12px;background:var(${t.css})`))),
    h('h2', {}, 'opacity/*'),
    h('div', { class: 'grid' }, list('opacity').map((t) => cell(t, `width:120px;height:56px;border-radius:12px;background:var(--chint-color-bg-brand);opacity:var(${t.css})`))),
  ),
};

export const Icons = {
  name: 'Íconos',
  render: () => page('Tamaños de ícono. El trazo no es variable: sale de la descripción de cada token (16 → 1.5, 20 → 1.75, 24 → 2).',
    h('div', { class: 'grid' }, list('icon').map((t) => cell(t, `width:var(${t.css});height:var(${t.css});background:var(--chint-color-icon-brand);border-radius:2px`)))),
};
