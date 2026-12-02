// <chint-cta-contact> · Figma: cta/contact (1243:8919, página 03 Buscador y resultados, «Componentes — propuesta (Lau)»).
// Ver README.md. Bloque de cierre que deriva a un asesor: título (h2 de la página), texto y botón (instancia expuesta:
// un <chint-button> en el slot action). Layout=Horizontal en Desktop y Tablet; Vertical en Mobile (media query).
// layout="vertical" lo fuerza en cualquier ancho.
import { ChintElement } from '../../base/chint-element.js';
import css from './cta-contact.css?inline';

const box = (cls, ...names) => {
  const el = document.createElement('div');
  el.className = cls;
  for (const name of names) {
    const slot = document.createElement('slot');
    slot.name = name;
    el.append(slot);
  }
  return el;
};

export class ChintCtaContact extends ChintElement {
  static styles = css;

  render() {
    const card = document.createElement('div');
    card.className = 'card';
    card.setAttribute('part', 'card');
    card.append(box('texts', 'title', 'text'), box('action', 'action'));
    this.shadowRoot.append(card);
  }
}

ChintCtaContact.define('chint-cta-contact');
