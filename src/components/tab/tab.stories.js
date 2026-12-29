// Stories de <chint-tab>. Siempre va dentro de <chint-tab-list>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import '../tab-list/tab-list.js';
import './tab.js';
import readme from './README.md?raw';

const tab = ({ label, count, ...props }) =>
  `<chint-tab slot="tabs" ${attrs(props)}>${label}${props['show-count'] ? `<span slot="count">${count}</span>` : ''}</chint-tab>`;
const list = (tabs, label = 'Ejemplo') => `<chint-tab-list aria-label="${label}">${tabs}</chint-tab-list>`;

export default {
  title: 'Navegación/tab',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Productos', size: 'md', active: true, 'show-count': true, count: '(128)', disabled: false },
  argTypes: {
    label: { control: 'text', description: 'Label (contenido)' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    active: { control: 'boolean' },
    'show-count': { control: 'boolean' },
    count: { control: 'text', description: 'Slot count' },
    disabled: { control: 'boolean' },
  },
  render: (args) => list(tab(args)),
};

/** Una pestaña con todos los controles. */
export const Playground = {};

/** Size × Active, cada pestaña en su propia lista. */
export const Variants = {
  render: () => grid(['sm', 'md', 'lg'].flatMap((size) => [
    [`${size} · default`, list(tab({ label: 'Accesorios', size }))],
    [`${size} · active`, list(tab({ label: 'Accesorios', size, active: true }))],
  ]), { min: 220 }),
};

/** Con cantidad, deshabilitada y sin texto. */
export const States = {
  render: () => grid([
    ['con cantidad', list(tab({ label: 'Productos', size: 'lg', active: true, 'show-count': true, count: '(128)' }))],
    ['con cantidad · default', list(tab({ label: 'Descargas', size: 'lg', 'show-count': true, count: '(12)' }))],
    ['disabled', list(tab({ label: 'Compatibilidad', size: 'md', disabled: true }))],
  ], { min: 240 }),
};

/** Etiqueta larga y vacía. */
export const Content = {
  // Falso positivo: axe no ve el rol que el host recibe por ElementInternals (auditoría 05 §4.1).
  parameters: { a11y: { config: { rules: [{ id: 'aria-prohibited-attr', enabled: false }] } } },
  render: () => grid([
    ['etiqueta larga', list(tab({ label: 'Especificaciones técnicas completas', active: true }))],
    ['sin texto (vacío)', list(tab({ label: '', active: true }))],
  ], { min: 260 }),
};

/** Una lista que no entra en su contenedor se desplaza en horizontal, sin barra visible. */
export const Constraints = {
  render: () => box(260, list(['Especificaciones', 'Accesorios', 'Compatibilidad', 'Documentos'].map((l, i) => tab({ label: l, active: i === 0 })).join(''))),
};
