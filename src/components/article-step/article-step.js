// <chint-article-step> · Figma: article/step (1246:3629). Ver README.md.
// Paso numerado de una guía o instructivo: número, título y descripción. Va dentro de un <ol role="list"> de la
// página: el host es el ítem (role listitem). El número llega por slot (Figma lo escribe como texto).
import { ChintElement } from '../../base/chint-element.js';
import css from './article-step.css?inline';

const el = (tag, cls, ...children) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  n.append(...children);
  return n;
};
const slot = (name) => {
  const s = document.createElement('slot');
  if (name) s.name = name;
  return s;
};

export class ChintArticleStep extends ChintElement {
  static styles = css;

  constructor() {
    super();
    this.internals = this.attachInternals();
    this.internals.role = 'listitem';
  }

  connectedCallback() {
    // También como atributo: axe no lee ElementInternals.
    if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');
    super.connectedCallback();
  }

  render() {
    this.shadowRoot.append(
      el('span', 'badge role-label-lg-strong', slot('number')),
      el('div', 'texts',
        el('span', 'title role-body-strong', slot()),
        el('span', 'description role-body', slot('description'))),
    );
  }
}

ChintArticleStep.define('chint-article-step');
