// <chint-dropdown-menu> · Figma: dropdown/menu (1083:3366). Ver README.md.
// Lista de opciones de un desplegable (rol listbox, selección única). Slot "options" con
// <chint-dropdown-option>. Maneja el foco itinerante entre opciones y la elección:
// flechas, Inicio, Fin, letra inicial, Enter, Espacio y clic. Al elegir emite change (detail.option).
// Lo usa <chint-field-dropdown>, que lo abre debajo del control.
import { ChintElement } from '../../base/chint-element.js';
import '../dropdown-option/dropdown-option.js';
import { icon, iconStyles } from '../../base/icons.js';
import { filterOptions } from '../../base/option-search.js';
import css from './dropdown-menu.css?inline';

const OPTION = 'chint-dropdown-option';

export class ChintDropdownMenu extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['searchable', 'search-label', 'aria-label'];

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
    // searchable agrega un buscador arriba de la lista.
    const search = (this._search = document.createElement('label'));
    search.className = 'search';
    const glass = icon('search');
    glass.setAttribute('class', 'icon icon-sm');
    const input = (this._input = document.createElement('input'));
    input.type = 'search';
    input.className = 'role-body';
    search.append(glass, input);
    const none = (this._none = document.createElement('p'));
    none.className = 'none role-body';
    none.textContent = 'Sin resultados';
    none.hidden = true;
    input.addEventListener('input', (e) => { e.stopPropagation(); this.filter(input.value); });
    input.addEventListener('keydown', (e) => {
      const first = this.visibleOptions[0];
      if (!first || !['ArrowDown', 'Enter'].includes(e.key)) return;
      e.preventDefault();
      if (e.key === 'Enter') this.choose(first);
      else this.focusOption(first);
    });
    this.shadowRoot.append(search, options, none);
  }

  get visibleOptions() { return this.options.filter((o) => !o.hasAttribute('data-chint-search-hidden')); }

  filter(query) {
    filterOptions(this.options, query);
    // Al buscar, la opción «Todos» (value vacío) no es un resultado.
    for (const o of this.options) if (o.value === '' && query.trim()) o.toggleAttribute('data-chint-search-hidden', true);
    const visible = this.visibleOptions;
    this._none.hidden = visible.length > 0;
    this.setTabbable(visible.find((o) => o.selected) ?? visible[0]);
  }

  resetSearch() {
    if (!this._input?.value) return;
    this._input.value = '';
    this.filter('');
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
    // Con buscador y mouse, el cursor va al buscador; en táctil no, para no abrir el teclado encima de la lista.
    if (this.hasAttribute('searchable') && matchMedia('(pointer: fine)').matches) {
      this._input.focus({ preventScroll: true });
      this.selectedOption?.scrollIntoView({ block: 'nearest' });
      // Si la lista no entra debajo del control, la página se corre lo justo.
      this.scrollIntoView({ block: 'nearest' });
      return;
    }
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
    const opts = this.visibleOptions;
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
    const searchable = this.hasAttribute('searchable');
    const label = this.getAttribute('search-label') || 'Buscar';
    this._search.hidden = !searchable;
    this._input.placeholder = `${label}…`;
    this._input.setAttribute('aria-label', label);
    // Con buscador, la lista es el listbox (un input no puede ir dentro de un listbox).
    this.internals.role = searchable ? null : 'listbox';
    if (searchable) {
      this._list.setAttribute('role', 'listbox');
      this._list.setAttribute('aria-label', this.getAttribute('aria-label') || label);
    } else {
      this._list.removeAttribute('role');
      this._list.removeAttribute('aria-label');
    }
    const opts = this.options;
    if (!opts.some((o) => o.getAttribute('tabindex') === '0')) this.setTabbable(this.selectedOption ?? opts[0]);
  }
}

ChintDropdownMenu.define('chint-dropdown-menu');
