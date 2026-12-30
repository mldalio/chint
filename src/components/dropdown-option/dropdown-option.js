// <chint-dropdown-option> · Figma: dropdown/option (1083:3365). Ver README.md.
// Opción de un desplegable. El host tiene rol option (ElementInternals) y recibe el foco cuando el menú
// está abierto (foco itinerante, lo maneja <chint-dropdown-menu>). La opción solo dibuja su estado:
// elegirla, moverse con flechas y cerrar el menú es tarea del menú y del campo.
// State de Figma → atributos: Selected → selected, Disabled → disabled, Unavailable → unavailable.
// Hover, Pressed y Focus son pseudoclases.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './dropdown-option.css?inline';

export class ChintDropdownOption extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['selected', 'disabled', 'unavailable', 'show-meta', 'hide-check'];

  constructor() {
    super();
    this.internals = this.attachInternals();
    this.internals.role = 'option';
  }

  render() {
    const label = (this._label = document.createElement('span'));
    label.append(document.createElement('slot'));

    // Texto «No disponible» de Figma (capa Meta): se puede reemplazar con slot="meta".
    const meta = (this._meta = document.createElement('span'));
    meta.className = 'meta role-label';
    const metaSlot = document.createElement('slot');
    metaSlot.name = 'meta';
    metaSlot.textContent = 'No disponible';
    meta.append(metaSlot);

    const check = (this._check = icon('check'));
    check.setAttribute('class', 'icon icon-md check');
    this.shadowRoot.append(label, meta, check);
  }

  get selected() { return this.hasAttribute('selected'); }
  set selected(v) { this.toggleAttribute('selected', Boolean(v)); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', Boolean(v)); }
  get unavailable() { return this.hasAttribute('unavailable'); }
  /** Se puede elegir: ni Disabled ni Unavailable. */
  get selectable() { return !this.disabled && !this.unavailable; }
  get value() { return this.getAttribute('value') ?? this.label; }
  set value(v) { this.setAttribute('value', v); }
  /** Texto de la opción (sin el «No disponible»). */
  get label() {
    return [...this.childNodes].filter((n) => !(n.nodeType === 1 && n.slot)).map((n) => n.textContent).join('').trim();
  }

  update() {
    const { selected, selectable } = this;
    this._label.className = `label ${selected ? 'role-body-strong' : 'role-body'}`;
    this._meta.hidden = !this.unavailable && !this.hasAttribute('show-meta');
    this._check.style.display = selected && !this.hasAttribute('hide-check') ? '' : 'none';
    this.internals.ariaSelected = String(selected);
    this.internals.ariaDisabled = String(!selectable);
    // También en el host: axe no lee ElementInternals y mediría el contraste del texto deshabilitado.
    if (selectable) this.removeAttribute('aria-disabled');
    else this.setAttribute('aria-disabled', 'true');
    if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '-1');
  }
}

ChintDropdownOption.define('chint-dropdown-option');
