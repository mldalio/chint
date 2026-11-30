// <chint-control-radio> · Figma: control/radio (1174:3365). Ver README.md.
// Grupo: los radios con el mismo name (en el mismo formulario y documento) se excluyen entre sí.
// Teclado como el radio nativo: Tab entra al grupo por el marcado; las flechas mueven y marcan.
import { ChintFormControl } from '../../base/form-control.js';
import css from './control-radio.css?inline';

export class ChintControlRadio extends ChintFormControl {
  static role = 'radio';
  static styles = css;

  render() {
    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.setAttribute('part', 'dot');
    this.shadowRoot.append(dot);
  }

  /** Radios del mismo grupo (mismo name y formulario, mismo documento o Shadow DOM). */
  group() {
    if (!this.name) return [this];
    return [...this.getRootNode().querySelectorAll('chint-control-radio')].filter((r) => r.name === this.name && r.form === this.form);
  }

  activate() {
    if (this.checked) return;
    this.checked = true;
    this.emitChange();
  }

  syncState() {
    const group = this.group();
    if (this.checked) for (const r of group) if (r !== this && r.checked) r.checked = false;
    for (const r of group) r.updateTabIndex?.();
  }

  updateTabIndex() {
    if (this.disabled) { this.removeAttribute('tabindex'); return; }
    const enabled = this.group().filter((r) => !r.disabled);
    const tabbable = enabled.find((r) => r.checked) ?? enabled[0];
    this.setAttribute('tabindex', tabbable === this ? '0' : '-1');
  }

  onKeydown(e) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const enabled = this.group().filter((r) => !r.disabled);
    const next = enabled[(enabled.indexOf(this) + step + enabled.length) % enabled.length];
    next.focus();
    next.activate();
  }
}

ChintControlRadio.define('chint-control-radio');
