// Ayudas para escribir stories. No entran a dist/: solo las usa Storybook.

/** Atributos HTML desde un objeto: true → atributo de presencia; false, '' o undefined → se omite. */
export const attrs = (obj) =>
  Object.entries(obj)
    .filter(([, v]) => v !== false && v !== undefined && v !== '' && v !== null)
    .map(([k, v]) => (v === true ? k : `${k}="${String(v).replace(/"/g, '&quot;')}"`))
    .join(' ');

/** Grilla con una columna de rótulos para comparar variantes. cells: [[rótulo, html], …]. cellHeight reserva alto para menús abiertos, que flotan. */
export const grid = (cells, { min = 180, gap = 24, cellHeight = 0 } = {}) => `
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(${min}px,max-content));gap:${gap}px;align-items:start">
    ${cells.map(([label, html]) => `
      <div style="display:grid;gap:8px;justify-items:start;align-content:start;min-height:${cellHeight}px">
        <span style="font:12px/16px 'Futura BT',sans-serif;color:#5a5a5a">${label}</span>${html}
      </div>`).join('')}
  </div>`;

/** Contenedor de ancho fijo con borde punteado: simula el ancho de una columna, no el de la pantalla. */
export const box = (width, html) =>
  `<div style="width:${width}px;max-width:100%;outline:1px dashed #b4b4b4;outline-offset:4px;margin:8px 0 20px">${html}</div>`;

/** Fondo oscuro de marca (color/bg/inverse) para componentes con tone="on-dark". */
export const onDark = (html) =>
  `<div style="background:var(--chint-color-bg-inverse);padding:24px;border-radius:12px">${html}</div>`;

// --- Teclado con Shadow DOM ---
// userEvent.tab() no atraviesa el Shadow DOM (no ve el <button> interno), así que en las stories de interacción
// se enfoca el elemento interno a mano y las teclas se mandan a quien tiene el foco real.
// El orden real de Tab se verifica a mano con el teclado (ver docs/storybook.md).

/** Elemento con el foco real, entrando en cada shadowRoot. */
export const deepActive = (root = document) => {
  let el = root.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return el;
};

/** Manda el foco al primer elemento enfocable dentro del Shadow DOM de un componente.
 *  Los controles form-associated (filter/option, variant/option, variant/table-row) son enfocables en el host
 *  (tabindex propio) y dibujan su control interno inerte: a esos se les da el foco a ellos mismos. */
export const focusInside = (host) => {
  const target = host.hasAttribute('tabindex') ? host : host.shadowRoot.querySelector('button, a[href], [tabindex]');
  target.focus();
  return target;
};

/** Pulsa una tecla (key de KeyboardEvent: 'Enter', 'ArrowDown', 'Escape', ' ') en el elemento enfocado. */
export const press = (key) => {
  const target = deepActive() ?? document.body;
  const init = { key, bubbles: true, composed: true, cancelable: true };
  target.dispatchEvent(new KeyboardEvent('keydown', init));
  target.dispatchEvent(new KeyboardEvent('keyup', init));
};
