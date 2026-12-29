// <chint-product-related-row> · Figma: product/related-row (757:114). Ver README.md.
// Fila de accesorio, repuesto, complemento o producto compatible: miniatura, nombre (Title) con chips (pills),
// dato clave + código (Detail) y, al final, el botón «Ver» (show-button) o una flecha (show-arrow); en Mobile el botón
// pasa a flecha. Desde 2026-12-01 el área de clic es solo la acción (botón «Ver» o flecha), no toda la fila:
// el botón es un link real (href) con su propio hover y foco; el nombre es texto.
// Image=Photo / No photo: si no llega una imagen por el slot "image", se dibuja placeholder/image.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../button/button.js';
import css from './product-related-row.css?inline';

export class ChintProductRelatedRow extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['href', 'show-button', 'show-arrow'];

  render() {
    const thumb = (this._thumb = document.createElement('div'));
    thumb.className = 'thumb';
    thumb.setAttribute('part', 'thumb');
    const imageSlot = (this._imageSlot = document.createElement('slot'));
    imageSlot.name = 'image';
    imageSlot.addEventListener('slotchange', () => this.update());
    const placeholder = (this._placeholder = icon('placeholder-image'));
    placeholder.setAttribute('class', 'icon placeholder');
    thumb.append(imageSlot, placeholder);

    const texts = document.createElement('div');
    texts.className = 'texts';
    const title = document.createElement('span');
    title.className = 'title role-body-strong';
    title.setAttribute('part', 'title');
    this._titleSlot = document.createElement('slot');
    this._titleSlot.addEventListener('slotchange', () => this.update());
    title.append(this._titleSlot);
    const detail = document.createElement('span');
    detail.className = 'detail role-body-sm';
    detail.setAttribute('part', 'detail');
    const detailSlot = document.createElement('slot');
    detailSlot.name = 'detail';
    detail.append(detailSlot);
    // Línea del nombre: chips (slot "pills", tag/feature, arriba del nombre) que diferencian la fila dentro de su grupo, Title y Detail.
    const head = document.createElement('div');
    head.className = 'head';
    const pills = document.createElement('slot');
    pills.name = 'pills';
    this._pills = pills;
    pills.addEventListener('slotchange', () => this.update());
    this._head = head;
    head.append(pills);
    texts.append(title, detail, head);

    // Botón «Ver» (button Secondary md con flecha): link a la ficha, con su hover, pressed y foco.
    const button = (this._button = document.createElement('chint-button'));
    button.className = 'action';
    button.setAttribute('type', 'secondary');
    button.setAttribute('size', 'md');
    button.setAttribute('show-right-icon', '');
    this._labelSlot = document.createElement('slot');
    this._labelSlot.name = 'action-label';
    this._labelSlot.textContent = 'Ver';
    this._labelSlot.addEventListener('slotchange', () => this.update());
    button.append(this._labelSlot);

    // Flecha (show-arrow, y Mobile con show-button): mismo destino, link propio.
    const arrow = (this._arrow = document.createElement('a'));
    arrow.className = 'arrow';
    arrow.setAttribute('part', 'arrow');
    const arrowIcon = icon('arrow-right');
    arrowIcon.setAttribute('class', 'icon icon-md');
    arrow.append(arrowIcon);
    this.shadowRoot.append(thumb, texts, button, arrow);
  }

  update() {
    const href = this.getAttribute('href');
    for (const el of [this._button, this._arrow]) {
      if (href) el.setAttribute('href', href);
      else el.removeAttribute('href');
    }
    // «Ver» y la flecha se repiten en cada fila: el nombre accesible suma el nombre del producto.
    const text = (slot) => slot.assignedNodes({ flatten: true }).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
    const title = text(this._titleSlot);
    const action = text(this._labelSlot) || this._labelSlot.textContent.trim();
    const label = title ? `${action}: ${title}` : action;
    this._button.setAttribute('aria-label', label);
    this._arrow.setAttribute('aria-label', label);
    const hasImage = this._imageSlot.assignedElements({ flatten: true }).length > 0;
    this._placeholder.style.display = hasImage ? 'none' : '';
    this._head.hidden = this._pills.assignedElements().length === 0;
  }
}

ChintProductRelatedRow.define('chint-product-related-row');
