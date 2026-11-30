// <chint-list-check-item> · Figma: list/check-item (761:177). Ver README.md.
// Ítem de lista con check verde. El ✓ es decorativo (aria-hidden). Va dentro de un <ul role="list">
// de la página: el host es el ítem (role listitem).
import { ChintElement } from '../../base/chint-element.js';
import css from './list-check-item.css?inline';

export class ChintListCheckItem extends ChintElement {
  static styles = css;

  constructor() {
    super();
    this.internals = this.attachInternals();
    this.internals.role = 'listitem';
  }

  connectedCallback() {
    // También como atributo: axe no lee ElementInternals.
    if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');
    super.connectedCallback();
  }

  render() {
    const check = document.createElement('span');
    check.className = 'check role-body';
    check.setAttribute('aria-hidden', 'true');
    check.textContent = '✓'; // Figma dibuja el ✓ como texto, no como ícono
    const text = document.createElement('span');
    text.className = 'text role-body';
    text.append(document.createElement('slot'));
    this.shadowRoot.append(check, text);
  }
}

ChintListCheckItem.define('chint-list-check-item');
