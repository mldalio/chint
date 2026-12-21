// <chint-product-accessory-block> · sin set en Figma (decisión 2026-12-21). Ver README.md.
// Un accesorio con varias variantes: una sola imagen grande a la izquierda (slot "image"), el nombre arriba (slot "title")
// y debajo una fila por variante (product/accessory-row). Se usa como fila dentro de product/related-group.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './product-accessory-block.css?inline';

export class ChintProductAccessoryBlock extends ChintElement {
  static styles = `${iconStyles}\n${css}`;

  render() {
    const thumb = (this._thumb = document.createElement('div'));
    thumb.className = 'thumb';
    const imageSlot = (this._imageSlot = document.createElement('slot'));
    imageSlot.name = 'image';
    imageSlot.addEventListener('slotchange', () => this.update());
    const placeholder = (this._placeholder = icon('placeholder-image'));
    placeholder.setAttribute('class', 'icon placeholder');
    // Al pasar el mouse (o enfocar) una variante, la imagen del bloque cambia a la de esa variante.
    const swap = (this._swap = document.createElement('div'));
    swap.className = 'swap';
    swap.hidden = true;
    const swapImg = (this._swapImg = document.createElement('img'));
    swapImg.alt = '';
    swapImg.addEventListener('error', () => { swap.hidden = true; });
    swap.append(swapImg);
    thumb.append(imageSlot, placeholder, swap);

    const title = document.createElement('div');
    title.className = 'title role-body-lg-strong';
    const titleSlot = document.createElement('slot');
    titleSlot.name = 'title';
    title.append(titleSlot);
    const rows = document.createElement('div');
    rows.className = 'rows';
    rows.setAttribute('role', 'list');
    rows.append(document.createElement('slot'));
    const body = document.createElement('div');
    body.className = 'body';
    body.append(title, rows);
    this.shadowRoot.append(thumb, body);
    const show = (row) => {
      const src = row?.getAttribute?.('image');
      if (src) { this._swapImg.src = src; this._swap.hidden = false; } else this._swap.hidden = true;
    };
    rows.addEventListener('pointerover', (e) => show(e.target.closest?.('[image]')));
    rows.addEventListener('pointerleave', () => show(null));
    rows.addEventListener('focusin', (e) => show(e.target.closest?.('[image]')));
    rows.addEventListener('focusout', () => show(null));
    const slot = rows.firstChild;
    slot.addEventListener('slotchange', () => {
      const list = slot.assignedElements();
      list.forEach((r, i) => {
        r.toggleAttribute('last', i === list.length - 1);
        if (!r.hasAttribute('role')) r.setAttribute('role', 'listitem');
      });
    });
  }

  update() {
    this._placeholder.style.display = this._imageSlot.assignedElements({ flatten: true }).length ? 'none' : '';
  }
}

ChintProductAccessoryBlock.define('chint-product-accessory-block');
