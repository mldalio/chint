// <chint-variant-option> · Figma: variant/option (1192:3404). Ver README.md.
// Opción de un atributo de variante en la ficha (selección única, rol radio). Va en el slot "control"
// de <chint-variant-selector>, con el mismo name en todas las opciones del atributo.
// State=Selected → selected; State=Unavailable → unavailable (se puede elegir: la página cambia
// los otros atributos). Hover es pseudoclase.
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
    this.shadowRoot.append(label, sr);
  }

  get unavailable() { return this.hasAttribute('unavailable'); }
  /** Texto de la opción. */
  get label() { return this.textContent.trim(); }

  update(name) {
    this._label.className = `label ${this.selected ? 'role-body-strong' : 'role-body'}`;
    this._sr.hidden = !this.unavailable;
    super.update(name);
  }
}

ChintVariantOption.define('chint-variant-option');
