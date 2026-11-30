// <chint-document-row> · Figma: document/row (1315:23949). Ver README.md.
// Fila de la lista de documentos de un producto: ícono de archivo, nombre (Title), formato · peso · idioma
// (Meta) y una sola acción, «Descargar» (button Primary md con ícono download), que es un link al archivo.
// Layout no es prop: Inline en Desktop y Tablet; Stacked en Mobile (menos de 768), con media query.
// Sin href (dato faltante) no se muestra el botón.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../button/button.js';
import css from './document-row.css?inline';

export class ChintDocumentRow extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['href', 'target'];

  render() {
    const content = document.createElement('div');
    content.className = 'content';
    const thumb = document.createElement('span');
    thumb.className = 'thumb';
    thumb.setAttribute('part', 'thumb');
    const file = icon('file-pdf'); // TODO (diseño): un ícono por formato; hoy Figma dibuja solo PDF.
    file.setAttribute('class', 'icon file');
    thumb.append(file);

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
    const href = this.getAttribute('href');
    this._button.hidden = !href;
    if (href) this._button.setAttribute('href', href);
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
