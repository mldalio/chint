// <chint-logo> · Figma: logo (836:217). Ver README.md.
// Los SVG son los assets exportados de Figma, sin editar: cada Size usa el suyo con su ancho y alto propios.
import { ChintElement } from '../../base/chint-element.js';
import css from './logo.css?inline';
import svgLg from './logo-lg.svg?raw';
import svgMd from './logo-md.svg?raw';

const SVG = { lg: svgLg, md: svgMd };

export class ChintLogo extends ChintElement {
  static styles = css;
  static observedAttributes = ['size'];

  render() {
    this._logo = document.createElement('span');
    this._logo.className = 'logo';
    this._logo.setAttribute('part', 'logo');
    this._logo.setAttribute('role', 'img');
    this._logo.setAttribute('aria-label', 'CHINT');
    this.shadowRoot.append(this._logo);
  }

  update() {
    const size = this.enumAttr('size', ['lg', 'md'], 'lg');
    if (this._size === size) return;
    this._size = size;
    this._logo.innerHTML = SVG[size];
    this._logo.firstElementChild?.setAttribute('aria-hidden', 'true');
  }
}

ChintLogo.define('chint-logo');
