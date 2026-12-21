// Fundamentos · Tipografía. Los estilos role/* con su texto de ejemplo, leídos de src/styles/roles.css.
import { roles, h, value, page } from './lib.js';

export default { title: 'Fundamentos/Tipografía', parameters: { layout: 'padded' } };

export const Roles = {
  name: 'Estilos role/*',
  render: () => page(
    'Todo texto usa un estilo role/* y un color semántico. Los tamaños son fluidos (clamp, de 390 a 1440 px): cambiá el ancho del viewport para verlos moverse. Ningún estilo lleva letter-spacing negativo.',
    ...roles.map((r) => {
      const cls = r.name.replace('/', '-');
      const probe = h('p', { class: cls, style: 'margin:0' }, 'Interruptor termomagnético para protección de circuitos');
      const info = h('div', { class: 'info' }, h('div', { class: 'name' }, r.name), h('code', {}, `.${cls}`), h('div', { class: 'desc', 'data-spec': cls }));
      queueMicrotask(() => {
        const cs = getComputedStyle(probe);
        info.querySelector('[data-spec]').textContent = `${cs.fontSize} / ${cs.lineHeight} · peso ${cs.fontWeight} · tracking ${cs.letterSpacing}`;
      });
      return h('div', { class: 'row' }, info, probe);
    }),
    h('p', { class: 'note' }, 'El eyebrow (text/eyebrow, en mayúsculas) es la única excepción: lleva +6 % de tracking en su propia capa.'),
  ),
};
