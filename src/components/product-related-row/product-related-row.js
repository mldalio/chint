// <chint-product-related-row> · Figma: product/related-row (757:114). Ver README.md.
// Fila de accesorio, repuesto o complemento: miniatura, nombre (Title), dato clave + código (Detail) y,
// al final, el botón «Ver» (show-button) o una flecha (show-arrow); en Mobile el botón pasa a flecha. Toda la fila es el área clickeable:
// el nombre es un link (href) que se estira sobre la fila; el botón es solo visual (mismo destino).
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
    const link = (this._link = document.createElement('a'));
    link.className = 'title role-body-lg-strong';
    link.setAttribute('part', 'link');
    link.append(document.createElement('slot'));
    const detail = document.createElement('span');
    detail.className = 'detail role-body-sm';
    const detailSlot = document.createElement('slot');
    detailSlot.name = 'detail';
    // Línea del detalle: código + chips (slot "pills", tag/feature) que diferencian la fila dentro de su grupo.
    // PROPUESTA 2026-12-01: todavía no está en Figma (pendiente de aprobación).
    const meta = document.createElement('div');
    meta.className = 'meta';
    const pills = document.createElement('slot');
    pills.name = 'pills';
    meta.append(detail, pills);
    detail.append(detailSlot);
    texts.append(link, meta);

    // Botón «Ver» (button Secondary lg con flecha): visual, el clic lo toma el link estirado.
    const button = (this._button = document.createElement('chint-button'));
    button.className = 'action';
    button.setAttribute('type', 'secondary');
    button.setAttribute('size', 'lg');
    button.setAttribute('show-right-icon', '');
    button.inert = true;
    button.setAttribute('aria-hidden', 'true');
    const label = document.createElement('slot');
    label.name = 'action-label';
    label.textContent = 'Ver';
    button.append(label);

    const arrow = (this._arrow = icon('arrow-right'));
    arrow.setAttribute('class', 'icon icon-md arrow');
    this.shadowRoot.append(thumb, texts, button, arrow);
  }

  update() {
    const href = this.getAttribute('href');
    if (href) this._link.setAttribute('href', href);
    else this._link.removeAttribute('href');
    const hasImage = this._imageSlot.assignedElements({ flatten: true }).length > 0;
    this._placeholder.style.display = hasImage ? 'none' : '';
  }
}

ChintProductRelatedRow.define('chint-product-related-row');
