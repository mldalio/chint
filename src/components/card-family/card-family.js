// <chint-card-family> · Figma: card/family (625:3121). Ver README.md.
// Card de familia o subfamilia: título, detalle (cantidad de productos), imagen y flecha. Toda la card es un link.
// Size sm (mega menú) o md (secciones «Explorar por familia»); Layout Trailing (imagen al final) o Leading (al principio).
// State Hover es :hover. Si no llega imagen por el slot "image", no se dibuja el recuadro.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './card-family.css?inline';

export class ChintCardFamily extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['size', 'layout', 'show-arrow', 'show-image', 'placeholder', 'href', 'target'];

  render() {
    const card = (this._card = document.createElement('a'));
    card.className = 'card';
    card.setAttribute('part', 'card');

    const media = (this._media = document.createElement('span'));
    media.className = 'media';
    const imageSlot = (this._imageSlot = document.createElement('slot'));
    imageSlot.name = 'image';
    imageSlot.addEventListener('slotchange', () => this.update());
    const placeholder = (this._placeholder = icon('placeholder-image'));
    placeholder.setAttribute('class', 'icon placeholder');
    media.append(imageSlot, placeholder);

    const text = document.createElement('span');
    text.className = 'text';
    const title = (this._title = document.createElement('span'));
    title.className = 'title';
    title.append(document.createElement('slot'));
    const detail = (this._detail = document.createElement('span'));
    detail.className = 'detail role-body-sm';
    const detailSlot = (this._detailSlot = document.createElement('slot'));
    detailSlot.name = 'detail';
    detailSlot.addEventListener('slotchange', () => this.update());
    detail.append(detailSlot);
    text.append(title, detail);

    const arrow = (this._arrow = document.createElement('span'));
    arrow.className = 'arrow';

    card.append(media, text, arrow);
    this.shadowRoot.append(card);
  }

  update() {
    const size = this.enumAttr('size', ['sm', 'md'], 'sm');
    const layout = this.enumAttr('layout', ['trailing', 'leading'], 'trailing');
    const card = this._card;
    card.dataset.size = size;
    card.dataset.layout = layout;

    const href = this.getAttribute('href');
    if (href) card.setAttribute('href', href);
    else card.removeAttribute('href');
    const target = this.getAttribute('target');
    if (target) card.setAttribute('target', target);
    else card.removeAttribute('target');
    if (target === '_blank') card.setAttribute('rel', 'noopener');
    else card.removeAttribute('rel');

    // Título: role/body-strong (sm) o role/body-lg-strong (md).
    this._title.className = `title ${size === 'md' ? 'role-body-lg-strong' : 'role-body-strong'}`;

    // Sin dato de detalle, esa línea no se muestra.
    this._detail.hidden = this._detailSlot.assignedNodes({ flatten: true }).every((n) => !n.textContent.trim());

    // Sin imagen: el recuadro se oculta, salvo con `placeholder` (dato faltante), que dibuja placeholder/image.
    const hasImage = this._imageSlot.assignedElements({ flatten: true }).length > 0;
    const showPlaceholder = this.hasAttribute('placeholder') && !hasImage;
    this._placeholder.toggleAttribute('hidden', !showPlaceholder); // SVG: no tiene la propiedad `hidden`
    this._media.hidden = !(this.hasAttribute('show-image') && (hasImage || showPlaceholder));

    const showArrow = this.hasAttribute('show-arrow');
    this._arrow.hidden = !showArrow;
    const iconSize = size === 'md' ? 'icon-md' : 'icon-sm';
    if (showArrow && this._arrow.dataset.size !== iconSize) {
      this._arrow.replaceChildren(...[icon('chevron-right')].filter(Boolean));
      this._arrow.firstElementChild?.setAttribute('class', `icon ${iconSize}`);
      this._arrow.dataset.size = iconSize;
    }
  }
}

ChintCardFamily.define('chint-card-family');
