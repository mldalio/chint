// <chint-field-dropdown> · Figma: field/dropdown (1154:3601). Ver README.md.
// Campo desplegable (select de un solo valor) con etiqueta. El control es un <button> con
// aria-haspopup="listbox" y aria-expanded; al abrirse muestra <chint-dropdown-menu> 8 px debajo, con el
// mismo ancho, y el foco pasa a la opción elegida. Es form-associated: envía el value de la opción elegida.
// State=Open de Figma → atributo open. Show Label → show-label; Label inside → label-inside.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../dropdown-menu/dropdown-menu.js';
import '../button-icon/button-icon.js';
import css from './field-dropdown.css?inline';

export class ChintFieldDropdown extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static formAssociated = true;
  static observedAttributes = ['open', 'show-label', 'label-inside', 'text-label', 'name', 'type', 'clearable', 'searchable', 'sheet'];

  constructor() {
    super();
    this.internals = this.attachInternals();
    this._onOutside = (e) => { if (!e.composedPath().includes(this)) this.open = false; };
  }

  render() {
    const label = (this._labelEl = document.createElement('span'));
    label.className = 'label role-body';
    label.setAttribute('part', 'label');
    const labelSlot = (this._labelSlot = document.createElement('slot'));
    labelSlot.name = 'label';
    labelSlot.addEventListener('slotchange', () => this.update());
    label.append(labelSlot);

    const control = (this._control = document.createElement('button'));
    control.type = 'button';
    control.className = 'control';
    control.setAttribute('part', 'control');
    control.setAttribute('aria-haspopup', 'listbox');
    const inline = (this._inline = document.createElement('span'));
    inline.className = 'inline-label role-body';
    inline.setAttribute('aria-hidden', 'true');
    inline.setAttribute('part', 'inline-label');
    const value = (this._valueEl = document.createElement('span'));
    value.className = 'value role-body';
    value.setAttribute('part', 'value');
    this._down = icon('chevron-down');
    this._up = icon('chevron-up');
    for (const i of [this._down, this._up]) i.setAttribute('class', 'icon icon-md chevron');
    control.append(inline, value, this._down, this._up);

    const menu = (this._menu = document.createElement('chint-dropdown-menu'));
    menu.className = 'menu';
    menu.setAttribute('part', 'menu');
    const optionsSlot = (this._optionsSlot = document.createElement('slot'));
    optionsSlot.name = 'options';
    optionsSlot.slot = 'options';
    optionsSlot.addEventListener('slotchange', () => this.update());
    menu.append(optionsSlot);
    control.ariaControlsElements = [menu];

    // type="chip", pastilla con × para quitar lo elegido.
    const clear = (this._clear = document.createElement('chint-button-icon'));
    clear.className = 'clear';
    clear.setAttribute('type', 'primary');
    clear.setAttribute('size', 'sm');
    clear.setAttribute('icon', 'x');
    clear.addEventListener('click', () => {
      this.open = false;
      this.value = '';
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    });

    // sheet: velo detrás de la lista cuando se abre desde abajo (Mobile y Tablet).
    const scrim = (this._scrim = document.createElement('div'));
    scrim.className = 'scrim';
    scrim.addEventListener('click', () => { this.open = false; });

    this.shadowRoot.append(label, control, clear, scrim, menu);

    control.addEventListener('click', () => {
      this.open = !this.open;
      if (this.open) this._menu.focusSelected();
    });
    control.addEventListener('keydown', (e) => {
      if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      this.open = true;
      this._menu.focusSelected();
    });
    menu.addEventListener('change', (e) => {
      e.stopPropagation();
      this.open = false;
      this._control.focus();
      this.update();
      if (e.detail.changed) {
        this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        this.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    menu.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      this.open = false;
      this._control.focus();
    });
    this.addEventListener('focusout', (e) => {
      const to = e.relatedTarget;
      if (to && (this.contains(to) || this.shadowRoot.contains(to))) return;
      this.open = false;
    });
  }

  /** Lleva el foco al control (el host no es enfocable): lo usa la ficha al cambiar de variante. */
  focus(options) { this._control?.focus(options); }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }
  get name() { return this.getAttribute('name') ?? ''; }
  get form() { return this.internals.form; }
  get options() { return this._menu?.options ?? []; }
  get selectedOption() { return this._menu?.selectedOption ?? null; }
  get value() { return this.selectedOption?.value ?? ''; }
  set value(v) {
    const opt = this.options.find((o) => o.value === String(v));
    if (!opt) return;
    for (const o of this.options) o.selected = o === opt;
    this.update();
  }

  /** Etiqueta: el slot "label" o, si no hay, la que pone el contenedor (variant/selector). */
  get labelText() {
    const slotted = this._labelSlot?.assignedNodes({ flatten: true }).map((n) => n.textContent).join('').trim();
    return slotted || this._fallbackLabel || '';
  }

  /** Nombre accesible cuando el campo va sin etiqueta propia (lo usa <chint-variant-selector>). */
  set fallbackLabel(v) {
    if (v === this._fallbackLabel) return;
    this._fallbackLabel = v;
    if (this._rendered) this.update();
  }

  update() {
    const open = this.open;
    const opts = this.options;
    // Como un <select>: si ninguna opción está elegida, vale la primera que se puede elegir.
    if (opts.length && !opts.some((o) => o.selected)) {
      const first = opts.find((o) => o.selectable);
      if (first) first.selected = true;
    }
    this._defaultValue ??= opts.length ? this.value : undefined;

    const label = this.labelText;
    const inside = this.hasAttribute('label-inside');
    this._labelEl.hidden = !this.hasAttribute('show-label');
    this._inline.hidden = !(inside && label);
    this._inline.textContent = label ? `${label}${this.hasAttribute('text-label') ? '' : ':'}` : '';
    this._valueEl.textContent = this.selectedOption?.label ?? '';
    // Chip: sin elegir muestra la etiqueta; elegido, el valor y la ×.
    const chip = this.getAttribute('type') === 'chip';
    const filled = chip && Boolean(opts.length && this.value);
    if (chip) {
      this._inline.hidden = filled;
      this._inline.textContent = label;
    }
    this._valueEl.hidden = chip && !filled;
    this._clear.hidden = !(filled || (this.hasAttribute('clearable') && Boolean(opts.length && this.value)));
    this._clear.setAttribute('aria-label', `Quitar ${label}`);
    this.toggleAttribute('data-filled', !this._clear.hidden);

    // Nombre accesible: la etiqueta (visible o no). El valor es el contenido del botón.
    if (label) { this._control.setAttribute('aria-label', `${label}: ${this._valueEl.textContent}`); this._menu.setAttribute('aria-label', label); }
    else { this._control.removeAttribute('aria-label'); this._menu.removeAttribute('aria-label'); }

    this._control.setAttribute('aria-expanded', String(open));
    this._menu.hidden = !open;
    this._scrim.hidden = !(open && this.hasAttribute('sheet'));
    this._menu.toggleAttribute('searchable', this.hasAttribute('searchable'));
    if (label) this._menu.setAttribute('search-label', `Buscar ${label.toLowerCase()}`);
    if (!open) this._menu.resetSearch?.();
    this._down.style.display = open ? 'none' : '';
    this._up.style.display = open ? '' : 'none';
    if (open) document.addEventListener('pointerdown', this._onOutside, true);
    else document.removeEventListener('pointerdown', this._onOutside, true);

    this.internals.setFormValue(opts.length ? this.value : null);
  }

  disconnectedCallback() { super.disconnectedCallback(); document.removeEventListener('pointerdown', this._onOutside, true); }

  // Formularios: reset vuelve a la opción elegida al cargar.
  formResetCallback() { if (this._defaultValue !== undefined) this.value = this._defaultValue; }
}

ChintFieldDropdown.define('chint-field-dropdown');
