// Stories de <chint-tag-feature>. Plantilla: docs/storybook.md. Solo pasa lo que corresponde a este componente.
import './tag-feature.js';
import readme from './README.md?raw';

export default {
  title: 'Contenido y datos/tag-feature',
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

/** `tone="accent"`: la etiqueta «Nuevo», que destaca sobre las de características. */
export const Accent = {
  render: () => `<div style="display:flex;gap:8px"><chint-tag-feature tone="accent">Nuevo</chint-tag-feature><chint-tag-feature>3P</chint-tag-feature></div>`,
};

/** El ancho del contenedor no es el de la pantalla: el texto que no entra se corta con «…». */
export const Constraints = {
  render: () => [80, 160, 280].map((w) => `
    <div style="width:${w}px;outline:1px dashed #ccc;margin-bottom:12px">
      <chint-tag-feature>Corriente nominal 63 A · curva C</chint-tag-feature>
    </div>`).join(''),
};

/** Fondo `bg/soft` con borde interno `border/subtle`: se distingue sobre el blanco de la card y sobre las bandas grises. */
export const Backgrounds = {
  render: () => ['--chint-color-bg-page', '--chint-color-bg-subtle', '--chint-color-bg-soft'].map((v) => `
    <div style="background:var(${v});padding:16px;display:flex;gap:8px;margin-bottom:8px">
      <chint-tag-feature>3P</chint-tag-feature><chint-tag-feature>25 A</chint-tag-feature><chint-tag-feature>220 VCA</chint-tag-feature>
    </div>`).join(''),
};
