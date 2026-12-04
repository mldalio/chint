// <chint-callout-info> · Figma: callout/info (1246:3638). Ver README.md.
// Nota destacada dentro del contenido (advertencias o consejos): ícono info, título y texto. role="note".
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './callout-info.css?inline';

export class ChintCalloutInfo extends ChintElement {
  static styles = `${iconStyles}\n${css}`;

  connectedCallback() {
    if (!this.hasAttribute('role')) this.setAttribute('role', 'note');
    super.connectedCallback();
  }

  render() {
    const i = icon('info');
    i.classList.add('icon-lg');
    const texts = document.createElement('div');
    texts.className = 'texts';
    const title = document.createElement('span');
    title.className = 'title role-body-strong';
    title.append(document.createElement('slot'));
    const text = document.createElement('span');
    text.className = 'text role-body';
    const s = document.createElement('slot');
    s.name = 'text';
    text.append(s);
    texts.append(title, text);
    this.shadowRoot.append(i, texts);
  }
}

ChintCalloutInfo.define('chint-callout-info');
