// Disclosure base: un disparador que abre y cierra un panel (filtros, acordeones, desplegables).
// - El disparador lleva aria-expanded y apunta al panel con ariaControlsElements (funciona dentro del
//   Shadow DOM, donde aria-controls con id no cruza).
// - El panel cerrado queda con hidden: fuera del árbol de accesibilidad y del orden de tabulación.
// - Al abrir (no al cargar ni al cerrar), el contenido entra con un fundido corto y baja space/gap/xs (WAAPI: solo
//   opacity y transform; el alto no se anima). Cerrar es instantáneo: la respuesta del sistema no hace esperar.
//   Con prefers-reduced-motion queda solo el fundido (audit 2026-12-23).
//   TODO (diseño): tokens de movimiento (DESIGN.md §6); la curva y la duración van escritas acá.

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/** Fundido de entrada del panel: 180 ms con ease-out fuerte. También para contenido que se agrega en el lugar
 * (las filas que suma «Ver los N…» de product/related-group). */
export function reveal(panel) {
  if (!panel.animate) return;
  for (const a of panel.getAnimations()) a.cancel();
  const shift = getComputedStyle(panel).getPropertyValue('--chint-space-gap-xs').trim();
  const frames = reduced.matches || !shift
    ? [{ opacity: 0 }, { opacity: 1 }]
    : [{ opacity: 0, transform: `translateY(calc(${shift} * -1))` }, { opacity: 1, transform: 'none' }];
  panel.animate(frames, { duration: 180, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
}

/**
 * Conecta un disparador con su panel.
 * @param {HTMLElement} trigger elemento que se activa (un <button> o un host con rol button)
 * @param {HTMLElement} panel contenido que se muestra u oculta
 * @param {(open: boolean) => void} onToggle se llama con el estado pedido al activar el disparador
 * @returns {{ set(open: boolean): void }} aplica un estado (sin llamar a onToggle)
 */
export function disclosure(trigger, panel, onToggle) {
  trigger.ariaControlsElements = [panel];
  trigger.addEventListener('click', () => onToggle(trigger.getAttribute('aria-expanded') !== 'true'));
  // El primer set() es el estado inicial: sin animación.
  let ready = false;
  return {
    set(open) {
      const opening = ready && open && panel.hidden;
      trigger.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      ready = true;
      if (opening) reveal(panel);
    },
  };
}
