// <chint-search-bar> · Figma: search/bar (812:3133). Ver README.md.
// Barra de búsqueda: <form role="search"> con un <input type="search" enterkeyhint="search">.
// State de Figma no es atributo: Empty/Filled salen del valor y Focus/Typing de :focus-within.
// Layout: horizontal (desktop) o compact (mobile). El botón de limpiar (button/icon Tertiary sm, ícono x)
// aparece cuando hay texto. Enter envía la búsqueda con el evento chint:search-submit.
// Pensada para el flujo de 03 Buscador y resultados (406:1261): las sugerencias en vivo (search/suggestion)
// escuchan `input` y las flechas ↑↓ que burbujean desde la barra.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../button-icon/button-icon.js';
import css from './search-bar.css?inline';

const LAYOUTS = ['horizontal', 'compact'];
// Textos de Figma: placeholder por defecto del set y «Buscar» (icon/search).
const T = { placeholder: 'Buscá por código, modelo o familia', label: 'Buscar', clear: 'Limpiar' };

export class ChintSearchBar extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['layout', 'size', 'fill', 'placeholder', 'value', 'name', 'aria-label', 'clear-label'];

  render() {
    const form = (this._form = document.createElement('form'));
    form.className = 'bar';
    form.setAttribute('role', 'search');
    form.setAttribute('part', 'bar');
    form.noValidate = true;

    const field = document.createElement('label');
    field.className = 'field';
    const searchIcon = icon('search');
    searchIcon.setAttribute('class', 'icon icon-md search-icon');

    const input = (this._input = document.createElement('input'));
    input.className = 'input';
    input.type = 'search';
    input.setAttribute('enterkeyhint', 'search');
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('autocapitalize', 'off');

    const clear = (this._clear = document.createElement('chint-button-icon'));
    clear.className = 'clear';
    clear.setAttribute('type', 'tertiary');
    clear.setAttribute('size', 'sm');
    clear.setAttribute('icon', 'x');
    clear.setAttribute('aria-label', this.getAttribute('clear-label') || T.clear);

    field.append(searchIcon, input);
    form.append(field, clear);
    this.shadowRoot.append(form);

    input.addEventListener('input', () => this._syncFilled());
    clear.addEventListener('click', () => {
      this.value = '';
      this._input.focus();
      // Avisa como si se hubiera borrado a mano (las sugerencias se vacían).
      this._input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = this._input.value.trim();
      if (!query) return;
      this.dispatchEvent(new CustomEvent('chint:search-submit', { bubbles: true, composed: true, cancelable: true, detail: { query } }));
    });
  }

  get value() { return this._input ? this._input.value : this.getAttribute('value') ?? ''; }
  set value(v) {
    if (!this._input) { this.setAttribute('value', v ?? ''); return; }
    this._input.value = v ?? '';
    this._syncFilled();
  }

  /** El <input> interno, para enlazarlo a un listado de sugerencias (aria-controls, aria-activedescendant). */
  get input() { return this._input; }

  update(name) {
    this._form.dataset.layout = this.enumAttr('layout', LAYOUTS, 'horizontal');
    // Size (Figma): md 64 (buscador principal) · sm 48 (dentro de results/toolbar).
    this._form.dataset.size = this.enumAttr('size', ['md', 'sm'], 'md');
    // fill: relleno gris también en md (barra secundaria de 64, p. ej. la columna del Blog). Size=sm ya lo lleva.
    this._form.toggleAttribute('data-fill', this.hasAttribute('fill'));
    this._input.placeholder = this.getAttribute('placeholder') ?? T.placeholder;
    this._input.setAttribute('aria-label', this.getAttribute('aria-label') || T.label);
    const n = this.getAttribute('name');
    if (n) this._input.name = n;
    else this._input.removeAttribute('name');
    this._clear.setAttribute('aria-label', this.getAttribute('clear-label') || T.clear);
    // El atributo value fija el valor inicial (o lo reemplaza si cambia desde afuera).
    if (name === undefined || name === 'value') {
      if (this.hasAttribute('value')) this._input.value = this.getAttribute('value');
    }
    this._syncFilled();
  }

  /** Filled / Typing: con texto se muestra el botón de limpiar y el texto pasa a la variante strong. */
  _syncFilled() {
    const filled = this._input.value.length > 0;
    this._form.toggleAttribute('data-filled', filled);
    this._clear.hidden = !filled;
  }
}

ChintSearchBar.define('chint-search-bar');
