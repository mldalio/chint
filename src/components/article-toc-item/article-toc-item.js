// <chint-article-toc-item> · Figma: article/toc-item (1246:3663). Ver README.md.
// Ítem del índice «En este artículo»: indicador y etiqueta, link a la sección (href="#…"). State=Active marca la
// sección visible (scroll spy, lo maneja <chint-article-page>) y lleva aria-current="location".
import { ChintElement } from '../../base/chint-element.js';
import css from './article-toc-item.css?inline';

export class ChintArticleTocItem extends ChintElement {
  static styles = css;
  static observedAttributes = ['href', 'active'];

  render() {
    this._link = document.createElement('a');
    this._link.className = 'item role-body-sm';
    this._link.setAttribute('part', 'item');
    const bar = document.createElement('span');
    bar.className = 'indicator';
    const label = document.createElement('span');
    label.className = 'label';
    label.append(document.createElement('slot'));
    this._link.append(bar, label);
    this.shadowRoot.append(this._link);
  }

  update() {
    const href = this.getAttribute('href');
    if (href) this._link.setAttribute('href', href);
    else this._link.removeAttribute('href');
    const active = this.hasAttribute('active');
    if (active) this._link.setAttribute('aria-current', 'location');
    else this._link.removeAttribute('aria-current');
    this._link.classList.toggle('role-body-sm-strong', active);
    this._link.classList.toggle('role-body-sm', !active);
  }
}

ChintArticleTocItem.define('chint-article-toc-item');
