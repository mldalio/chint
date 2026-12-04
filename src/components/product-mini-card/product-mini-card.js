// <chint-product-mini-card> · Figma: product/mini-card (1246:3645). Ver README.md.
// Producto relacionado compacto para sidebars: foto, nombre y link a la ficha. Toda la card es un <a> (href).
// Sin foto, el recuadro queda vacío sobre color/bg/subtle.
import { ChintElement } from '../../base/chint-element.js';
import css from './product-mini-card.css?inline';

const slot = (name) => {
  const s = document.createElement('slot');
  if (name) s.name = name;
  return s;
};
const el = (tag, cls, ...children) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  n.append(...children);
  return n;
};

export class ChintProductMiniCard extends ChintElement {
  static styles = css;
  static observedAttributes = ['href', 'target'];

  render() {
    this._link = el('a', 'card', el('span', 'image', slot('image')),
      el('span', 'texts', el('span', 'name role-body-sm-strong', slot()), el('span', 'link role-label-lg', slot('link'))));
    this._link.setAttribute('part', 'card');
    this.shadowRoot.append(this._link);
  }

  update() {
    for (const a of ['href', 'target']) {
      const v = this.getAttribute(a);
      if (v) this._link.setAttribute(a, v);
      else this._link.removeAttribute(a);
    }
    if (this.getAttribute('target') === '_blank') this._link.rel = 'noopener';
  }
}

ChintProductMiniCard.define('chint-product-mini-card');
