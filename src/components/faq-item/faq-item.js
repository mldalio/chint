// <chint-faq-item> · Figma: faq/item (573:1133). Ver README.md.
// Ítem de preguntas frecuentes: la pregunta es un <button aria-expanded> asociado a la respuesta
// (ariaControlsElements, src/base/disclosure.js). Abierto: el ícono pasa de plus a minus y se muestra
// la respuesta (slot "answer"), como dice la descripción del componente en Figma.
// Atributo open; al hacer clic alterna y emite toggle (detail.open), como <details>.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import { disclosure } from '../../base/disclosure.js';
import css from './faq-item.css?inline';

export class ChintFaqItem extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['open'];

  render() {
    const b = (this.trigger = document.createElement('button'));
    b.type = 'button';
    b.className = 'question';
    b.setAttribute('part', 'question');
    // El estilo de texto va en un span: el reset del botón pisaría la clase role-*.
    const text = document.createElement('span');
    text.className = 'text role-body-strong';
    text.append(document.createElement('slot'));
    this._plus = icon('plus');
    this._minus = icon('minus');
    for (const i of [this._plus, this._minus]) i.setAttribute('class', 'icon icon-md');
    b.append(text, this._plus, this._minus);

    const panel = (this._panel = document.createElement('div'));
    panel.className = 'answer role-body';
    panel.setAttribute('part', 'answer');
    panel.setAttribute('role', 'region');
    panel.ariaLabelledByElements = [b];
    const answer = document.createElement('slot');
    answer.name = 'answer';
    panel.append(answer);

    this._disclosure = disclosure(b, panel, (open) => {
      this.open = open;
      this.dispatchEvent(new CustomEvent('toggle', { bubbles: true, detail: { open } }));
    });
    this.shadowRoot.append(b, panel);
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }

  update() {
    const open = this.open;
    this._disclosure.set(open);
    this._plus.style.display = open ? 'none' : '';
    this._minus.style.display = open ? '' : 'none';
  }
}

ChintFaqItem.define('chint-faq-item');
