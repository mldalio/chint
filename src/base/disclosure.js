// Disclosure base: un disparador que abre y cierra un panel (filtros, acordeones, desplegables).
// - El disparador lleva aria-expanded y apunta al panel con ariaControlsElements (funciona dentro del
//   Shadow DOM, donde aria-controls con id no cruza).
// - El panel cerrado queda con hidden: fuera del árbol de accesibilidad y del orden de tabulación.
// - Sin animación: DESIGN.md §6 pide grid-template-rows 0fr → 1fr, pero no hay tokens de movimiento (TODO).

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
  return {
    set(open) {
      trigger.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
    },
  };
}
