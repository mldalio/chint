// Stories de <chint-carousel-dot>. Plantilla: docs/storybook.md.
import { attrs, grid } from '../../../.storybook/helpers.js';
import './carousel-dot.js';
import readme from './README.md?raw';

export default {
  title: 'Media/carousel-dot',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: readme } } },
  args: { active: false, 'aria-label': 'Página 1' },
  argTypes: {
    active: { control: 'boolean', description: 'State (Active · Inactive). En Figma el valor por defecto es Active' },
    'aria-label': { control: 'text', description: 'Obligatorio (por ejemplo «Página 2»)' },
  },
  render: (args) => `<chint-carousel-dot ${attrs(args)}></chint-carousel-dot>`,
};

/** Una instancia con todos los controles. */
export const Playground = {};

/** State: Inactive · Active. */
export const States = {
  render: () => grid([
    ['inactive', '<chint-carousel-dot aria-label="Página 2"></chint-carousel-dot>'],
    ['active', '<chint-carousel-dot aria-label="Página 1" active></chint-carousel-dot>'],
  ], { min: 100 }),
};

/** Un grupo de puntos como lo arma un carrusel: el clic mueve `active`. */
export const Group = {
  render: () => {
    const wrap = document.createElement('div');
    // space/gap/md: los puntos a 24 de centro a centro, como en section/related-products (WCAG 2.5.8).
    wrap.style.cssText = 'display:flex;gap:var(--chint-space-gap-md);align-items:center';
    wrap.innerHTML = [1, 2, 3, 4, 5].map((n) => `<chint-carousel-dot aria-label="Página ${n}" ${n === 1 ? 'active' : ''}></chint-carousel-dot>`).join('');
    wrap.addEventListener('click', (e) => {
      const dot = e.target.closest('chint-carousel-dot');
      if (!dot) return;
      wrap.querySelectorAll('chint-carousel-dot').forEach((d) => d.toggleAttribute('active', d === dot));
    });
    return wrap;
  },
};
