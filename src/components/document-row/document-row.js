// <chint-document-row> · Figma: document/row (1315:23949, unificado con download/row 2026-12-21). Ver README.md.
// Fila de una descarga en modal/product-downloads: ícono del tipo de archivo sobre color/bg/brand-subtle,
// nombre (Title), formato (Format) y la acción «Descargar», que es un link al archivo.
// Breakpoint no es prop: Desktop y Tablet con button Secondary md; Mobile (menos de 768) con button/icon
// Secondary md e icon/download (media query). Sin href (dato faltante) no hay acción.
import { ChintElement } from '../../base/chint-element.js';
import { iconStyles } from '../../base/icons.js';
import '../icon-glass/icon-glass.js';
import '../button/button.js';
import '../button-icon/button-icon.js';
import css from './document-row.css?inline';

// Icon (swap de Figma): icon/document, icon/catalog, icon/manual, icon/certificate, icon/cad → nombre de Lucide.
// Icon: íconos glass de Descargas (src/base/icons-glass-sm.js). Todos los certificados (genérico, CE, IRAM) usan el sello.
const ICONS = ['datasheet', 'catalog', 'manual', 'certificate', 'cad', 'ce', 'iram'];
const GLASS = { certificate: 'iram', ce: 'iram' };
const T = { action: 'Descargar' };

export class ChintDocumentRow extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['icon', 'size', 'href', 'target', 'generate'];

  render() {
    this._box = document.createElement('span');
    this._box.className = 'icon-box';
    this._box.setAttribute('part', 'icon-box');

    const texts = document.createElement('div');
    texts.className = 'texts';
    const title = document.createElement('span');
    title.className = 'title role-body-lg-strong';
    this._titleSlot = document.createElement('slot');
    this._titleSlot.addEventListener('slotchange', () => this.update());
    title.append(this._titleSlot);
    const meta = document.createElement('span');
    meta.className = 'meta role-body-sm';
    const metaSlot = document.createElement('slot');
    metaSlot.name = 'meta';
    meta.append(metaSlot);
    texts.append(title, meta);

    // Desktop: button Secondary md «Descargar».
    this._button = document.createElement('chint-button');
    this._button.className = 'action action-text';
    this._button.setAttribute('type', 'secondary');
    this._button.setAttribute('size', 'md');
    this._labelSlot = document.createElement('slot');
    this._labelSlot.name = 'action-label';
    this._labelSlot.textContent = T.action;
    this._labelSlot.addEventListener('slotchange', () => this.update());
    this._button.append(this._labelSlot);
    // Mobile: button/icon Secondary md con icon/download.
    this._iconButton = document.createElement('chint-button-icon');
    this._iconButton.className = 'action action-icon';
    this._iconButton.setAttribute('type', 'secondary');
    this._iconButton.setAttribute('size', 'md');
    this._iconButton.setAttribute('icon', 'download');
    this._iconButton.setAttribute('aria-label', T.action);

    this.shadowRoot.append(this._box, texts, this._button, this._iconButton);
  }

  update() {
    const name = this.enumAttr('icon', ICONS, 'datasheet');
    const key = `${name}|${this.getAttribute('size')}`;
    if (this._box.dataset.icon !== key) {
      const glass = document.createElement('chint-icon-glass');
      glass.setAttribute('icon', GLASS[name] ?? name);
      glass.setAttribute('simple', '');
      if (this.getAttribute('size') === 'sm') glass.setAttribute('size', 'sm');
      this._box.replaceChildren(glass);
      this._box.dataset.icon = key;
    }
    const href = this.getAttribute('href');
    const generate = this.hasAttribute('generate');
    const target = this.getAttribute('target');
    for (const b of [this._button, this._iconButton]) {
      b.hidden = !href && !generate;
      if (href && !generate) b.setAttribute('href', href);
      else b.removeAttribute('href');
      if (target) b.setAttribute('target', target);
      else b.removeAttribute('target');
    }
    // Cada fila repite «Descargar»: el nombre accesible suma el nombre del archivo.
    const text = (slot) => slot.assignedNodes({ flatten: true }).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
    const title = text(this._titleSlot);
    const action = text(this._labelSlot) || this._labelSlot.textContent.trim();
    const label = title ? `${action}: ${title}` : action;
    this._button.setAttribute('aria-label', label);
    this._iconButton.setAttribute('aria-label', label);
  }
}

ChintDocumentRow.define('chint-document-row');
