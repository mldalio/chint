// Sigue el cursor sobre superficies con data-tex y publica --mx / --my (px) y --px / --py (-1…1). Un solo listener por
// raíz, throttled con rAF. Sin efecto con prefers-reduced-motion ni con táctil.
export function trackPointer(root, selector = '[data-tex]') {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  let last = null;
  const apply = () => {
    raf = 0;
    const { surface, e } = last;
    const r = surface.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    surface.style.setProperty('--mx', `${x}px`);
    surface.style.setProperty('--my', `${y}px`);
    surface.style.setProperty('--px', ((x / r.width) * 2 - 1).toFixed(3));
    surface.style.setProperty('--py', ((y / r.height) * 2 - 1).toFixed(3));
  };
  const find = (e) => e.composedPath().find((n) => n.matches?.(selector));
  root.addEventListener('pointermove', (e) => {
    if (reduce.matches || e.pointerType === 'touch') return;
    const surface = find(e);
    if (!surface) return;
    last = { surface, e };
    if (!raf) raf = requestAnimationFrame(apply);
  });
  root.addEventListener('pointerout', (e) => {
    const surface = find(e);
    if (surface && !surface.contains(e.relatedTarget)) ['--px', '--py'].forEach((p) => surface.style.removeProperty(p));
  });
}
