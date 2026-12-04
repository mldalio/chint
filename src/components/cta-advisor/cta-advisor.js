// <chint-cta-advisor> · Figma: cta/advisor (1246:3654). Ver README.md.
// CTA de asesoría técnica para la sidebar del artículo (fondo oscuro): título, texto y botón (instancia expuesta:
// un <chint-button tone="on-dark"> en el slot action).
import { ChintElement } from '../../base/chint-element.js';
import css from './cta-advisor.css?inline';

export class ChintCtaAdvisor extends ChintElement {
  static styles = css;

  render() {
    const card = document.createElement('div');
    card.className = 'card';
    card.setAttribute('part', 'card');
    for (const name of ['title', 'text', 'action']) {
      const s = document.createElement('slot');
      s.name = name;
      card.append(s);
    }
    this.shadowRoot.append(card);
  }
}

ChintCtaAdvisor.define('chint-cta-advisor');
