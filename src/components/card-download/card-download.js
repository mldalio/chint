// <chint-card-download> · Figma: card/download (951:736). Ver README.md.
// Card destacada: imagen (Media=Image) o ícono sobre fondo de color (Media=Icon), título, descripción y botón.
// El botón es una instancia expuesta en Figma: en código llega por el slot "action" (<chint-button>), así la página
// elige texto, destino e ícono (flecha si lleva a otra página, descarga si baja un archivo).
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './card-download.css?inline';

export class ChintCardDownload extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['media', 'icon'];

  render() {
    const card = (this._card = document.createElement('article'));
    card.className = 'card';
    card.setAttribute('part', 'card');

    // Media=Image: imagen por slot. Media=Icon: ícono decorativo sobre color/bg/brand-subtle.
    const media = (this._media = document.createElement('div'));
    media.className = 'media';
    const imageSlot = (this._imageSlot = document.createElement('slot'));
    imageSlot.name = 'image';
    const iconBox = (this._icon = document.createElement('span'));
    iconBox.className = 'icon-box';
    iconBox.setAttribute('aria-hidden', 'true');
    media.append(imageSlot, iconBox);

    const data = document.createElement('div');
    data.className = 'data';
    const text = document.createElement('div');
    text.className = 'text';
    const title = document.createElement('slot');
    title.name = 'title';
    const description = document.createElement('div');
    description.className = 'description role-body';
    const descriptionSlot = (this._descriptionSlot = document.createElement('slot'));
    descriptionSlot.name = 'description';
    descriptionSlot.addEventListener('slotchange', () => this.update());
    description.append(descriptionSlot);
    this._description = description;
    text.append(title, description);

    const action = (this._action = document.createElement('div'));
    action.className = 'action';
    const actionSlot = (this._actionSlot = document.createElement('slot'));
    actionSlot.name = 'action';
    actionSlot.addEventListener('slotchange', () => this.update());
    action.append(actionSlot);

    data.append(text, action);
    card.append(media, data);
    this.shadowRoot.append(card);
  }

  update() {
    const media = this.enumAttr('media', ['image', 'icon'], 'image');
    this._card.dataset.media = media;

    // Ícono (Media=Icon): nombre de Lucide, por defecto file-text (icon/document, el de Figma).
    const name = this.getAttribute('icon') || 'file-text';
    if (media === 'icon' && this._icon.dataset.name !== name) {
      const svg = icon(name);
      this._icon.replaceChildren(...[svg].filter(Boolean));
      svg?.setAttribute('class', 'icon');
      this._icon.dataset.name = name;
    }
    this._icon.hidden = media !== 'icon';
    this._imageSlot.hidden = media !== 'image';

    // Sin dato, esa parte no se muestra.
    this._description.hidden = this._descriptionSlot.assignedNodes({ flatten: true }).every((n) => !n.textContent.trim());
    this._action.hidden = !this._actionSlot.assignedElements().length;
  }
}

ChintCardDownload.define('chint-card-download');
