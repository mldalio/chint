// <chint-dropdown-menu> · Figma: dropdown/menu (1083:3366). Ver README.md.
// Lista de opciones de un desplegable (rol listbox, selección única). Slot "options" con
// <chint-dropdown-option>. Maneja el foco itinerante entre opciones y la elección:
// flechas, Inicio, Fin, letra inicial, Enter, Espacio y clic. Al elegir emite change (detail.option).
// Lo usa <chint-field-dropdown>, que lo abre debajo del control.
import { ChintElement } from '../../base/chint-element.js';
import '../dropdown-option/dropdown-option.js';
import css from './dropdown-menu.css?inline';

const OPTION = 'chint-dropdown-option';

export class ChintDropdownMenu extends ChintElement {
  static styles = css;

  constructor() {
    super();
    this.internals = this.attachInternals();
    this.internals.role = 'listbox';
    this.addEventListener('click', (e) => {
      const opt = this.optionFrom(e);
      if (opt) this.choose(opt);
    });
    this.addEventListener('keydown', (e) => this.onKeydown(e));
    this.addEventListener('focusin', (e) => {
      const opt = this.optionFrom(e);
      if (opt) this.setTabbable(opt);
    });
  }

  render() {
    const options = (this._list = document.createElement('div'));
    options.className = 'options';
    options.setAttribute('part', 'options');
    const slot = (this._slot = document.createElement('slot'));
    slot.name = 'options';
    slot.addEventListener('slotchange', () => this.update());
    options.append(slot);
    this.shadowRoot.append(options);
  }

  /** Opciones del slot (también si llegan reenviadas por otro slot). */
  get options() {
    return this._slot ? this._slot.assignedElements({ flatten: true }).filter((el) => el.localName === OPTION) : [];
  }

  get selectedOption() { return this.options.find((o) => o.selected) ?? null; }

  optionFrom(e) {
    return e.composedPath().find((el) => el.localName === OPTION && this.options.includes(el)) ?? null;
  }

  /** Marca una opción como elegida (única) y emite change. */
  choose(opt) {
    if (!opt.selectable) return;
    const changed = !opt.selected;
    for (const o of this.options) o.selected = o === opt;
    this.setTabbable(opt);
    this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { option: opt, changed } }));
  }

  /** Pone el foco en la opción elegida, o en la primera. */
  focusSelected() {
    const opt = this.selectedOption ?? this.options[0];
    if (opt) this.focusOption(opt);
  }

  focusOption(opt) {
    this.setTabbable(opt);
    opt.focus({ preventScroll: true });
    opt.scrollIntoView({ block: 'nearest' });
  }

  setTabbable(current) {
    for (const o of this.options) o.setAttribute('tabindex', o === current ? '0' : '-1');
  }

  onKeydown(e) {
    const opts = this.options;
    const current = this.optionFrom(e);
    if (!current || !opts.length) return;
    const i = opts.indexOf(current);
    let next = null;
    switch (e.key) {
      case 'ArrowDown': next = opts[Math.min(i + 1, opts.length - 1)]; break;
      case 'ArrowUp': next = opts[Math.max(i - 1, 0)]; break;
      case 'Home': next = opts[0]; break;
      case 'End': next = opts[opts.length - 1]; break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        this.choose(current);
        return;
      default:
        // Letra inicial: salta a la próxima opción que empieza con esa letra.
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const k = e.key.toLocaleLowerCase('es');
          const order = [...opts.slice(i + 1), ...opts.slice(0, i + 1)];
          next = order.find((o) => o.label.toLocaleLowerCase('es').startsWith(k)) ?? null;
        }
    }
    if (!next) return;
    e.preventDefault();
    this.focusOption(next);
  }

  update() {
    const opts = this.options;
    if (!opts.some((o) => o.getAttribute('tabindex') === '0')) this.setTabbable(this.selectedOption ?? opts[0]);
  }
}

ChintDropdownMenu.define('chint-dropdown-menu');
