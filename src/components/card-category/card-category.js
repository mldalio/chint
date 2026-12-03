// <chint-card-category> · Figma: card/category (573:1124). Ver README.md.
// Card de categoría de producto: imagen, título y «Ver productos ›». Toda la card es el link a la categoría.
// Sin imagen (o si no carga), placeholder/image sobre color/bg/brand-subtle.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './card-category.css?inline';

export class ChintCardCategory extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['href', 'target'];

  render() {
    const card = (this._card = document.createElement('a'));
    card.className = 'card';
    card.setAttribute('part', 'card');

    const media = (this._media = document.createElement('span'));
    media.className = 'media';
    const imageSlot = (this._imageSlot = document.createElement('slot'));
    imageSlot.name = 'image';
    imageSlot.addEventListener('slotchange', () => this._syncImage());
    const placeholder = (this._placeholder = icon('placeholder-image'));
    placeholder.setAttribute('class', 'icon placeholder');
    media.append(imageSlot, placeholder);

    const data = document.createElement('span');
    data.className = 'data';
    const title = document.createElement('span');
    title.className = 'title role-body-xl-strong';
    title.append(document.createElement('slot'));
    const link = document.createElement('span');
    link.className = 'link role-body-strong';
    const linkSlot = document.createElement('slot');
    linkSlot.name = 'link';
    linkSlot.textContent = 'Ver productos ›'; // texto de Figma
    link.append(linkSlot);
    data.append(title, link);

    card.append(media, data);
    this.shadowRoot.append(card);
  }

  update() {
    const card = this._card;
    const href = this.getAttribute('href');
    if (href) card.setAttribute('href', href);
    else card.removeAttribute('href');
    const target = this.getAttribute('target');
    if (target) card.setAttribute('target', target);
    else card.removeAttribute('target');
    if (target === '_blank') card.setAttribute('rel', 'noopener');
    else card.removeAttribute('rel');
    this._syncImage();
  }

  /** Imagen de la base; si falta o no carga (URL rota), se quita y queda placeholder/image. */
  _syncImage() {
    const imgs = this._imageSlot.assignedElements({ flatten: true });
    for (const i of imgs) {
      if (i.tagName === 'IMG' && !i.dataset.chintWatched) {
        i.dataset.chintWatched = '';
        i.addEventListener('error', () => { i.remove(); this._syncImage(); }, { once: true });
      }
    }
    this._media.toggleAttribute('data-empty', !imgs.length);
  }
}

ChintCardCategory.define('chint-card-category');
