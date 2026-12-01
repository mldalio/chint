// <chint-breadcrumbs> · Figma: breadcrumbs (859:756). Ver README.md.
// Miga de pan de 2 a 5 niveles. Los niveles llegan como hijos del HTML (<a href> indexables; el último, la página
// actual, puede ser <a> o <span>). El componente arma <nav aria-label="Migas de pan"><ol> y pone cada hijo en su <li>
// con asignación manual de slots, así los links siguen en el DOM de la página. Separadores «/» con aria-hidden;
// el último nivel lleva aria-current="page".
// Levels de Figma no es atributo: la cantidad de niveles es la cantidad de hijos.
import { ChintElement } from '../../base/chint-element.js';
import css from './breadcrumbs.css?inline';

export class ChintBreadcrumbs extends ChintElement {
  static styles = css;
  static slotAssignment = 'manual';
  static observedAttributes = ['nav-label'];

  render() {
    this._nav = document.createElement('nav');
    this._list = document.createElement('ol');
    this._list.className = 'list role-body-sm';
    this._nav.append(this._list);
    this.shadowRoot.append(this._nav);
    // Los niveles cambian cuando la página los arma por JS (p. ej. la ficha con datos de src/data/).
    new MutationObserver(() => this.update()).observe(this, { childList: true });
  }

  update() {
    this._nav.setAttribute('aria-label', this.getAttribute('nav-label') || 'Migas de pan');
    const items = [...this.children].filter((n) => n.localName === 'a' || n.localName === 'span');
    this._list.replaceChildren();
    items.forEach((item, i) => {
      const last = i === items.length - 1;
      const li = document.createElement('li');
      li.className = last ? 'item current' : 'item';
      const slot = document.createElement('slot');
      li.append(slot);
      if (!last) {
        const sep = document.createElement('span');
        sep.className = 'separator';
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '/';
        li.append(sep);
      }
      this._list.append(li);
      slot.assign(item);
      if (last) item.setAttribute('aria-current', 'page');
      else if (item.getAttribute('aria-current') === 'page') item.removeAttribute('aria-current');
    });
  }
}

ChintBreadcrumbs.define('chint-breadcrumbs');
