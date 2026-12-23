// Stories de <chint-product-summary>. Plantilla: docs/storybook.md.
import './product-summary.js';
import '../product-media/product-media.js';
import '../breadcrumbs/breadcrumbs.js';
import '../button/button.js';
import '../variant-selector/variant-selector.js';
import '../variant-option/variant-option.js';
import '../stat-item/stat-item.js';
import readme from './README.md?raw';

const IMG = 'https://s3.coresagroup.com/CHINT/B2B/925735.png';

const HIGHLIGHTS = [['25 A', 'Corriente'], ['3', 'Polos'], ['220 VCA', 'Tensión de bobina']];

const summary = ({ media, image, category, title, text, variants, highlights, actions, ...props }) => `
  <chint-product-summary ${props['show-copy-code'] ? 'show-copy-code' : ''} ${props['show-code-info'] ? 'show-code-info' : ''}>
    <chint-breadcrumbs slot="breadcrumbs"><a href="#">Inicio</a><a href="#">Productos</a><a href="#">Contactores</a><span>${title}</span></chint-breadcrumbs>
    ${image ? (media === 'product-media'
      ? `<chint-product-media slot="image" share-title="${title}"><img src="${image}" alt="${title}"></chint-product-media>`
      : `<img slot="image" src="${image}" alt="${title}">`) : ''}
    ${category ? `<span slot="category">${category}</span>` : ''}
    <h1 slot="title">${title}</h1>
    ${text ? `<span slot="summary">${text}</span>` : ''}
    ${variants ? `<chint-variant-selector slot="variants" show-value show-control>
      <span slot="attribute">Tensión de bobina</span><span slot="value">220 VCA</span>
      <div slot="control" style="display:flex;gap:8px">
        <chint-variant-option name="v" value="110" >110 V</chint-variant-option>
        <chint-variant-option name="v" value="220" selected>220 V</chint-variant-option>
        <chint-variant-option name="v" value="380" unavailable>380 V</chint-variant-option>
      </div></chint-variant-selector>` : ''}
    ${highlights ? `<h2 slot="highlights-title">Especificaciones</h2>${HIGHLIGHTS.map(([v, l]) => `<chint-stat-item slot="highlights" regular-label><span slot="value">${v}</span><span slot="label">${l}</span></chint-stat-item>`).join('')}` : ''}
    ${actions ? `<chint-button slot="actions" type="primary" size="lg" href="#" show-right-icon right-icon="download">Ficha técnica</chint-button>
      ${actions > 1 ? '<chint-button slot="actions" type="secondary" size="lg" href="#">Ver accesorios</chint-button>' : ''}` : ''}
  </chint-product-summary>`;

export default {
  title: 'Ficha de producto/product-summary',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } }, layout: 'fullscreen' },
  args: { 'show-copy-code': true, media: 'product-media', image: IMG, category: 'Contactores', title: 'NXC-25 220V 50/60Hz',
    text: 'In: 25 A · 3 polos · Aux. incorporado: 1NA + 1NC', variants: true, highlights: true, 'show-code-info': true, actions: 2 },
  argTypes: {
    'show-copy-code': { control: 'boolean', description: 'Botón «Copiar código» junto al nombre' },
    media: { control: 'inline-radio', options: ['product-media', 'img'], description: 'Slot image: <chint-product-media> (la ficha) o una <img> suelta' },
    image: { control: 'text', description: 'Slot image (URL). Vacío: placeholder/image' },
    category: { control: 'text', description: 'Slot category. Vacío: no se muestra' },
    title: { control: 'text', description: 'Slot title (h1 del CMS)' },
    text: { control: 'text', description: 'Slot summary. Vacío: no se muestra' },
    variants: { control: 'boolean', description: 'Slot variants (un <chint-variant-selector> por atributo)' },
    highlights: { control: 'boolean', description: 'Slots highlights-title (h2) y highlights (<chint-stat-item>): datos destacados debajo de las variantes' },
    'show-code-info': { control: 'boolean', description: 'Link «Cómo leer el código» debajo del nombre (emite chint:code-info)' },
    actions: { control: { type: 'number', min: 0, max: 2 }, description: 'Slot actions: hasta 2 <chint-button size="lg">' },
  },
  render: summary,
};

/** Una instancia con todos los controles. Revisarla también a 390 px (la foto pasa arriba). */
export const Playground = {};

/** Foto como <img> suelta, en vez de <chint-product-media>. */
export const PlainImage = { args: { media: 'img' } };

/** Sin foto (placeholder), sin categoría ni resumen. */
export const MissingData = { args: { image: '', category: '', text: '' } };

/** Sin variantes ni acciones: el divisor no queda de más (un accesorio). */
export const Bare = { args: { variants: false, highlights: false, 'show-code-info': false, actions: 0 } };

/** Solo acciones, sin variantes (un solo divisor). */
export const OnlyActions = { args: { variants: false, highlights: false, actions: 1 } };

/** Nombre y resumen largos. */
export const LongContent = {
  args: { title: 'NM8N-1250S 3P 1250 A Interruptor automático de caja moldeada con regulación termomagnética', text: 'In: 1250 A · 3 polos · Poder de corte 70 kA · Regulación térmica 0,8–1 In · Regulación magnética 5–10 In · Montaje fijo · Bornes delanteros para barra y cable' },
};
