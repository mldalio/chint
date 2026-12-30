// Stories de <chint-button>. Plantilla: docs/storybook.md.
import { expect, userEvent, fn } from 'storybook/test';
import { attrs, grid, box, onDark, focusInside } from '../../../.storybook/helpers.js';
import './button.js';
import readme from './README.md?raw';

const button = ({ label, counter, ...props }) =>
  `<chint-button ${attrs(props)}>${label}${props['show-counter'] ? `<span slot="counter">${counter}</span>` : ''}</chint-button>`;

export default {
  title: 'Acciones/button',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { label: 'Ver productos', type: 'primary', tone: 'default', size: 'md', 'show-left-icon': false, 'left-icon': 'funnel',
    'show-right-icon': true, 'right-icon': 'arrow-right', 'show-counter': false, counter: '2', href: '', disabled: false, loading: false },
  argTypes: {
    label: { control: 'text', description: 'Label (contenido)' },
    type: { control: 'inline-radio', options: ['primary', 'secondary', 'tertiary'] },
    tone: { control: 'inline-radio', options: ['default', 'on-dark'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'], description: 'Tertiary no tiene sm (se toma md)' },
    'show-left-icon': { control: 'boolean' },
    'left-icon': { control: 'select', options: ['funnel', 'arrow-right', 'download'] },
    'show-right-icon': { control: 'boolean', description: 'En Figma viene activado; en código arranca apagado' },
    'right-icon': { control: 'inline-radio', options: ['arrow-right', 'download'] },
    'show-counter': { control: 'boolean', description: 'Solo sm y md' },
    counter: { control: 'text', description: 'Slot counter' },
    href: { control: 'text', description: 'Con href es un <a>; sin href, un <button>' },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean', description: 'Envío en curso: ícono que gira, sigue enfocable y no responde al clic' },
  },
  render: (args) => (args.tone === 'on-dark' ? onDark(button(args)) : button(args)),
};

/** Una instancia con todos los controles: acá se explora sin dejar rastro. */
export const Playground = {};

const SIZES = ['sm', 'md', 'lg'];
const variants = (tone) => ['primary', 'secondary', 'tertiary'].flatMap((type) =>
  SIZES.filter((size) => !(type === 'tertiary' && size === 'sm')) // Figma: Tertiary solo md y lg
    .map((size) => [`${type} · ${size}`, button({ label: 'Ver productos', type, size, tone, 'show-right-icon': true })]));

/** Type × Size × Tone, como en el set de Figma (Tertiary sin sm). */
export const Variants = {
  render: () => grid(variants('default'), { min: 200 }) + '<div style="height:24px"></div>' + onDark(grid(variants('on-dark').map(([l, h]) => [`<span style="color:#fff">${l}</span>`, h]), { min: 200 })),
};

/** Disabled, link, contador y botón solo con ícono. Hover, Pressed y Focus son reales: pasá el mouse, hacé clic o usá Tab. */
export const States = {
  render: () => grid([
    ['default', button({ label: 'Botón', 'show-right-icon': true })],
    ['disabled', button({ label: 'Botón', 'show-right-icon': true, disabled: true })],
    ['loading', button({ label: 'Enviando…', loading: true })],
    ['link (href)', button({ label: 'Ir a productos', href: '#', 'show-right-icon': true })],
    ['link disabled', button({ label: 'Ir a productos', href: '#', 'show-right-icon': true, disabled: true })],
    ['con contador (sm)', button({ label: 'Filtros', type: 'secondary', size: 'sm', 'show-left-icon': true, 'show-counter': true, counter: '3' })],
    ['con contador (md)', button({ label: 'Filtros', type: 'secondary', 'show-left-icon': true, 'show-counter': true, counter: '3' })],
    ['solo ícono (aria-label)', button({ label: '', 'aria-label': 'Descargar', 'show-right-icon': true, 'right-icon': 'download' })],
  ]),
};

/** Íconos presentes y ausentes, y etiquetas de largo distinto. */
export const Content = {
  // Andamiaje: incluye un caso sin texto a propósito (sin nombre accesible).
  parameters: { a11y: { config: { rules: [{ id: 'button-name', enabled: false }] } } },
  render: () => grid([
    ['sin íconos', button({ label: 'Ver productos' })],
    ['ícono izquierdo', button({ label: 'Filtros', type: 'secondary', 'show-left-icon': true })],
    ['ícono derecho: descarga', button({ label: 'Descargar catálogo', 'show-right-icon': true, 'right-icon': 'download' })],
    ['ambos íconos', button({ label: 'Filtros', 'show-left-icon': true, 'show-right-icon': true })],
    ['etiqueta de una letra', button({ label: 'A' })],
    ['etiqueta sin texto (vacío)', button({ label: '' })],
  ]),
};

/** El ancho del contenedor no es el de la pantalla: una etiqueta larga se trunca con «…», nunca pasa a dos líneas. */
export const Constraints = {
  render: () => [120, 200, 320].map((w) =>
    box(w, button({ label: 'Descargar catálogo completo de productos', 'show-right-icon': true, 'right-icon': 'download' }))).join(''),
};

/** Secuencia automática: el foco llega al botón y un clic lo activa; el deshabilitado no recibe foco ni clic. */
export const Interaction = {
  render: () => `<div style="display:flex;gap:16px">${button({ label: 'Activo' })}${button({ label: 'Deshabilitado', disabled: true })}</div>`,
  play: async ({ canvasElement }) => {
    const [active, disabled] = canvasElement.querySelectorAll('chint-button');
    const onClick = fn();
    active.addEventListener('click', onClick);
    disabled.addEventListener('click', onClick);
    const inner = focusInside(active);
    await expect(active.shadowRoot.activeElement).toBe(inner);
    await userEvent.click(inner);
    await expect(onClick).toHaveBeenCalledTimes(1);
    focusInside(disabled);
    await expect(disabled.shadowRoot.activeElement).toBeNull();
    await userEvent.click(disabled.shadowRoot.querySelector('button'));
    await expect(onClick).toHaveBeenCalledTimes(1);
  },
};
