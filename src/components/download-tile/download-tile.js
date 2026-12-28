// <chint-download-tile> · Prueba 2026-12-23, sin nodo en Figma (TODO diseño). Ver README.md.
// Acceso destacado a una descarga de 01 Home: arriba, una ilustración de hojas dibujada en CSS según `kind`
// (catalog: tapa del catálogo con el degradé de marca · list: hoja con filas de códigos · library: archivos PDF, CAD y certificado);
// abajo, título (h3 de la página), bajada y acción. Con hover o foco las hojas se abren en abanico.
// Toda la card es un solo link (href).
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './download-tile.css?inline';

const KINDS = ['catalog', 'list', 'library'];
const ACTION_ICONS = ['arrow-right', 'download'];

const el = (tag, cls, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) n.setAttribute(k, v === true ? '' : v);
  n.append(...children.flat().filter(Boolean));
  return n;
};
const slot = (name) => el('slot', '', { name });
const lines = (n, cls = 'line') => Array.from({ length: n }, () => el('span', cls));

/** Contenido de cada hoja según el tipo: [atrás izquierda, atrás derecha, adelante]. */
function sheets(kind) {
  if (kind === 'catalog') {
    return [
      [el('span', 'band'), ...lines(4)],
      [el('span', 'band'), ...lines(4)],
      [el('span', 'cover', {}, el('span', 'cover-title'), el('span', 'cover-sub')), el('span', 'line line-strong'), ...lines(2)],
    ];
  }
  if (kind === 'list') {
    const row = () => el('span', 'row', {}, el('span', 'code'), el('span', 'line'));
    return [
      [...lines(6)],
      [...lines(6)],
      [el('span', 'head'), ...Array.from({ length: 7 }, row)],
    ];
  }
  // library: un archivo por hoja, con su ícono.
  const file = (name) => [el('span', 'file', {}, icon(name)), ...lines(3)];
  return [file('drafting-compass'), file('badge-check'), file('file-pdf-line')];
}

export class ChintDownloadTile extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['kind', 'href', 'action-icon', 'layout', 'target'];

  render() {
    this._stage = el('div', 'stage', { 'aria-hidden': 'true' });
    this._arrow = el('span', 'arrow');
    this._link = el('a', 'tile', {},
      this._stage,
      el('div', 'body', {},
        el('div', 'text', {}, slot('title'), el('div', 'description role-body', {}, slot('description')), this._summary()),
        el('div', 'action', {}, el('span', 'action-label role-body-strong', {}, slot('action-label')), this._arrow)));
    this.shadowRoot.append(this._link);
  }

  /** Bajada corta opcional (slot summary): en Mobile con layout horizontal reemplaza a la descripción. */
  _summary() {
    const s = slot('summary');
    s.addEventListener('slotchange', () => this._link.toggleAttribute('data-summary', s.assignedElements().length > 0));
    return el('div', 'summary role-body-sm', {}, s);
  }

  update(name) {
    const kind = this.enumAttr('kind', KINDS, 'catalog');
    if (!name || name === 'kind') {
      this._link.dataset.kind = kind;
      // Cada hoja tiene un slot (`sheet-left`, `sheet-right`, `sheet-front`): una imagen ahí reemplaza el dibujo.
      this._stage.replaceChildren(el('div', 'sheets', {},
        sheets(kind).map((content, i) => {
          const pos = ['left', 'right', 'front'][i];
          const s = slot(`sheet-${pos}`);
          const sheet = el('div', `sheet sheet-${pos}`, {}, content, s);
          const sync = () => { sheet.toggleAttribute('data-image', s.assignedElements().length > 0); };
          s.addEventListener('slotchange', sync);
          queueMicrotask(sync);
          return sheet;
        })));
    }
    this._link.dataset.layout = this.enumAttr('layout', ['vertical', 'horizontal'], 'vertical');
    const href = this.getAttribute('href');
    if (href) this._link.setAttribute('href', href);
    else this._link.removeAttribute('href');
    const target = this.getAttribute('target');
    if (target) {
      this._link.setAttribute('target', target);
      this._link.setAttribute('rel', 'noopener');
    } else {
      this._link.removeAttribute('target');
      this._link.removeAttribute('rel');
    }
    const a = icon(this.enumAttr('action-icon', ACTION_ICONS, 'arrow-right'));
    a?.classList.add('icon-md');
    this._arrow.replaceChildren(a ?? '');
  }
}

ChintDownloadTile.define('chint-download-tile');
