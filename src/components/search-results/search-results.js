// <chint-search-results> · Figma: search/results (1108:3345). Ver README.md.
// Panel flotante del buscador con la misma carcasa que dropdown/menu. Las sugerencias
// (<chint-search-suggestion>) llegan como hijos; el pie (<chint-search>, slot "footer") se ve con show-footer.
import { ChintElement } from '../../base/chint-element.js';
import css from './search-results.css?inline';

export class ChintSearchResults extends ChintElement {
  static styles = css;
  static observedAttributes = ['show-footer'];

  render() {
    this._list = document.createElement('div');
    this._list.className = 'list';
    this._list.setAttribute('role', 'list');
    this._list.append(document.createElement('slot'));
    this._footer = document.createElement('slot');
    this._footer.name = 'footer';
    const panel = document.createElement('div');
    panel.className = 'panel';
    panel.setAttribute('part', 'panel');
    panel.append(this._list, this._footer);
    this.shadowRoot.append(panel);
  }

  update() {
    this._footer.hidden = !this.hasAttribute('show-footer');
  }
}

ChintSearchResults.define('chint-search-results');
