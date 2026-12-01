// Base de los controles de formulario de una casilla (checkbox, radio).
// El host es el control: form-associated (envía su valor en un <form>, funciona con <label for> o
// envolviendo), con rol y estado ARIA por ElementInternals, foco con Tab y Espacio para marcar.
// Atributos: checked, disabled, name, value. Evento: change (el de los controles nativos), con bubbles.
import { ChintElement } from './chint-element.js';

export class ChintFormControl extends ChintElement {
  static formAssociated = true;
  static observedAttributes = ['checked', 'disabled', 'name', 'value'];
  /** Rol ARIA del control ('checkbox' o 'radio'). */
  static role = 'checkbox';

  constructor() {
    super();
    this.internals = this.attachInternals();
    this.internals.role = this.constructor.role;
    // passive: la fila funciona como link (filter/option None con href) y no como control.
    this.addEventListener('click', (e) => {
      if (this.disabled || this.passive) return;
      e.preventDefault();
      this.activate();
    });
    this.addEventListener('keydown', (e) => {
      if (this.passive) return;
      if (e.key === ' ' && !this.disabled) {
        e.preventDefault();
        this.activate();
      }
      this.onKeydown?.(e);
    });
  }

  get checked() { return this.hasAttribute('checked'); }
  set checked(v) { this.toggleAttribute('checked', Boolean(v)); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', Boolean(v)); }
  get value() { return this.getAttribute('value') ?? 'on'; }
  set value(v) { this.setAttribute('value', v); }
  get name() { return this.getAttribute('name') ?? ''; }
  get form() { return this.internals.form; }

  /** Qué pasa al hacer clic o presionar Espacio. Checkbox alterna; radio marca. */
  activate() {
    this.checked = !this.checked;
    this.emitChange();
  }

  emitChange() {
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  update() {
    const { checked, disabled } = this;
    this.internals.ariaChecked = String(checked);
    this.internals.ariaDisabled = String(disabled);
    // También en el host: algunas herramientas (axe) no leen ElementInternals y medirían el contraste
    // del texto deshabilitado, que WCAG exime.
    if (disabled) this.setAttribute('aria-disabled', 'true');
    else this.removeAttribute('aria-disabled');
    this.internals.setFormValue(checked ? this.value : null);
    this.updateTabIndex();
    this.syncState?.();
  }

  updateTabIndex() {
    if (this.disabled) this.removeAttribute('tabindex');
    else if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '0');
  }

  // Formularios: reset y disabled de un <fieldset>.
  formResetCallback() { this.checked = this._defaultChecked; }
  formDisabledCallback(disabled) { this.disabled = disabled; }

  connectedCallback() {
    this._defaultChecked ??= this.checked;
    super.connectedCallback();
  }
}
