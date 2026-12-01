// Arma las muestras de tokens de la demo a partir de tokens/tokens.json.
import tokens from '../tokens/tokens.json';
import { iconNames } from '../src/base/icons.js';

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const varName = (path) => `--chint-${path.join('-')}`;

function leaves(tree, path = []) {
  return Object.entries(tree).flatMap(([k, v]) => (v.$value !== undefined ? [{ path: [...path, k], token: v }] : leaves(v, [...path, k])));
}

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

const semantic = tokens.semantic.Desktop;

// button: Type × Size por Tone (Tertiary solo md y lg)
for (const box of document.querySelectorAll('[data-demo-buttons]')) {
  const tone = box.dataset.demoButtons;
  for (const type of ['primary', 'secondary', 'tertiary']) {
    const row = el('div', 'demo-row');
    for (const size of type === 'tertiary' ? ['md', 'lg'] : ['sm', 'md', 'lg']) {
      const b = el('chint-button', null, type === 'tertiary' ? 'Ver todo' : 'Botón');
      b.setAttribute('type', type);
      b.setAttribute('size', size);
      b.setAttribute('show-right-icon', '');
      if (tone === 'on-dark') b.setAttribute('tone', 'on-dark');
      row.append(b);
    }
    box.append(row);
  }
}

// button/icon: Type × Size
const biBox = document.querySelector('[data-demo-button-icons]');
for (const type of ['primary', 'secondary', 'tertiary']) {
  const row = el('div', 'demo-row');
  for (const size of ['sm', 'md', 'lg']) {
    const b = el('chint-button-icon');
    b.id = `bi-${type[0]}${size}`;
    b.setAttribute('type', type);
    b.setAttribute('size', size);
    b.setAttribute('icon', 'search');
    b.setAttribute('aria-label', `Buscar (${type} ${size})`);
    row.append(b);
  }
  biBox.append(row);
}
// Toggle de ejemplo: alterna open (aria-expanded)
for (const t of document.querySelectorAll('[data-demo-toggle]')) t.addEventListener('click', () => t.toggleAttribute('open'));
// Galería de íconos
const iconsBox = document.querySelector('[data-demo-icons]');
for (const name of iconNames) {
  const b = el('chint-button-icon');
  b.setAttribute('type', 'tertiary');
  b.setAttribute('size', 'md');
  b.setAttribute('icon', name);
  b.setAttribute('aria-label', name);
  b.title = name;
  iconsBox.append(b);
}

// Formulario de controles: muestra lo que se enviaría
const form = document.querySelector('#demo-form');
const out = document.querySelector('#demo-form-out');
const showForm = () => { out.textContent = 'FormData: ' + ([...new FormData(form)].map(([k, v]) => `${k}=${v}`).join(' · ') || '(vacío)'); };
form.addEventListener('change', showForm);
document.querySelector('.demo-filter-grid').addEventListener('change', showForm);
form.addEventListener('submit', (e) => { e.preventDefault(); showForm(); });
document.querySelector('#demo-submit').addEventListener('click', () => form.requestSubmit());
document.querySelector('#demo-reset').addEventListener('click', () => { form.reset(); showForm(); });
showForm();

// Pestañas: muestra la activa
const tablist = document.querySelector('#demo-tablist');
const tabOut = document.querySelector('#demo-tab-out');
const showTab = () => { tabOut.textContent = tablist.selected?.firstChild.textContent.trim() ?? '—'; };
tablist.addEventListener('change', showTab);
showTab();
// Carrusel de ejemplo: flechas y puntos mueven la página activa
const dots = [...document.querySelectorAll('#demo-carousel chint-carousel-dot')];
const go = (i) => dots.forEach((d, j) => d.toggleAttribute('active', j === (i + dots.length) % dots.length));
const activeDot = () => dots.findIndex((d) => d.hasAttribute('active'));
dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
document.querySelector('#arr-prev').addEventListener('click', () => go(activeDot() - 1));
document.querySelector('#arr-next').addEventListener('click', () => go(activeDot() + 1));

// Color
const swatches = document.querySelector('[data-demo-swatches]');
for (const { path, token } of leaves(semantic.color, ['color'])) {
  const card = el('div', 'demo-swatch');
  const chip = el('div', 'demo-swatch-chip');
  chip.style.background = `var(${varName(path)})`;
  card.append(chip, el('code', 'role-label-strong', path.join('/')), el('span', 'role-label demo-muted', token.$description ?? ''));
  swatches.append(card);
}

// Estilos de texto
const roles = document.querySelector('[data-demo-roles]');
for (const r of tokens.$roles) {
  const row = el('div', 'demo-role');
  row.append(el('span', 'role-label demo-muted', r.name), el('p', r.name.replace('/', '-'), 'Interruptor termomagnético NXB-63 1P C10 6kA'));
  roles.append(row);
}

// Espaciado (cambia según el modo)
const space = document.querySelector('[data-demo-space]');
for (const { path } of leaves(semantic.space, ['space']).filter(({ path }) => path[1] === 'gap')) {
  const row = el('div', 'demo-role');
  const bar = el('div', 'demo-bar');
  bar.style.inlineSize = `var(${varName(path)})`;
  row.append(el('span', 'role-label demo-muted', path.join('/')), bar);
  space.append(row);
}

