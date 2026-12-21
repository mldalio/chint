// Stories de <chint-document-row>. Plantilla: docs/storybook.md.
import './document-row.js';
import readme from './README.md?raw';

export default {
  title: '5 · Contenido y datos/document-row',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { icon: 'file-text', title: 'Ficha técnica', meta: 'PDF · 1,2 MB', href: '#' },
  argTypes: {
    icon: { control: 'select', options: ['file-text', 'book-open', 'book', 'badge-check', 'drafting-compass'] },
    title: { control: 'text' }, meta: { control: 'text' }, href: { control: 'text' },
  },
  render: ({ icon, title, meta, href }) => `<chint-document-row icon="${icon}" ${href ? `href="${href}"` : ''}>${title}<span slot="meta">${meta}</span></chint-document-row>`,
};

export const Playground = {};

/** Un ícono por tipo de archivo (provisorios, a trabajar mejor). */
export const FileTypes = {
  render: () => `<div style="display:grid;gap:8px;max-width:720px">
    <chint-document-row icon="file-text" href="#">Ficha técnica<span slot="meta">PDF · 1,2 MB</span></chint-document-row>
    <chint-document-row icon="book-open" href="#">Catálogo de la línea<span slot="meta">PDF · 4,8 MB</span></chint-document-row>
    <chint-document-row icon="book" href="#">Manual de instalación<span slot="meta">PDF · 2,1 MB</span></chint-document-row>
    <chint-document-row icon="badge-check" href="#">Certificados<span slot="meta">PDF · 320 KB</span></chint-document-row>
    <chint-document-row icon="drafting-compass" href="#">Planos CAD<span slot="meta">DWG · 2,4 MB</span></chint-document-row></div>`,
};

/** Título largo y fila sin archivo (sin botón). */
export const Edge = {
  render: () => `<div style="display:grid;gap:8px;max-width:520px">
    <chint-document-row icon="book" href="#">Manual de instalación y mantenimiento de interruptores de caja moldeada NM8N-125S a NM8N-1250S<span slot="meta">PDF · 14,8 MB · Español e inglés</span></chint-document-row>
    <chint-document-row icon="badge-check">Certificado sin archivo<span slot="meta">PDF</span></chint-document-row></div>`,
};
