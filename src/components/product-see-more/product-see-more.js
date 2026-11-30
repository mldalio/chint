// <chint-product-see-more> · Figma: product/see-more (761:173). Ver README.md.
// Pie de un grupo de productos para expandir la lista completa: <button aria-expanded> (lo pide la
// descripción). El texto («Ver las 6 bobinas ↓») llega por slot: lo arma la página con el total del grupo.
// Solo se muestra si el grupo tiene más de 3 productos (decide la página o product/related-group).
// Atributo open → aria-expanded. Al hacer clic alterna open y emite toggle (detail.open), como <details>.
import { ChintElement } from '../../base/chint-element.js';
import css from './product-see-more.css?inline';

export class ChintProductSeeMore extends ChintElement {
  static styles = css;
  static delegatesFocus = true;
  static observedAttributes = ['open'];

  render() {
    const b = (this.trigger = document.createElement('button'));
    b.type = 'button';
    b.className = 'button';
    b.setAttribute('part', 'button');
    // El estilo de texto va en un span: all: unset del botón pisaría la clase role-*.
    const text = (this._closed = document.createElement('span'));
    text.className = 'role-body-strong';
    text.append(document.createElement('slot'));
    // Abierto: «Ver menos ↑» (descripción de Figma); se puede cambiar con slot="open-label".
    const less = (this._opened = document.createElement('span'));
    less.className = 'role-body-strong';
    const lessSlot = document.createElement('slot');
    lessSlot.name = 'open-label';
    lessSlot.textContent = 'Ver menos ↑';
    less.append(lessSlot);
    b.append(text, less);
    b.addEventListener('click', () => {
      this.open = !this.open;
      this.dispatchEvent(new CustomEvent('toggle', { bubbles: true, detail: { open: this.open } }));
    });
    this.shadowRoot.append(b);
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }

  update() {
    this.trigger.setAttribute('aria-expanded', String(this.open));
    this._closed.hidden = this.open;
    this._opened.hidden = !this.open;
  }
}

ChintProductSeeMore.define('chint-product-see-more');
