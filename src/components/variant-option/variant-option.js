// <chint-variant-option> · Figma: variant/option (1192:3404). Ver README.md.
// Opción de un atributo de variante en la ficha (selección única, rol radio). Va en el slot "control"
// de <chint-variant-selector>, con el mismo name en todas las opciones del atributo.
// State=Selected → selected; State=Unavailable → unavailable (visible y tachada, no se puede elegir).
// Hover es pseudoclase.
import { ChintRadioControl } from '../../base/radio-control.js';
import css from './variant-option.css?inline';

export class ChintVariantOption extends ChintRadioControl {
  static styles = css;
  static observedAttributes = [...ChintRadioControl.observedAttributes, 'unavailable'];

  render() {
    const label = (this._label = document.createElement('span'));
    label.append(document.createElement('slot'));
    // El tachado no se lee: los lectores de pantalla reciben «No disponible» (texto de dropdown/option).
    const sr = (this._sr = document.createElement('span'));
    sr.className = 'visually-hidden';
    sr.textContent = ', No disponible';
    // Borde punteado de Unavailable: un <rect> SVG para espaciar los guiones con tokens (ver el CSS).
    const ns = 'http://www.w3.org/2000/svg';
    const frame = document.createElementNS(ns, 'svg');
    frame.setAttribute('class', 'frame');
    frame.setAttribute('aria-hidden', 'true');
    frame.append(document.createElementNS(ns, 'rect'));
    this.shadowRoot.append(label, sr, frame);
  }

  get unavailable() { return this.hasAttribute('unavailable'); }
  // Tachada: mismo trato que disabled (no clic, no Espacio, fuera de las flechas). El atributo sigue siendo unavailable.
  get disabled() { return super.disabled || this.unavailable; }
  set disabled(v) { super.disabled = v; }
  /** Texto de la opción. */
  get label() { return this.textContent.trim(); }

  update(name) {
    this._label.className = `label ${this.selected ? 'role-body-strong' : 'role-body'}`;
    this._sr.hidden = !this.unavailable;
    super.update(name);
  }
}

ChintVariantOption.define('chint-variant-option');
