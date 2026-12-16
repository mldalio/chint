// <chint-document-row> · Figma: document/row (1315:23949). Ver README.md.
// Fila de la lista de documentos de un producto: ícono de archivo, nombre (Title), formato · peso · idioma
// (Meta) y una sola acción, «Descargar» (button Primary md con ícono download), que es un link al archivo.
// Layout no es prop: Inline en Desktop y Tablet; Stacked en Mobile (menos de 768), con media query.
// Format (pdf · other) elige el ícono de archivo. Sin href (dato faltante) no se muestra el botón.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../button/button.js';
import css from './document-row.css?inline';

const FORMATS = ['pdf', 'other'];

export class ChintDocumentRow extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['format', 'href', 'target', 'generate'];

  render() {
    const content = document.createElement('div');
    content.className = 'content';
    const thumb = (this._thumb = document.createElement('span'));
    thumb.className = 'thumb';
    thumb.setAttribute('part', 'thumb');

    const texts = document.createElement('div');
    texts.className = 'texts';
    const title = document.createElement('span');
    title.className = 'title role-body-lg-strong';
    const titleSlot = (this._titleSlot = document.createElement('slot'));
    titleSlot.addEventListener('slotchange', () => this.update());
    title.append(titleSlot);
    const meta = document.createElement('span');
    meta.className = 'meta role-body-sm';
    const metaSlot = document.createElement('slot');
    metaSlot.name = 'meta';
    meta.append(metaSlot);
    texts.append(title, meta);
    content.append(thumb, texts);

    // button · Type=Primary, Size=md, Right icon=download (instancia de Figma).
    const button = (this._button = document.createElement('chint-button'));
    button.className = 'action';
    button.setAttribute('type', 'primary');
    button.setAttribute('size', 'md');
    button.setAttribute('show-right-icon', '');
    button.setAttribute('right-icon', 'download');
    const label = (this._labelSlot = document.createElement('slot'));
    label.name = 'action-label';
    label.textContent = 'Descargar'; // texto de la instancia en Figma
    label.addEventListener('slotchange', () => this.update());
    button.append(label);
    this.shadowRoot.append(content, button);
  }

  update() {
    // Format=Pdf (por defecto en Figma): ícono propio file-pdf. Format=Other: icon/document (file-text).
    const format = this.enumAttr('format', FORMATS, 'pdf');
    if (this._thumb.dataset.format !== format) {
      const file = icon(format === 'pdf' ? 'file-pdf' : 'file-text');
      file.setAttribute('class', format === 'pdf' ? 'icon file file-pdf' : 'icon icon-lg file');
      this._thumb.replaceChildren(file);
      this._thumb.dataset.format = format;
    }
    const href = this.getAttribute('href');
    // Sin archivo propio: `generate` igual muestra Descargar; la página arma el PDF al hacer clic.
    const generate = this.hasAttribute('generate');
    this._button.hidden = !href && !generate;
    if (href && !generate) this._button.setAttribute('href', href);
    else this._button.removeAttribute('href');
    const target = this.getAttribute('target');
    if (target) this._button.setAttribute('target', target);
    else this._button.removeAttribute('target');
    // Cada fila repite «Descargar»: el nombre accesible suma el título del documento.
    const text = (slot) => slot.assignedNodes({ flatten: true }).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
    const title = text(this._titleSlot);
    const action = text(this._labelSlot) || this._labelSlot.textContent.trim();
    if (title) this._button.setAttribute('aria-label', `${action}: ${title}`);
    else this._button.removeAttribute('aria-label');
  }
}

ChintDocumentRow.define('chint-document-row');
