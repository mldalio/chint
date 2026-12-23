// <chint-card-product> · Figma: card/product (1291:14651). Ver README.md.
// Card de producto: imagen, pills (hasta 4 <chint-tag-feature>), nombre/código con botón «Copiar código» (y, con
// show-code-info, el código subrayado que abre «Cómo leer el código»), descripción y
// acciones «Descargas» (button Secondary, opcional) y «Ver producto» (button Primary, link a la ficha).
// Layout (desktop · mobile-1-column · mobile-2-columns) es una prop de Figma, no un breakpoint: lo elige el listado.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../button/button.js';
import css from './card-product.css?inline';

const LAYOUTS = ['desktop', 'mobile-1-column', 'mobile-2-columns'];

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...children);
  return n;
};
const slot = (name, fallback) => {
  const s = el('slot', name ? { name } : {});
  if (fallback) s.textContent = fallback;
  return s;
};

export class ChintCardProduct extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['href', 'layout', 'show-downloads', 'show-copy-code', 'show-code-info', 'hide-view'];

  render() {
    // La imagen también lleva a la ficha (2026-12-18): es lo que el usuario espera al tocar una card, y la card entera no
    // puede ser link (tiene Descargas, Copiar y el código explicable). Es un link redundante con «Ver producto»: fuera del
    // orden de tabulación y oculto a lectores de pantalla, que llegan a la ficha por ese botón.
    const media = el('a', { class: 'media', part: 'media', tabindex: '-1', 'aria-hidden': 'true' });
    this._imageSlot = slot('image');
    this._placeholder = icon('placeholder-image');
    this._placeholder.setAttribute('class', 'icon placeholder');
    media.append(this._imageSlot, this._placeholder);
    this._media = media;

    this._pillsSlot = slot('pills');
    const pills = (this._pills = el('div', { class: 'pills' }, this._pillsSlot));

    // Nombre (Código): el texto del HTML. El botón copia ese texto (descripción de icon/copy en Figma).
    this._nameSlot = slot();
    // El botón va dentro del bloque del nombre, en línea: queda pegado a la última palabra (Figma: Nombre HUG).
    const name = (this._name = el('div', { class: 'name' }, this._nameSlot));
    this._copy = el('button', { type: 'button', class: 'copy', 'aria-label': 'Copiar código' });
    const copyIcon = icon('copy');
    copyIcon.classList.add('icon-sm');
    const checkIcon = icon('check');
    checkIcon.classList.add('icon-sm', 'done');
    this._copy.append(copyIcon, checkIcon);
    this._copy.addEventListener('click', () => this._copyCode());
    // «Cómo leer el código» (opcional, show-code-info; la página lo enciende solo si el código tiene definición en
    // src/data/nomenclatura.js): el código mismo es el disparador, con subrayado punteado en azul de marca. Es un span con
    // rol de botón (no un <button>) para que fluya como texto y «Copiar» quede pegado a la última palabra.
    // Sin nodo en Figma (decisión 2026-12-17, exploración «Código explicable»).
    this._codeText = el('span', { class: 'code-text' }, this._nameSlot);
    this._codeText.addEventListener('click', (e) => { if (this._guide) this._openGuide(e); });
    this._codeText.addEventListener('keydown', (e) => {
      if (this._guide && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this._openGuide(e); }
    });
    // Copiar va en un grupo que no se parte: si no entra en el renglón, baja entero.
    name.append(this._codeText, el('span', { class: 'tools' }, this._copy));
    const code = el('div', { class: 'code' }, name);

    this._descSlot = slot('description');
    const desc = (this._desc = el('div', { class: 'description' }, this._descSlot));
    const texts = el('div', { class: 'texts' }, code, desc);
    const info = el('div', { class: 'info' }, pills, texts);
    const content = el('div', { class: 'content' }, media, info);

    this._downloads = el('chint-button', { type: 'secondary', class: 'downloads' }, slot('downloads-label', 'Descargas'));
    this._downloads.addEventListener('click', () => {
      // La página escucha este evento y abre <chint-modal-product-downloads> con los datos del producto (getProductDownloads).
      this.dispatchEvent(new CustomEvent('chint:downloads', { bubbles: true, composed: true }));
    });
    this._view = el('chint-button', { type: 'primary', class: 'view' }, slot('action-label', 'Ver producto'));
    const actions = (this._actions = el('div', { class: 'actions' }, this._downloads, this._view));

    // Aviso «Copiado» para lectores de pantalla: región siempre presente y vacía (DESIGN.md §9).
    this._status = el('span', { class: 'visually-hidden', role: 'status' });

    this.shadowRoot.append(content, actions, this._status);
    for (const s of [this._imageSlot, this._pillsSlot, this._descSlot, this._nameSlot]) s.addEventListener('slotchange', () => this.update());
  }

  update() {
    const layout = this.enumAttr('layout', LAYOUTS, 'desktop');
    // Botones: sm (40) en Desktop y Mobile · 2 columns; md (48) en Mobile · 1 column (Figma).
    const size = layout === 'mobile-1-column' ? 'md' : 'sm';
    // Textos: role/body-lg-strong + role/label-lg; Mobile · 2 columns baja a role/body-strong + role/label (Figma).
    const twoColumns = layout === 'mobile-2-columns';
    this._name.className = `name ${twoColumns ? 'role-body-strong' : 'role-body-lg-strong'}`;
    this._desc.className = `description ${twoColumns ? 'role-label' : 'role-label-lg'}`;
    this._downloads.setAttribute('size', size);
    this._view.setAttribute('size', size);
    const href = this.getAttribute('href');
    for (const a of [this._view, this._media]) {
      if (href) a.setAttribute('href', href);
      else a.removeAttribute('href');
    }
    this._downloads.hidden = !this.hasAttribute('show-downloads');
    this._copy.hidden = !this.hasAttribute('show-copy-code');
    // hide-view (pedido 2026-12-21, Destacados de 01 Home): sin «Ver producto». La imagen pasa a ser el link a la ficha.
    const hideView = this.hasAttribute('hide-view');
    this._view.hidden = hideView;
    this._actions.hidden = hideView && this._downloads.hidden;
    const name = this._nameSlot.assignedNodes({ flatten: true }).map((n) => n.textContent).join('').trim();
    if (hideView && href) {
      this._media.removeAttribute('tabindex');
      this._media.removeAttribute('aria-hidden');
      this._media.setAttribute('aria-label', name || 'Ver producto');
    } else {
      this._media.setAttribute('tabindex', '-1');
      this._media.setAttribute('aria-hidden', 'true');
      this._media.removeAttribute('aria-label');
    }
    this._updateGuide();

    const has = (s) => s.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || n.textContent.trim());
    this._placeholder.style.display = has(this._imageSlot) ? 'none' : '';
    this._pills.hidden = !has(this._pillsSlot);
    this._desc.hidden = !has(this._descSlot);
  }

  // «Cómo leer el código»: con show-code-info, el código pasa a ser un botón que abre la guía.
  _updateGuide() {
    this._guide = this.hasAttribute('show-code-info');
    this.toggleAttribute('data-guide', this._guide);
    const text = this._nameSlot.assignedNodes({ flatten: true }).map((n) => n.textContent).join('').trim();
    if (this._guide) {
      this._codeText.setAttribute('role', 'button');
      this._codeText.setAttribute('tabindex', '0');
      this._codeText.setAttribute('aria-haspopup', 'dialog');
      this._codeText.setAttribute('aria-label', `Cómo leer el código ${text}`);
    } else {
      for (const a of ['role', 'tabindex', 'aria-haspopup', 'aria-label']) this._codeText.removeAttribute(a);
    }
  }

  _openGuide(e) {
    e.stopPropagation();
    this.dispatchEvent(new CustomEvent('chint:code-info', { bubbles: true, composed: true, detail: { button: this._codeText } }));
  }

  async _copyCode() {
    const text = this._nameSlot.assignedNodes({ flatten: true }).map((n) => n.textContent).join('').trim();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    this._copy.classList.add('copied');
    this._status.textContent = 'Copiado';
    clearTimeout(this._copiedTimer);
    this._copiedTimer = setTimeout(() => {
      this._copy.classList.remove('copied');
      this._status.textContent = '';
    }, 2000);
  }
}

ChintCardProduct.define('chint-card-product');
