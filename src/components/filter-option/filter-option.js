// <chint-filter-option> · Figma: filter/option (1174:3436). Ver README.md.
// Fila de opción de un filtro. El host es el control de formulario (ChintFormControl):
// Control=Checkbox → rol checkbox (selección múltiple); Radio y None → rol radio (selección única
// dentro del grupo con el mismo name). El checkbox o radio que se ve es <chint-control-*> inerte:
// solo dibuja; el foco, el teclado y el valor son de la fila.
import { ChintFormControl } from '../../base/form-control.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../control-checkbox/control-checkbox.js';
import '../control-radio/control-radio.js';
import css from './filter-option.css?inline';

const CONTROLS = ['checkbox', 'radio', 'none'];
const TAG = 'chint-filter-option';

export class ChintFilterOption extends ChintFormControl {
  static styles = `${iconStyles}\n${css}`;
  // State=Selected de Figma → atributo selected (en JS también .checked, como un control nativo).
  static observedAttributes = ['selected', 'disabled', 'name', 'value', 'control', 'show-count', 'show-icon', 'icon'];

  get checked() { return this.hasAttribute('selected'); }
  set checked(v) { this.toggleAttribute('selected', Boolean(v)); }
  get selected() { return this.checked; }
  set selected(v) { this.checked = v; }
  get control() { return this.enumAttr('control', CONTROLS, 'checkbox'); }
  get single() { return this.control !== 'checkbox'; }

  render() {
    const row = document.createElement('span');
    row.className = 'row';
    row.setAttribute('part', 'row');
    this._controlSlot = document.createElement('span');
    this._controlSlot.className = 'control';
    this._icon = document.createElement('span');
    this._icon.className = 'icon-wrap';
    this._label = document.createElement('span');
    this._label.append(document.createElement('slot'));
    this._count = document.createElement('span');
    this._count.className = 'count role-label';
    const countSlot = document.createElement('slot');
    countSlot.name = 'count';
    countSlot.addEventListener('slotchange', () => this.update());
    this._count.append(countSlot);
    row.append(this._controlSlot, this._icon, this._label, this._count);
    this.shadowRoot.append(row);
  }

  /** Opciones del mismo grupo de selección única (mismo name y formulario). */
  group() {
    if (!this.single || !this.name) return [this];
    return [...this.getRootNode().querySelectorAll(TAG)].filter((o) => o.single && o.name === this.name && o.form === this.form);
  }

  activate() {
    if (!this.single) { super.activate(); return; }
    if (this.checked) return;
    this.checked = true;
    this.emitChange();
  }

  update(name) {
    const control = this.control;
    this.internals.role = this.single ? 'radio' : 'checkbox';
    this.dataset.chintControl = control;

    // Control visible (inerte). Se rearma solo si cambia el tipo.
    const tag = control === 'none' ? null : `chint-control-${control}`;
    if ((this._visual?.localName ?? null) !== tag) {
      this._visual?.remove();
      this._visual = null;
      if (tag) {
        this._visual = document.createElement(tag);
        this._visual.inert = true;
        this._visual.setAttribute('aria-hidden', 'true');
        this._controlSlot.append(this._visual);
      }
    }
    this._controlSlot.hidden = !tag;
    this._visual?.toggleAttribute('checked', this.checked);
    this._visual?.toggleAttribute('disabled', this.disabled);

    // Ícono opcional (Show icon + Icon).
    const iconName = this.hasAttribute('show-icon') ? this.getAttribute('icon') : null;
    if (iconName !== this._iconName) {
      this._iconName = iconName;
      this._icon.replaceChildren();
      const svg = iconName ? icon(iconName) : null;
      if (svg) { svg.setAttribute('class', 'icon icon-md'); this._icon.append(svg); }
    }
    this._icon.hidden = !this._icon.firstChild;

    // None + Selected: la etiqueta pasa a strong (así está en Figma).
    this._label.className = `label ${control === 'none' && this.checked ? 'role-body-sm-strong' : 'role-body-sm'}`;
    const hasCount = this._count.firstChild.assignedNodes({ flatten: true }).some((n) => n.textContent.trim());
    this._count.hidden = !(this.hasAttribute('show-count') && hasCount);

    super.update(name);
  }

  syncState() {
    if (!this.single) return;
    const group = this.group();
    if (this.checked) for (const o of group) if (o !== this && o.checked) o.checked = false;
    for (const o of group) o.updateTabIndex();
  }

  updateTabIndex() {
    if (this.disabled) { this.removeAttribute('tabindex'); return; }
    if (!this.single) { this.setAttribute('tabindex', '0'); return; }
    const enabled = this.group().filter((o) => !o.disabled);
    const tabbable = enabled.find((o) => o.checked) ?? enabled[0];
    this.setAttribute('tabindex', tabbable === this ? '0' : '-1');
  }

  onKeydown(e) {
    if (!this.single) return;
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const enabled = this.group().filter((o) => !o.disabled);
    const next = enabled[(enabled.indexOf(this) + step + enabled.length) % enabled.length];
    next.focus();
    next.activate();
  }
}

ChintFilterOption.define(TAG);
