// Base de los controles de selección única con State=Selected de Figma (variant/option, variant/table-row).
// El host es el radio: form-associated, rol radio, aria-checked. Se escribe selected (como en Figma);
// en JS también responde a .checked. Grupo: los del mismo elemento, name y formulario se excluyen entre sí.
// Teclado como el radio nativo: Tab entra por el elegido; las flechas mueven y eligen.
import { ChintFormControl } from './form-control.js';

export class ChintRadioControl extends ChintFormControl {
  static role = 'radio';
  static observedAttributes = ['selected', 'disabled', 'name', 'value'];

  get checked() { return this.hasAttribute('selected'); }
  set checked(v) { this.toggleAttribute('selected', Boolean(v)); }
  get selected() { return this.checked; }
  set selected(v) { this.checked = v; }

  /** Participa del grupo (las subclases pueden excluir, por ejemplo, una fila de títulos). */
  get isRadio() { return true; }

  group() {
    if (!this.name) return [this];
    return [...this.getRootNode().querySelectorAll(this.localName)].filter((o) => o.isRadio && o.name === this.name && o.form === this.form);
  }

  activate() {
    if (this.checked) return;
    this.checked = true;
    this.emitChange();
  }

  syncState() {
    const group = this.group();
    if (this.checked) for (const o of group) if (o !== this && o.checked) o.checked = false;
    for (const o of group) o.updateTabIndex();
  }

  updateTabIndex() {
    if (this.disabled || !this.isRadio) { this.removeAttribute('tabindex'); return; }
    const enabled = this.group().filter((o) => !o.disabled);
    const tabbable = enabled.find((o) => o.checked) ?? enabled[0];
    this.setAttribute('tabindex', tabbable === this ? '0' : '-1');
  }

  onKeydown(e) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step || !this.isRadio) return;
    e.preventDefault();
    const enabled = this.group().filter((o) => !o.disabled);
    const next = enabled[(enabled.indexOf(this) + step + enabled.length) % enabled.length];
    next.focus();
    next.activate();
  }
}
