// <chint-variant-selector> · Figma: variant/selector (1192:3409). Ver README.md.
// Atributo de variante en la ficha: «Atributo: Valor» y el slot "control" con <chint-variant-option>
// (hasta 6 opciones cortas) o un <chint-field-dropdown> sin etiqueta (más de 6 o etiquetas largas).
// El valor que se muestra es el de la opción elegida; si no hay control (Show control apagado),
// es el slot "value". Hint: explica por qué una opción no está disponible.
import { ChintElement } from '../../base/chint-element.js';
import '../variant-option/variant-option.js';
import '../field-dropdown/field-dropdown.js';
import css from './variant-selector.css?inline';

export class ChintVariantSelector extends ChintElement {
  static styles = css;
  static observedAttributes = ['show-value', 'show-control', 'show-hint'];

  constructor() {
    super();
    this.addEventListener('change', () => this.update());
  }

  render() {
    const header = document.createElement('div');
    header.className = 'header';
    header.setAttribute('part', 'header');
    const attr = document.createElement('span');
    attr.className = 'attribute role-body';
    const attrSlot = (this._attrSlot = document.createElement('slot'));
    attrSlot.name = 'attribute';
    attr.append(attrSlot);
    const value = (this._value = document.createElement('span'));
    value.className = 'value role-body-strong';
    const valueSlot = (this._valueSlot = document.createElement('slot'));
    valueSlot.name = 'value';
    this._auto = document.createElement('span');
    value.append(valueSlot, this._auto);
    header.append(attr, value);

    const control = (this._control = document.createElement('div'));
    control.className = 'control';
    control.setAttribute('part', 'control');
    const controlSlot = (this._controlSlot = document.createElement('slot'));
    controlSlot.name = 'control';
    control.append(controlSlot);

    const hint = (this._hint = document.createElement('p'));
    hint.className = 'hint role-label';
    const hintSlot = document.createElement('slot');
    hintSlot.name = 'hint';
    hint.append(hintSlot);

    this.shadowRoot.append(header, control, hint);
    for (const s of [attrSlot, valueSlot, controlSlot]) s.addEventListener('slotchange', () => this.update());
  }

  get controls() { return this._controlSlot?.assignedElements({ flatten: true }) ?? []; }

  /** Texto del valor elegido en el control (opciones o desplegable), o null si no hay control. */
  get chosenLabel() {
    const els = this.controls;
    const opts = els.filter((el) => el.localName === 'chint-variant-option');
    if (opts.length) return opts.find((o) => o.selected)?.label ?? '';
    const field = els.find((el) => el.localName === 'chint-field-dropdown');
    if (field) return field.selectedOption?.label ?? '';
    return null;
  }

  update() {
    const showControl = this.hasAttribute('show-control');
    this._control.hidden = !showControl;
    this._hint.hidden = !this.hasAttribute('show-hint');
    this._value.hidden = !this.hasAttribute('show-value');

    // Valor: el de la opción elegida; sin control, el slot "value".
    const chosen = showControl ? this.chosenLabel : null;
    this._auto.textContent = chosen ?? '';
    this._valueSlot.hidden = chosen !== null;

    // Nombre del grupo: el atributo sin los dos puntos finales.
    const name = this._attrSlot.assignedNodes({ flatten: true }).map((n) => n.textContent).join('').trim().replace(/:$/, '');
    const els = this.controls;
    const options = els.some((el) => el.localName === 'chint-variant-option');
    if (options) {
      this._control.setAttribute('role', 'radiogroup');
      if (name) this._control.setAttribute('aria-label', name);
    } else {
      this._control.removeAttribute('role');
      this._control.removeAttribute('aria-label');
    }
    // field/dropdown va sin etiqueta propia: toma el atributo como nombre accesible.
    for (const field of els.filter((el) => el.localName === 'chint-field-dropdown')) field.fallbackLabel = name;
  }
}

ChintVariantSelector.define('chint-variant-selector');
