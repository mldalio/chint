// Elemento interno de los componentes que ejecutan una acción o navegan (button, button/icon).
// Con href en el host es un <a>; sin href, un <button type="button">. Pasa disabled, target y aria-label
// del host al elemento interno.
import { safeUrl } from './safe-url.js';

/**
 * Devuelve el elemento interno correcto para el host, creándolo (o reemplazándolo) si hace falta.
 * @param {HTMLElement} host
 * @param {HTMLElement|undefined} current elemento actual
 * @param {Node[]} children contenido a mover al elemento nuevo
 */
export function actionElement(host, current, children) {
  const tag = host.hasAttribute('href') ? 'a' : 'button';
  if (current?.localName === tag) return current;
  current?.remove();
  const el = document.createElement(tag);
  el.className = 'button';
  el.setAttribute('part', 'button');
  el.append(...children);
  host.shadowRoot.append(el);
  return el;
}

/** Copia href, target, disabled, aria-label y aria-expanded del host al elemento interno. */
export function syncActionAttributes(host, el) {
  const disabled = host.hasAttribute('disabled');
  if (el.localName === 'button') {
    el.type = 'button';
    el.disabled = disabled;
  } else {
    // Un link deshabilitado no navega: sin href y con aria-disabled.
    const href = safeUrl(host.getAttribute('href'));
    if (disabled || href === null) el.removeAttribute('href');
    else el.setAttribute('href', href);
    if (disabled) el.setAttribute('aria-disabled', 'true');
    else el.removeAttribute('aria-disabled');
    const target = host.getAttribute('target');
    if (target && !disabled) el.setAttribute('target', target);
    else el.removeAttribute('target');
    if (target === '_blank') el.setAttribute('rel', 'noopener');
    else el.removeAttribute('rel');
  }
  // aria-expanded: se copia si el host lo trae y se quita si el host lo pierde, para no anunciar un estado viejo
  // (SD-18). button/icon lo vuelve a armar después por su cuenta con `open`.
  const expanded = host.getAttribute('aria-expanded');
  if (expanded !== null) el.setAttribute('aria-expanded', expanded);
  else el.removeAttribute('aria-expanded');
  const label = host.getAttribute('aria-label');
  if (label) el.setAttribute('aria-label', label);
  else el.removeAttribute('aria-label');
}

export const actionAttributes = ['href', 'target', 'disabled', 'aria-label', 'aria-expanded'];
