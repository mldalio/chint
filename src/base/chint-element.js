// Clase base de todos los componentes <chint-*>.
// - Abre el Shadow DOM y adopta: la hoja base (fuente en :host), los estilos role/* y la hoja del componente.
// - Las variables --chint-* llegan desde :root (dist/chint.css) por herencia: no se repiten acá.
import rolesCss from '../styles/roles.css?inline';
import './input-modality.js';

const sheet = (css) => {
  const s = new CSSStyleSheet();
  s.replaceSync(css);
  return s;
};

const baseSheet = sheet(`
:host {
  font-family: var(--chint-font-family-sans);
  color: var(--chint-color-text-primary);
  /* Sin -webkit-font-smoothing: antialiased (2026-12-18): en macOS afinaba Futura BT Book hasta parecer Light.
     El texto usa el suavizado por defecto del sistema, como el sitio global de CHINT. */
}
:host([hidden]) { display: none !important; }
`);
const rolesSheet = sheet(rolesCss);
const componentSheets = new WeakMap();

export class ChintElement extends HTMLElement {
  /** CSS del componente (string). Cada subclase lo define. */
  static styles = '';

  constructor() {
    super();
    const ctor = this.constructor;
    if (!componentSheets.has(ctor)) componentSheets.set(ctor, sheet(ctor.styles));
    // slotAssignment 'manual': el componente reparte sus hijos en slots propios (slot.assign), p. ej. un <li> por link.
    this.attachShadow({ mode: 'open', delegatesFocus: ctor.delegatesFocus ?? false, slotAssignment: ctor.slotAssignment ?? 'named' });
    this.shadowRoot.adoptedStyleSheets = [baseSheet, rolesSheet, componentSheets.get(ctor)];
  }

  connectedCallback() {
    if (!this._rendered) {
      this.render();
      this._rendered = true;
    }
    this.update?.();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (this._rendered && oldValue !== newValue) this.update?.(name);
  }

  /** Arma el DOM interno una sola vez. */
  render() {}

  /** Valor de un atributo con lista cerrada de valores (props de variante de Figma), en minúsculas. */
  enumAttr(name, list, fallback) {
    const v = (this.getAttribute(name) || '').toLowerCase();
    return list.includes(v) ? v : fallback;
  }

  /** Registra el elemento si todavía no existe (permite cargar el script dos veces sin error). */
  static define(tag) {
    if (!customElements.get(tag)) customElements.define(tag, this);
  }
}
