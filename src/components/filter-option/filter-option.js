// <chint-filter-option> · Figma: filter/option (1174:3436). Ver README.md.
// Fila de opción de un filtro. El host es el control de formulario (ChintFormControl):
// Control=Checkbox → rol checkbox (selección múltiple); Radio y None → rol radio (selección única
// dentro del grupo con el mismo name). El checkbox o radio que se ve es <chint-control-*> inerte:
// solo dibuja; el foco, el teclado y el valor son de la fila.
// Control=None o Radio con href: la fila es un link de navegación (columna de subfamilias de 04 Productos; detalle
// de Familia y Subfamilia en filter/drawer, con el radio como decoración). Sin rol radio ni valor; selected = página actual.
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
  static observedAttributes = ['selected', 'disabled', 'name', 'value', 'control', 'show-count', 'show-icon', 'icon', 'href'];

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
    // Cantidad role/body-sm (14), con la etiqueta en role/body (16) desde 2026-12-18.
    this._count.className = 'count role-body-sm';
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
    // href: Control=None o Radio (el radio se dibuja como decoración; p. ej. Familia y Subfamilia en el detalle
    // de filter/drawer, donde elegir lleva a ese nivel).
    const href = control !== 'checkbox' ? this.getAttribute('href') : null;
    this.passive = Boolean(href);
    this.internals.role = href ? null : this.single ? 'radio' : 'checkbox';
    this._syncLink(href);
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

    // Etiqueta role/body (16; antes role/body-sm, 2026-12-18: con Futura el 14 quedaba chico). Selected: strong (None
    // en Figma; Checkbox y Radio desde 2026-12-18, como None).
    this._label.className = `label ${this.checked ? 'role-body-strong' : 'role-body'}`;
    const hasCount = this._count.firstChild.assignedNodes({ flatten: true }).some((n) => n.textContent.trim());
    this._count.hidden = !(this.hasAttribute('show-count') && hasCount);

    super.update(name);
    if (href) {
      // Link: sin estado de control ni valor de formulario.
      this.internals.ariaChecked = null;
      this.internals.setFormValue(null);
    }
  }

  /** Con href, la fila va dentro de un <a> (selected = aria-current="page"); sin href, vuelve a ser la fila sola. */
  _syncLink(href) {
    const row = this.shadowRoot.querySelector('.row');
    if (href) {
      if (!this._link) {
        this._link = document.createElement('a');
        this._link.className = 'link';
        this._link.setAttribute('part', 'link');
      }
      if (row.parentNode !== this._link) { this._link.append(row); this.shadowRoot.append(this._link); }
      // Deshabilitada: sin href, para que no navegue ni sea enfocable (SD-27, como action-element).
      if (this.disabled) this._link.removeAttribute('href');
      else this._link.href = href;
      if (this.checked) this._link.setAttribute('aria-current', 'page');
      else this._link.removeAttribute('aria-current');
      if (this.disabled) this._link.setAttribute('aria-disabled', 'true');
      else this._link.removeAttribute('aria-disabled');
    } else if (this._link && row.parentNode === this._link) {
      this.shadowRoot.append(row);
      this._link.remove();
    }
  }

  syncState() {
    if (!this.single || this.passive) return;
    const group = this.group();
    if (this.checked) for (const o of group) if (o !== this && o.checked) o.checked = false;
    for (const o of group) o.updateTabIndex();
  }

  updateTabIndex() {
    if (this.disabled || this.passive) { this.removeAttribute('tabindex'); return; }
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
