// <chint-carousel-dot> · Figma: carousel/dot (1315:18480). Ver README.md.
// Punto de paginación de un carrusel: botón que lleva a una página. «active» marca la visible.
import { ChintElement } from '../../base/chint-element.js';
import css from './carousel-dot.css?inline';

export class ChintCarouselDot extends ChintElement {
  static styles = css;
  static delegatesFocus = true;
  static observedAttributes = ['active', 'aria-label'];

  render() {
    const b = (this._el = document.createElement('button'));
    b.type = 'button';
    b.className = 'dot';
    b.setAttribute('part', 'dot');
    this.shadowRoot.append(b);
  }

  update() {
    const b = this._el;
    if (this.hasAttribute('active')) b.setAttribute('aria-current', 'true');
    else b.removeAttribute('aria-current');
    const label = this.getAttribute('aria-label');
    if (label) b.setAttribute('aria-label', label);
    else {
      b.removeAttribute('aria-label');
      console.warn('[chint] <chint-carousel-dot> necesita aria-label (por ejemplo, el número de página)', this);
    }
  }
}

ChintCarouselDot.define('chint-carousel-dot');
