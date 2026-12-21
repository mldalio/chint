// Stories de <chint-document-row>. Plantilla: docs/storybook.md.
import './document-row.js';
import readme from './README.md?raw';

export default {
  title: '5 · Contenido y datos/document-row',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { icon: 'datasheet', title: 'Ficha técnica', meta: 'PDF · 1,2 MB', href: '#' },
  argTypes: {
    icon: { control: 'select', options: ['datasheet', 'catalog', 'manual', 'certificate', 'cad'] },
    title: { control: 'text' }, meta: { control: 'text' }, href: { control: 'text' },
  },
  render: ({ icon, title, meta, href }) => `<chint-document-row icon="${icon}" ${href ? `href="${href}"` : ''}>${title}<span slot="meta">${meta}</span></chint-document-row>`,
};

export const Playground = {};

/** Un ícono por tipo de archivo (provisorios, a trabajar mejor). */
export const FileTypes = {
  render: () => `<div style="display:grid;gap:8px;max-width:720px">
    <chint-document-row icon="datasheet" href="#">Ficha técnica<span slot="meta">PDF · 1,2 MB</span></chint-document-row>
    <chint-document-row icon="catalog" href="#">Catálogo de la línea<span slot="meta">PDF · 4,8 MB</span></chint-document-row>
    <chint-document-row icon="manual" href="#">Manual de instalación<span slot="meta">PDF · 2,1 MB</span></chint-document-row>
    <chint-document-row icon="certificate" href="#">Certificados<span slot="meta">PDF · 320 KB</span></chint-document-row>
    <chint-document-row icon="cad" href="#">Planos CAD<span slot="meta">DWG · 2,4 MB</span></chint-document-row></div>`,
};

/** Título largo y fila sin archivo (sin botón). */
export const Edge = {
  render: () => `<div style="display:grid;gap:8px;max-width:520px">
    <chint-document-row icon="manual" href="#">Manual de instalación y mantenimiento de interruptores de caja moldeada NM8N-125S a NM8N-1250S<span slot="meta">PDF · 14,8 MB · Español e inglés</span></chint-document-row>
    <chint-document-row icon="certificate">Certificado sin archivo<span slot="meta">PDF</span></chint-document-row></div>`,
};

/** md: la ficha (ícono sobre caja). sm: el modal de descargas (ícono chico, sin caja). */
export const Sizes = {
  render: () => `<div style="display:grid;gap:8px;max-width:620px">
    <chint-document-row icon="manual" href="#">Manual de instalación (md)<span slot="meta">PDF</span></chint-document-row>
    <chint-document-row size="sm" icon="manual" href="#">Manual de instalación (sm)<span slot="meta">PDF</span></chint-document-row></div>`,
};
