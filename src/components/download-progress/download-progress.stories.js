// Stories de <chint-download-progress>. Plantilla: docs/storybook.md.
import { attrs, grid, box } from '../../../.storybook/helpers.js';
import { expect, fn, userEvent } from 'storybook/test';
import './download-progress.js';
import readme from './README.md?raw';

const item = ({ name, ...props }) => `<chint-download-progress ${attrs(props)}>${name}</chint-download-progress>`;
const base = { name: 'Fichas técnicas - Riel DIN.zip', open: true, state: 'working', value: 12, max: 42 };

export default {
  title: 'Overlays/download-progress',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: base,
  argTypes: {
    state: { control: 'select', options: ['working', 'done', 'canceled', 'error'] },
    value: { control: 'number' },
    max: { control: 'number' },
    open: { control: 'boolean' },
    name: { control: 'text', description: 'Nombre del archivo (contenido)' },
  },
  render: (args) => box(400, item(args)),
};

export const Playground = {};

/** Todos los estados, el armado final, un solo archivo y un nombre largo en 320. */
export const States = {
  render: () => grid([
    ['working', box(400, item(base))],
    ['working, último paso', box(400, item({ ...base, value: 42 }))],
    ['done', box(400, item({ ...base, state: 'done', value: 42 }))],
    ['canceled', box(400, item({ ...base, state: 'canceled' }))],
    ['error', box(400, item({ ...base, state: 'error' }))],
    ['un archivo', box(400, item({ ...base, value: 0, max: 1 }))],
    ['nombre largo, 320', box(320, item({ ...base, name: 'Fichas técnicas - Riel DIN - Interruptores termomagnéticos 6 kA.zip', value: 1200, max: 1227 }))],
  ]),
};

/** Cancelar emite `chint:cancel`; cancelada, se puede cerrar y reanudar. */
export const Cancel = {
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector('chint-download-progress');
    const root = el.shadowRoot;
    const onCancel = fn();
    const onRetry = fn();
    const onClose = fn();
    el.addEventListener('chint:cancel', onCancel);
    el.addEventListener('chint:retry', onRetry);
    el.addEventListener('close', onClose);
    await expect(root.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('12');
    await expect(root.querySelector('.close').hidden).toBe(true);
    await userEvent.click(root.querySelector('.action').shadowRoot.querySelector('button'));
    await expect(onCancel).toHaveBeenCalledTimes(1);
    el.state = 'canceled';
    await expect(root.querySelector('.live').textContent).toContain('Cancelada');
    await userEvent.click(root.querySelector('.action').shadowRoot.querySelector('button'));
    await expect(onRetry).toHaveBeenCalledTimes(1);
    await userEvent.click(root.querySelector('.close').shadowRoot.querySelector('button'));
    await expect(onClose).toHaveBeenCalledTimes(1);
    await expect(el.open).toBe(false);
  },
};
