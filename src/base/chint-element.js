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
  /* Sin -webkit-font-smoothing: antialiased (2026-12-18): en macOS afinaba el texto regular hasta parecer Light.
     El texto usa el suavizado por defecto del sistema, como el sitio global de CHINT. */
}
:host([hidden]) { display: none !important; }
/* Campos para escribir: 16 px como mínimo en Mobile (con menos, iOS hace zoom al tocarlos; 2026-12-30).
   type/body-xl vale 16 en 390. TODO (diseño): token propio para el texto de los campos. */
@media (max-width: 47.99em) {
  input, textarea { font-size: var(--chint-type-body-xl-size) !important; }
}
/* Toque sin la espera del doble toque para acercar (2026-12-30); el zoom con dos dedos sigue. */
a, button, input, textarea, [role="button"] { touch-action: manipulation; }
/* El navbar es fijo: al llevar el foco (o desplazar con scrollIntoView) a algo de un componente, el navegador deja ese
   alto libre arriba para que no quede tapado (WCAG 2.4.11, auditoría AP-05). */
:host, * { scroll-margin-block-start: calc(var(--chint-layout-navbar-height) + var(--chint-space-gap-md)); }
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
      this._upgradeProperties();
    }
    // Listeners globales (window, document, matchMedia): se agregan en cada conexión y se quitan juntos al desconectar.
    this._connection?.abort();
    this._connection = new AbortController();
    for (const [target, type, handler, options] of this._globalListeners ?? []) {
      target.addEventListener(type, handler, { ...options, signal: this._connection.signal });
    }
    this.update?.();
  }

  /** Las subclases que lo pisan llaman a super.disconnectedCallback() para soltar los listeners globales. */
  disconnectedCallback() {
    this._connection?.abort();
    this._connection = null;
  }

  /**
   * Listener sobre un objeto global (window, document, un MediaQueryList) que vive solo mientras el elemento está
   * en el DOM: se suelta al desconectar y vuelve al reconectar (auditoría SD-04). Se registra una vez, en render().
   */
  listenWhileConnected(target, type, handler, options = {}) {
    (this._globalListeners ??= []).push([target, type, handler, options]);
    if (this._connection) target.addEventListener(type, handler, { ...options, signal: this._connection.signal });
  }

  /**
   * Propiedades asignadas antes de que se definiera el elemento (un script que corre antes que el bundle): quedan
   * como propiedad propia y tapan el setter de la clase. Se borran y se vuelven a asignar por el setter (SD-02).
   */
  _upgradeProperties() {
    for (let proto = Object.getPrototypeOf(this); proto && proto !== ChintElement.prototype; proto = Object.getPrototypeOf(proto)) {
      for (const [name, desc] of Object.entries(Object.getOwnPropertyDescriptors(proto))) {
        if (!desc.set || !Object.hasOwn(this, name)) continue;
        const value = this[name];
        delete this[name];
        this[name] = value;
      }
    }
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
