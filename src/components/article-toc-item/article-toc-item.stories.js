// Stories de <chint-article-toc-item>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import './article-toc-item.js';
import readme from './README.md?raw';

const item = ({ label, ...props }) => `<chint-article-toc-item ${attrs(props)}>${label}</chint-article-toc-item>`;

export default {
  title: 'Componentes — Blog/article-toc-item',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Introducción', active: false, href: '#introduccion' },
  argTypes: {
    label: { control: 'text', description: 'Label (contenido, slot por defecto)' },
    active: { control: 'boolean', description: 'State (Default · Active): sección visible, `aria-current="location"`' },
    href: { control: 'text', description: 'Link a la sección (#id)' },
  },
  render: (args) => box(280, item(args)),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** State: Default · Active. */
export const States = {
  render: () => grid([
    ['default', box(240, item({ label: 'Materiales necesarios', href: '#a' }))],
    ['active', box(240, item({ label: 'Materiales necesarios', href: '#a', active: true }))],
  ], { min: 260 }),
};

/** El índice «En este artículo»: el clic mueve `active` (el scroll spy real lo hace <chint-article-page>). */
export const Index = {
  render: () => {
    const wrap = document.createElement('div');
    wrap.innerHTML = box(280, `<nav aria-label="En este artículo" style="display:grid">
      ${['Introducción', 'Materiales necesarios', 'Montaje en riel DIN', 'Cableado del circuito de potencia', 'Puesta en marcha'].map((l, i) => item({ label: l, href: `#s${i}`, active: i === 0 })).join('')}
    </nav>`);
    wrap.addEventListener('click', (e) => {
      const it = e.target.closest('chint-article-toc-item');
      if (!it) return;
      e.preventDefault();
      wrap.querySelectorAll('chint-article-toc-item').forEach((n) => n.toggleAttribute('active', n === it));
    });
    return wrap;
  },
};

/** Etiqueta larga en ancho angosto. */
export const LongLabel = {
  render: () => box(200, item({ label: 'Verificación del ajuste del relé térmico a la corriente nominal del motor', href: '#a' })),
};
