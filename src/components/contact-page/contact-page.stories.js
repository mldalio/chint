// Stories de <chint-contact-page>. Plantilla: docs/storybook.md.
// Los envíos se simulan reemplazando fetch durante la story: no sale ningún dato.
import { expect, waitFor } from 'storybook/test';
import './contact-page.js';
import readme from './README.md?raw';
import { attrs, deepActive } from '../../../.storybook/helpers.js';
import heroPhoto from '../../../demo/assets/contacto/hero.jpg';

const TYPES = [
  ['tecnicas', 'cog', 'Consultas Técnicas', 'Consultas sobre productos, instalación, compatibilidad o documentación técnica.'],
  ['comerciales', 'briefcase', 'Consultas Comerciales', 'Precios, disponibilidad, distribuidores y pedidos.'],
  ['garantia', 'shield-check', 'Proceso de Garantía', 'Completá los datos de la compra y adjuntá el ticket o la factura del producto.'],
  ['trabajo', 'users', '¡Trabajá con nosotros!', 'Completá tus datos, elegí el área que te interesa y adjuntá tu CV.'],
];

const page = ({ title, lead, photo, phone }) => {
  // El tipo elegido queda en ?tipo=: se limpia para que cada story empiece en el primero.
  const url = new URL(location.href);
  if (url.searchParams.has('tipo')) { url.searchParams.delete('tipo'); history.replaceState(history.state, '', url); }
  return `
  <chint-contact-page ${attrs({ phone, endpoint: '/contacto-storybook' })}>
    ${photo ? `<img slot="hero-image" src="${heroPhoto}" alt="" width="1920" height="1600">` : ''}
    <h1 slot="title">${title}</h1>
    ${lead ? `<p slot="lead">${lead}</p>` : ''}
    ${TYPES.map(([id, icon, name, text]) => `
      <h2 slot="types" data-chint-type="${id}" data-chint-icon="${icon}">${name}</h2>
      <p slot="descriptions" data-chint-type="${id}">${text}</p>`).join('')}
  </chint-contact-page>`;
};

export default {
  title: 'Páginas/contact-page',
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen', docs: { description: { component: readme } } },
  args: {
    title: '¿Dudas, consultas, sugerencias? ¡Escribinos!',
    lead: 'Elegí el tipo de consulta, completá el formulario y te respondemos a la brevedad.',
    photo: true,
    phone: '0810-222-2882',
  },
  argTypes: {
    title: { control: 'text', description: 'Slot title: el <h1> de la página' },
    lead: { control: 'text', description: 'Slot lead: bajada opcional' },
    photo: { control: 'boolean', description: 'Slot hero-image: foto de la portada. Sin foto queda el azul con la onda' },
    phone: { control: 'text', description: 'Teléfono que se ofrece si falla el envío. Vacío: no se ofrece' },
  },
  render: page,
};

const root = (canvasElement) => canvasElement.querySelector('chint-contact-page').shadowRoot;
const pick = async (canvasElement, type) => {
  const r = root(canvasElement);
  await waitFor(() => expect(r.querySelector(`[data-type="${type}"]`)).toBeTruthy());
  r.querySelector(`[data-type="${type}"]`).click();
  return r;
};
const fill = async (r) => {
  await waitFor(() => expect(r.querySelector('[name="comentario"]')).toBeTruthy());
  const values = { nombre: 'Ana Pérez', email: 'ana@empresa.com', telefono: '(011) 4444-5555 int. 23', ciudad: 'Rosario', comentario: 'Prueba' };
  for (const [name, value] of Object.entries(values)) r.querySelector(`[name="${name}"]`).value = value;
  const province = r.querySelector('chint-field-dropdown[name="provincia"]');
  [...province.children].find((o) => o.getAttribute('value') === 'Santa Fe').click();
  await waitFor(() => expect(province.value).toBe('Santa Fe'));
};
const send = async (r, ok) => {
  const real = window.fetch;
  let calls = 0;
  window.fetch = async (url, options) => {
    if (!String(url).includes('contacto-storybook')) return real(url, options);
    calls += 1;
    return new Response('', { status: ok ? 200 : 500 });
  };
  try {
    r.querySelector('form').requestSubmit();
    await waitFor(() => expect(r.querySelector('form').hasAttribute('aria-busy')).toBe(false));
    await expect(calls).toBe(1);
  } finally { window.fetch = real; }
};

/** Consultas Técnicas; Consultas Comerciales tiene los mismos campos. */
export const Playground = {};

/** Proceso de Garantía: suma comercio y ticket o factura. */
export const Warranty = {
  name: 'Tipo: Proceso de Garantía',
  play: async ({ canvasElement }) => {
    const r = await pick(canvasElement, 'garantia');
    await waitFor(() => expect(r.querySelector('[name="ticket"]')).toBeTruthy());
    await expect(r.querySelector('[name="comercio"]')).toBeTruthy();
  },
};

/** ¡Trabajá con nosotros!: domicilio, localidad, área y CV. */
export const Jobs = {
  name: 'Tipo: Trabajá con nosotros',
  play: async ({ canvasElement }) => {
    const r = await pick(canvasElement, 'trabajo');
    await waitFor(() => expect(r.querySelector('[name="cv"]')).toBeTruthy());
    await expect(r.querySelector('.submit').textContent).toBe('Enviar CV');
  },
};

/** Enviar vacío: cada campo dice qué falta, el aviso los cuenta y el foco va al primero. */
export const Errors = {
  name: 'Estado: con errores',
  play: async ({ canvasElement }) => {
    const r = root(canvasElement);
    await waitFor(() => expect(r.querySelector('[name="nombre"]')).toBeTruthy());
    r.querySelector('form').requestSubmit();
    await expect(r.querySelector('.notice').textContent).toBe('Hay 6 campos para revisar.');
    await expect(deepActive().getAttribute('name')).toBe('nombre');
  },
};

/** Enviado: la confirmación reemplaza al formulario y recibe el foco. */
export const Sent = {
  name: 'Estado: enviado',
  play: async ({ canvasElement }) => {
    const r = root(canvasElement);
    await fill(r);
    await send(r, true);
    await expect(r.querySelector('.done').hidden).toBe(false);
    await expect(deepActive().classList.contains('done-title')).toBe(true);
  },
};

/** Falló el envío: los datos se conservan y se ofrece el teléfono. */
export const Failed = {
  name: 'Estado: error de envío',
  play: async ({ canvasElement }) => {
    const r = root(canvasElement);
    await fill(r);
    await send(r, false);
    await expect(r.querySelector('.notice').dataset.state).toBe('error');
    await expect(r.querySelector('.notice a').getAttribute('href')).toBe('tel:08102222882');
    await expect(r.querySelector('[name="nombre"]').value).toBe('Ana Pérez');
  },
};

/** Sin foto ni bajada: portada azul con la onda. */
export const WithoutPhoto = { name: 'Sin foto', args: { photo: false, lead: '' } };

/** Mobile (390): tipos de a dos por fila y el nombre del tipo solo en su botón. */
export const Mobile = { globals: { viewport: { value: 'w390', isRotated: false } } };
