// Stories de <chint-badge-certification>. Plantilla: docs/storybook.md.
import { grid, box } from '../../../.storybook/helpers.js';
import './badge-certification.js';
import readme from './README.md?raw';

// Logo de ejemplo: SVG propio de andamiaje (no es el logo oficial de ninguna norma).
const LOGO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="#1e50e6" stroke-width="2"/><path d="M7 12l3 3 7-7" fill="none" stroke="#1e50e6" stroke-width="2"/></svg>');
const badge = ({ label, logo }) => `<chint-badge-certification>${logo ? `<img slot="logo" src="${logo}" alt="${label}">` : ''}${label}</chint-badge-certification>`;

export default {
  title: '5 · Contenido y datos/badge-certification',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'ISO 9001', logo: LOGO },
  argTypes: {
    label: { control: 'text', description: 'Label (contenido): nombre de la norma' },
    logo: { control: 'text', description: 'Slot logo (URL de <img> con alt). Vacío: sin hueco' },
  },
  render: (args) => badge(args),
};

export const Playground = {};

/** Con y sin logo, y varias normas juntas. */
export const Content = {
  render: () => grid([
    ['con logo', badge({ label: 'ISO 9001', logo: LOGO })],
    ['sin logo', badge({ label: 'ISO 9001' })],
    ['vacío', '<chint-badge-certification></chint-badge-certification>'],
  ]) + `<div style="display:flex;flex-wrap:wrap;gap:var(--chint-space-gap-sm);margin-top:24px">
    ${['IEC', 'CE', 'ISO 9001', 'UL', 'IRAM'].map((l) => badge({ label: l, logo: LOGO })).join('')}</div>`,
};

export const Edge = {
  render: () => box(200, badge({ label: 'IEC 60947-4-1 contactores y arrancadores de motor', logo: LOGO })),
};
