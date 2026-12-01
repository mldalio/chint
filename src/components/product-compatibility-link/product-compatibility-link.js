// <chint-product-compatibility-link> · Figma: product/compatibility-link (761:118). Ver README.md.
// Aviso de compatibilidad en la ficha de un accesorio: a qué productos le sirve.
// Todo el bloque es un enlace (descripción de Figma) a la pestaña Compatibilidad: un solo <a> con
// miniatura, Title, Detail y Action adentro. El destino (href) lo pone la página.
// La miniatura llega por el slot "image" (dato); si no llega, la miniatura no se muestra.
import { ChintElement } from '../../base/chint-element.js';
import css from './product-compatibility-link.css?inline';

export class ChintProductCompatibilityLink extends ChintElement {
  static styles = css;
  static delegatesFocus = true;
  static observedAttributes = ['href'];

  render() {
    const link = (this._link = document.createElement('a'));
    link.className = 'link';
    link.setAttribute('part', 'link');

    const thumb = (this._thumb = document.createElement('span'));
    thumb.className = 'thumb';
    thumb.setAttribute('part', 'thumb');
    const imageSlot = (this._imageSlot = document.createElement('slot'));
    imageSlot.name = 'image';
    imageSlot.addEventListener('slotchange', () => this.update());
    thumb.append(imageSlot);

    const texts = document.createElement('span');
    texts.className = 'texts';
    const title = document.createElement('span');
    title.className = 'title role-body-lg-strong';
    title.append(document.createElement('slot'));
    const detail = document.createElement('span');
    detail.className = 'detail role-body-sm';
    const detailSlot = document.createElement('slot');
    detailSlot.name = 'detail';
    detail.append(detailSlot);
    texts.append(title, detail);

    const action = document.createElement('span');
    action.className = 'action role-body-sm';
    const actionSlot = document.createElement('slot');
    actionSlot.name = 'action';
    actionSlot.textContent = 'Ver ↓'; // texto por defecto de Action en Figma
    action.append(actionSlot);

    link.append(thumb, texts, action);
    this.shadowRoot.append(link);
  }

  update() {
    const href = this.getAttribute('href');
    if (href) this._link.setAttribute('href', href);
    else this._link.removeAttribute('href');
    this._thumb.hidden = this._imageSlot.assignedElements({ flatten: true }).length === 0;
  }
}

ChintProductCompatibilityLink.define('chint-product-compatibility-link');
