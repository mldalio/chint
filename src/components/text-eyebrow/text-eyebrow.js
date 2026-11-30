// <chint-text-eyebrow> · Figma: text/eyebrow (860:296). Ver README.md.
// Antetítulo: es un párrafo (no un encabezado), por eso el host lleva rol paragraph.
import { ChintElement } from '../../base/chint-element.js';
import css from './text-eyebrow.css?inline';

export class ChintTextEyebrow extends ChintElement {
  static styles = css;

  constructor() {
    super();
    this.attachInternals().role = 'paragraph';
  }

  render() {
    const p = document.createElement('span');
    p.className = 'eyebrow role-label-strong';
    p.setAttribute('part', 'eyebrow');
    p.append(document.createElement('slot'));
    this.shadowRoot.append(p);
  }
}

ChintTextEyebrow.define('chint-text-eyebrow');
