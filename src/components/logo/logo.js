// <chint-logo> · Figma: logo (836:217). Ver README.md.
// Los SVG son los assets exportados de Figma, sin editar: cada variante usa el suyo con su ancho y alto propios.
import { ChintElement } from '../../base/chint-element.js';
import css from './logo.css?inline';
import svgLg from './logo-lg.svg?raw';
import svgMd from './logo-md.svg?raw';
import svgLgOnDark from './logo-lg-on-dark.svg?raw';
import svgMdOnDark from './logo-md-on-dark.svg?raw';

const SVG = {
  'lg default': svgLg,
  'md default': svgMd,
  'lg on-dark': svgLgOnDark,
  'md on-dark': svgMdOnDark,
};

export class ChintLogo extends ChintElement {
  static styles = css;
  static observedAttributes = ['size', 'tone'];

  render() {
    this._logo = document.createElement('span');
    this._logo.className = 'logo';
    this._logo.setAttribute('part', 'logo');
    this._logo.setAttribute('role', 'img');
    this._logo.setAttribute('aria-label', 'CHINT');
    this.shadowRoot.append(this._logo);
  }

  update() {
    const key = `${this.enumAttr('size', ['lg', 'md'], 'lg')} ${this.enumAttr('tone', ['default', 'on-dark'], 'default')}`;
    if (this._key === key) return;
    this._key = key;
    this._logo.innerHTML = SVG[key];
    this._logo.firstElementChild?.setAttribute('aria-hidden', 'true');
  }
}

ChintLogo.define('chint-logo');