// Modo activo
const MODES = [['Wide', '(min-width: 2560px)'], ['Large', '(min-width: 1920px)'], ['Mobile', '(max-width: 767px)'], ['Tablet', '(min-width: 768px) and (max-width: 1023px)']];
function updateMode() {
  document.querySelector('[data-demo-mode]').textContent = MODES.find(([, q]) => matchMedia(q).matches)?.[0] ?? 'Desktop';
  document.querySelector('[data-demo-gutter]').textContent = css('--chint-layout-gutter');
}
updateMode();
addEventListener('resize', updateMode);

// filter/group: evento toggle
for (const g of document.querySelectorAll('chint-filter-group')) g.addEventListener('toggle', (e) => { document.querySelector('#demo-fg-out').textContent = 'toggle: ' + g.querySelector('[slot=title]').textContent + ' → ' + (e.detail.open ? 'abierto' : 'cerrado'); });

// filter/panel y filter/drawer: abre el drawer y muestra los eventos y el FormData
const panelOut = document.querySelector('#demo-panel-out');
const drawer = document.querySelector('#demo-drawer');
const formData = (sel) => [...new FormData(document.querySelector(sel))].map(([k, v]) => `${k}=${v}`).join(' · ') || '(vacío)';
const logPanel = (msg) => { panelOut.textContent = msg; };
document.querySelector('#demo-drawer-open').addEventListener('click', () => drawer.show());
document.querySelector('#demo-panel').addEventListener('chint:clear', () => logPanel(`panel · chint:clear → ${formData('#demo-panel-form')}`));
document.querySelector('#demo-panel-form').addEventListener('change', () => logPanel(`panel · ${formData('#demo-panel-form')}`));
drawer.addEventListener('chint:clear', () => logPanel(`drawer · chint:clear → ${formData('#demo-drawer-form')}`));
drawer.addEventListener('chint:apply', () => logPanel(`drawer · chint:apply → ${formData('#demo-drawer-form')}`));
drawer.addEventListener('toggle', (e) => { if (!e.detail.open) panelOut.textContent += ' · drawer cerrado'; });

// Desplegables: muestra lo que se enviaría
const ddForm = document.querySelector('#demo-dropdown-form');
const ddOut = document.querySelector('#demo-dropdown-out');
const showDd = () => { ddOut.textContent = 'FormData: ' + [...new FormData(ddForm)].map(([k, v]) => `${k}=${v}`).join(' · '); };
ddForm.addEventListener('change', showDd);
document.querySelector('#demo-dropdown-reset').addEventListener('click', () => { ddForm.reset(); showDd(); });
customElements.whenDefined('chint-field-dropdown').then(() => requestAnimationFrame(showDd));

// Variantes: muestra lo que se enviaría
const vForm = document.querySelector('#demo-variant-form');
const vOut = document.querySelector('#demo-variant-out');
const showV = () => { vOut.textContent = 'FormData: ' + [...new FormData(vForm)].map(([k, v]) => `${k}=${v}`).join(' · '); };
vForm.addEventListener('change', showV);
customElements.whenDefined('chint-variant-selector').then(() => requestAnimationFrame(showV));

// Selector de vista
document.querySelector('#demo-view').addEventListener('change', (e) => { document.querySelector('#demo-view-out').textContent = 'Vista: ' + e.detail.view; });

// Grupos de productos: muestra el evento toggle
for (const id of ['#demo-gh', '#demo-see-more']) document.querySelector(id).addEventListener('toggle', (e) => { document.querySelector('#demo-related-out').textContent = id + ' toggle: open=' + e.detail.open; });

// Barra de búsqueda: muestra input y chint:search-submit
const searchBar = document.querySelector('#demo-search');
const searchOut = document.querySelector('#demo-search-out');
searchBar.addEventListener('input', () => { searchOut.textContent = 'input → «' + searchBar.value + '»'; });
searchBar.addEventListener('chint:search-submit', (e) => { searchOut.textContent = 'chint:search-submit → «' + e.detail.query + '»'; });

// Modal de descargas: ejemplo fijo y armado con src/data/ (getProductDownloads)
import { getProductDownloads } from '../src/data/productos.js';
document.querySelector('#demo-modal-open').addEventListener('click', () => document.querySelector('#demo-modal').show());
document.querySelector('#demo-modal-data').addEventListener('click', async () => {
  const modal = document.querySelector('#demo-modal-2');
  const data = await getProductDownloads('nxc-25-220v-50-60hz');
  if (!data) return;
  const node = (tag, attrs, text) => Object.assign(document.createElement(tag), attrs, text != null ? { textContent: text } : {});
  const rows = data.files.map((f) => {
    const row = node('chint-download-row', {}, f.title);
    row.setAttribute('icon', f.icon);
    row.setAttribute('href', f.href);
    row.setAttribute('target', '_blank');
    row.append(Object.assign(node('span', {}, f.format), { slot: 'format' }));
    return row;
  });
  const img = node('img', { src: data.product.image, alt: '' }); img.slot = 'image';
  const name = node('span', {}, data.product.sku); name.slot = 'name';
  const desc = node('span', {}, data.product.description); desc.slot = 'description';
  modal.replaceChildren(img, name, desc, ...rows);
  modal.show();
});

// Paginación armada: muestra el evento chint:page
document.querySelector('#demo-pagination-built').addEventListener('chint:page', (e) => { document.querySelector('#demo-pagination-log').textContent = 'chint:page → página ' + e.detail.page; });

// Bottom sheet de subfamilias (navegación)
document.querySelector('#demo-subs-open').addEventListener('click', () => document.querySelector('#demo-subs').show());
