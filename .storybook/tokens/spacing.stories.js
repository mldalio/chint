// Fundamentos · Espaciado y layout. Barras con el valor resuelto en el ancho actual del viewport.
import { list, h, value, page } from './lib.js';

export default { title: 'Fundamentos/Espaciado', parameters: { layout: 'padded' } };

const bars = (group, prefix) => list(group, prefix).map((t) => {
  const v = value(t.css, 'width');
  const bar = h('div', { style: `height:20px;width:var(${t.css});max-width:100%;background:var(--chint-color-bg-brand);border-radius:4px` });
  return h('div', { class: 'row', 'data-var': t.css, style: 'cursor:copy' }, h('div', { class: 'info' }, h('div', { class: 'name' }, t.figma), h('code', {}, `${t.css} · ${v.resolved}`), h('div', { class: 'desc' }, t.description)), bar);
});

export const Scale = {
  name: 'Gap, padding y secciones',
  render: () => page(
    'Valores en el ancho de viewport actual: cambiá el viewport (390 → 1440) para ver cómo interpolan con clamp(). Desde 1440 px el espaciado no crece. Clic para copiar la variable.',
    h('h2', {}, 'space/gap/*'), ...bars('space', 'gap'),
    h('h2', {}, 'space/padding/*'), ...bars('space', 'padding'),
    h('h2', {}, 'space/section/*'), ...bars('space', 'section'),
  ),
};

export const Layout = {
  name: 'Layout y medidas',
  render: () => page('Medidas de layout y de componentes compartidas. Clic para copiar la variable.', h('h2', {}, 'layout/*'), ...bars('layout'), h('h2', {}, 'size/*'), ...bars('size')),
};
