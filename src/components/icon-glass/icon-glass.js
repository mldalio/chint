// <chint-icon-glass> · EXPLORACIÓN Home futurista (sin nodo en Figma todavía).
// Ícono de vidrio: objeto translúcido azul con brillo, borde de luz y sombra (src/base/icons-glass.js).
// Props: icon (nombre), size (sm · md · lg). Decorativo: aria-hidden.
import { ChintElement } from '../../base/chint-element.js';
import { glassIcon } from '../../base/icons-glass.js';
import css from './icon-glass.css?inline';

export class ChintIconGlass extends ChintElement {
  static styles = css;
  static observedAttributes = ['icon'];
  update() {
    const svg = glassIcon(this.getAttribute('icon'));
    this.shadowRoot.replaceChildren(...(svg ? [svg] : []));
  }
}

ChintIconGlass.define('chint-icon-glass');
