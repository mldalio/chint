// <chint-modal-product-downloads> · Figma: modal/product-downloads (1279:5586). Ver README.md.
// Todas las descargas de un producto, en un <dialog> abierto con showModal() (top layer, foco atrapado,
// Esc cierra, scrim color/bg/inverse a opacity/scrim). Size no es prop: Desktop y Tablet = modal centrado de
// layout/modal-width como máximo; Mobile (menos de 768) = bottom sheet anclado abajo con handle (media query).
// Header: imagen, nombre (Product name) y descripción (Description) del producto, y Cerrar.
// Downloads: <chint-document-row> hijos.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../button-icon/button-icon.js';
import '../document-row/document-row.js';
import { guardScroll } from '../../base/scroll-guard.js';
import css from './modal-product-downloads.css?inline';

const T = { close: 'Cerrar' };

const el = (tag, cls, part) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (part) n.setAttribute('part', part);
  return n;
};
const slot = (name) => {
  const s = document.createElement('slot');
  if (name) s.name = name;
  return s;
};

export class ChintModalProductDownloads extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['open', 'show-image'];

  render() {
    const dialog = (this._dialog = el('dialog', 'modal', 'dialog'));
    dialog.setAttribute('aria-labelledby', 'name');
    dialog.setAttribute('aria-describedby', 'description');

    const handle = el('span', 'handle');
    handle.setAttribute('aria-hidden', 'true');

    // Imagen del producto (slot image); sin imagen, placeholder/image.
    this._imageSlot = slot('image');
    this._imageSlot.addEventListener('slotchange', () => this.update());
    this._placeholder = icon('placeholder-image');
    this._placeholder.setAttribute('class', 'icon placeholder');
    this._image = el('div', 'image', 'image');
    this._image.append(this._imageSlot, this._placeholder);

    const name = el('span', 'name role-body-lg-strong', 'name');
    name.id = 'name';
    name.append(slot('name'));
    const desc = el('span', 'description role-body-sm', 'description');
    desc.id = 'description';
    this._descSlot = slot('description');
    this._descSlot.addEventListener('slotchange', () => this.update());
    desc.append(this._descSlot);
    this._desc = desc;
    const titles = el('div', 'titles');
    titles.append(name, desc);
    const product = el('div', 'product');
    product.append(this._image, titles);

    const close = el('chint-button-icon', 'close', 'close');
    close.setAttribute('type', 'secondary');
    close.setAttribute('size', 'md');
    close.setAttribute('icon', 'x');
    close.setAttribute('aria-label', T.close);
    close.addEventListener('click', () => this.close());
    const header = el('div', 'header', 'header');
    header.append(product, close);

    const list = el('div', 'downloads', 'downloads');
    list.setAttribute('role', 'list');
    list.append(slot());

    const body = el('div', 'body');
    body.append(header, list);
    dialog.append(handle, body);
    this.shadowRoot.append(dialog);
    guardScroll(dialog);

    dialog.addEventListener('close', () => {
      this.removeAttribute('open');
      this.dispatchEvent(new CustomEvent('toggle', { detail: { open: false } }));
    });
    // Clic en el scrim (fuera del modal): el target es el propio <dialog>.
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) this.close();
    });
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }

  show() { this.open = true; }
  close() { this.open = false; }

  update() {
    const d = this._dialog;
    if (this.open && !d.open && this.isConnected) {
      d.showModal();
      this.dispatchEvent(new CustomEvent('toggle', { detail: { open: true } }));
    } else if (!this.open && d.open) {
      d.close();
    }
    const has = (s) => s.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || n.textContent.trim());
    this._image.hidden = !this.hasAttribute('show-image');
    this._placeholder.style.display = has(this._imageSlot) ? 'none' : '';
    this._desc.hidden = !has(this._descSlot);
    // Las filas son ítems de la lista.
    for (const row of this.querySelectorAll(':scope > chint-document-row')) {
      if (!row.hasAttribute('role')) row.setAttribute('role', 'listitem');
      if (!row.hasAttribute('size')) row.setAttribute('size', 'sm'); // en el modal, ícono chico
    }
  }
}

ChintModalProductDownloads.define('chint-modal-product-downloads');
