// <chint-search> · Figma: search (904:26954). Ver README.md.
// Enlace al pie de las sugerencias: «Ver todos los resultados para “…”» con flecha. Lleva a la página de
// resultados con el término buscado. El texto llega como contenido (Label). State Hover = :hover.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './search.css?inline';

export class ChintSearch extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['href'];

  render() {
    const a = (this._el = document.createElement('a'));
    a.className = 'link';
    a.setAttribute('part', 'link');
    const label = document.createElement('span');
    label.className = 'label role-body-strong';
    label.append(document.createElement('slot'));
    const arrow = icon('arrow-right');
    arrow.setAttribute('class', 'icon icon-sm');
    a.append(label, arrow);
    this.shadowRoot.append(a);
  }

  update() {
    const href = this.getAttribute('href');
    if (href) this._el.setAttribute('href', href);
    else this._el.removeAttribute('href');
  }
}

ChintSearch.define('chint-search');
