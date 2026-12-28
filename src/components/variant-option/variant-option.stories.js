// Stories de <chint-variant-option>. Plantilla: docs/storybook.md.
import { expect, waitFor } from 'storybook/test';
import { attrs, grid, box, press } from '../../../.storybook/helpers.js';
import './variant-option.js';
import readme from './README.md?raw';

const opt = ({ label = '220 VCA', ...props } = {}) => `<chint-variant-option ${attrs(props)}>${label}</chint-variant-option>`;
const row = (html) => `<div role="radiogroup" aria-label="Tensión de bobina" style="display:flex;gap:var(--chint-space-gap-sm);flex-wrap:wrap">${html}</div>`;

export default {
  title: 'Controles y formularios/variant-option',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: '220 VCA', selected: false, unavailable: false, name: 'tension', value: '220' },
  argTypes: {
    label: { control: 'text', description: 'Label (contenido, slot por defecto)' },
    selected: { control: 'boolean', description: 'Una por grupo (`name`)' },
    unavailable: { control: 'boolean', description: 'Combinación inexistente: visible, tachada y no se elige' },
    name: { control: 'text' },
    value: { control: 'text' },
  },
  render: ({ label, ...props }) => opt({ label, ...props }),
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** State: Default, Selected y Unavailable (Hover se ve con el mouse). */
export const States = {
  render: () => grid([
    ['default', opt({ name: 'a', value: '1' })],
    ['selected', opt({ name: 'b', value: '1', selected: true })],
    ['unavailable', opt({ name: 'c', value: '1', unavailable: true })],
    ['selected + unavailable', opt({ name: 'd', value: '1', selected: true, unavailable: true })],
  ], { min: 160 }),
};

/** Grupo típico de la ficha: hasta 6 opciones cortas. */
export const Group = {
  render: () => row(['24', '110', '220', '380'].map((v, i) =>
    opt({ label: `${v} VCA`, name: 'tension', value: v, selected: v === '220', unavailable: v === '380' })).join('')),
};

/** Etiquetas largas y cortas, y vacía. */
export const Content = {
  render: () => grid([
    ['corta', opt({ label: '2P', name: 'c1', value: '1' })],
    ['larga', opt({ label: 'Bobina de 220 VCA con contactos auxiliares', name: 'c2', value: '1' })],
    ['larga · unavailable', opt({ label: 'Bobina de 220 VCA con contactos auxiliares', name: 'c3', value: '1', unavailable: true })],
    ['vacía', opt({ label: '', name: 'c4', value: '1' })],
  ], { min: 200 }),
};

/** El ancho del contenedor no es el de la pantalla (el ancho mínimo es 72). */
export const Constraints = {
  render: () => [100, 180, 280].map((w) => box(w, opt({ label: 'Bobina de 220 VCA', name: `w${w}`, value: '1', selected: true }))).join(''),
};

/** Secuencia automática: las flechas mueven y eligen, saltando la no disponible; el valor llega al <form>. */
export const Interaction = {
  render: () => `<form>${row(['24', '110', '220', '380'].map((v) =>
    opt({ label: `${v} VCA`, name: 'tension', value: v, selected: v === '24', unavailable: v === '110' })).join(''))}</form>`,
  play: async ({ canvasElement }) => {
    const [a, , c] = canvasElement.querySelectorAll('chint-variant-option');
    a.focus(); // el host es el radio (tabindex en el host, src/base/radio-control.js)
    press('ArrowRight');
    await waitFor(() => expect(c.hasAttribute('selected')).toBe(true));
    await expect(new FormData(canvasElement.querySelector('form')).get('tension')).toBe('220');
  },
};
