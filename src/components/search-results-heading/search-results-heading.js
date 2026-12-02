// <chint-search-results-heading> · Figma: search/results-heading (1178:15256). Ver README.md.
// Título de la página de resultados (h1 de la página, slot title) con el total de resultados o, sin resultados, un
// mensaje (slot description, Show description). El tamaño del título se adapta con el modo de tipografía (clamp()).
import { ChintElement } from '../../base/chint-element.js';
import css from './search-results-heading.css?inline';

export class ChintSearchResultsHeading extends ChintElement {
  static styles = css;
  static observedAttributes = ['show-description'];

  render() {
    const title = document.createElement('slot');
    title.name = 'title';
    const description = (this._description = document.createElement('p'));
    description.className = 'description role-body';
    description.setAttribute('part', 'description');
    const slot = document.createElement('slot');
    slot.name = 'description';
    description.append(slot);
    this.shadowRoot.append(title, description);
  }

  update() {
    this._description.hidden = !this.hasAttribute('show-description');
  }
}

ChintSearchResultsHeading.define('chint-search-results-heading');
