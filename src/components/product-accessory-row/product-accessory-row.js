// <chint-product-accessory-row> · sin set en Figma (decisión 2026-12-21). Ver README.md.
// Una variante de un accesorio dentro de product/accessory-block: código (slot "code"), descripción (contenido) y flecha.
// Toda la fila es un link a la ficha de ese SKU.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './product-accessory-row.css?inline';

export class ChintProductAccessoryRow extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['href', 'image'];

  render() {
    const link = (this._link = document.createElement('a'));
    link.className = 'link';
    const code = document.createElement('span');
    code.className = 'code role-label-lg-strong';
    const codeSlot = document.createElement('slot');
    codeSlot.name = 'code';
    code.append(codeSlot);
    const text = document.createElement('span');
    text.className = 'text role-body-sm';
    text.append(document.createElement('slot'));
    const arrow = icon('arrow-right');
    arrow.setAttribute('class', 'icon icon-md arrow');
    link.append(code, text, arrow);
    this.shadowRoot.append(link);
  }

  update() {
    const href = this.getAttribute('href');
    if (href) this._link.setAttribute('href', href);
    else this._link.removeAttribute('href');
  }
}

ChintProductAccessoryRow.define('chint-product-accessory-row');
