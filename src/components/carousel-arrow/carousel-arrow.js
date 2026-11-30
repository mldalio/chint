// <chint-carousel-arrow> · Figma: carousel/arrow (761:170). Ver README.md.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import { actionElement, syncActionAttributes, actionAttributes } from '../../base/action-element.js';
import css from './carousel-arrow.css?inline';

// aria-label por defecto: los textos de la descripción del componente en Figma.
const DIRECTIONS = { previous: { icon: 'arrow-left', label: 'Anterior' }, next: { icon: 'arrow-right', label: 'Siguiente' } };

export class ChintCarouselArrow extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['direction', ...actionAttributes];

  render() {
    this._icon = document.createElement('span');
    this._icon.className = 'icon-wrap';
  }

  update() {
    const dir = DIRECTIONS[this.enumAttr('direction', Object.keys(DIRECTIONS), 'previous')];
    const el = (this._el = actionElement(this, this._el, [this._icon]));
    syncActionAttributes(this, el);
    if (!this.getAttribute('aria-label')) el.setAttribute('aria-label', dir.label);
    if (this._icon.dataset.name !== dir.icon) {
      const svg = icon(dir.icon);
      svg.setAttribute('class', 'icon icon-md');
      this._icon.replaceChildren(svg);
      this._icon.dataset.name = dir.icon;
    }
  }
}

ChintCarouselArrow.define('chint-carousel-arrow');
