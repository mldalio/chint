// Stories de <chint-tag-feature>. Plantilla: docs/storybook.md. Solo pasa lo que corresponde a este componente.
import './tag-feature.js';
import readme from './README.md?raw';

export default {
  title: '5 · Contenido y datos/tag-feature',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: '220 VCA' },
  argTypes: { label: { control: 'text', description: 'Label (contenido, slot por defecto)' } },
  render: ({ label }) => `<chint-tag-feature>${label}</chint-tag-feature>`,
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

/** Texto corto, largo y vacío. */
export const Content = {
  render: () => `
    <div style="display:grid;gap:16px;justify-items:start">
      <chint-tag-feature>2P</chint-tag-feature>
      <chint-tag-feature>Corriente nominal 63 A · curva C · poder de corte 6 kA</chint-tag-feature>
      <chint-tag-feature></chint-tag-feature>
    </div>`,
};

/** El ancho del contenedor no es el de la pantalla: el texto que no entra se corta con «…». */
export const Constraints = {
  render: () => [80, 160, 280].map((w) => `
    <div style="width:${w}px;outline:1px dashed #ccc;margin-bottom:12px">
      <chint-tag-feature>Corriente nominal 63 A · curva C</chint-tag-feature>
    </div>`).join(''),
};
