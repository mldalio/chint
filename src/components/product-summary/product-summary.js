// <chint-product-summary> · Figma: product/summary (1315:4993). Ver README.md.
// Encabezado de la ficha: migas de pan, foto y datos principales (categoría, nombre, resumen), variantes y acciones.
// El nombre es el <h1> que imprime el template del CMS (slot "title"); el resto llega por slots desde la página.
// Size (Desktop · Desktop XL · Tablet · Mobile) no es atributo: dos columnas desde 1024, foto arriba por debajo.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../text-eyebrow/text-eyebrow.js';
import css from './product-summary.css?inline';

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...children);
  return n;
};

export class ChintProductSummary extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['show-copy-code', 'show-code-info'];

  render() {
    const s = (this._slots = {});
    for (const name of ['breadcrumbs', 'image', 'category', 'title', 'summary', 'highlights-title', 'highlights', 'variants', 'actions']) {
      s[name] = el('slot', { name });
      s[name].addEventListener('slotchange', () => this.update());
    }
    this._placeholder = icon('placeholder-image');
    this._placeholder.setAttribute('class', 'icon placeholder');
    const media = (this._media = el('div', { class: 'media', part: 'media' }, s.image, this._placeholder));

    // Categoría como text/eyebrow (role/label-strong, mayúsculas por estilo, text/brand; 2026-12-28, antes role/body).
    this._category = el('chint-text-eyebrow', { class: 'category' }, s.category);
    this._summary = el('div', { class: 'summary role-body-lg' }, s.summary);
    // Copiar código (show-copy-code): botón chico junto al nombre, que en la ficha es el código del producto.
    const copy = (this._copy = el('button', { type: 'button', class: 'copy', 'aria-label': 'Copiar código' }));
    const done = icon('check');
    done.setAttribute('class', 'icon icon-sm done');
    const copyIcon = icon('copy');
    copyIcon.setAttribute('class', 'icon icon-sm');
    copy.append(copyIcon, done);
    copy.addEventListener('click', () => this._copyCode());
    // «Cómo leer el código» (show-code-info): emite chint:code-info y la página abre <chint-code-guide> (2026-12-22).
    // 2026-12-23: link de texto debajo del nombre en vez del ícono ⓘ junto al h1, que no se entendía.
    const infoBtn = (this._info = el('button', { type: 'button', class: 'code-info role-body-sm', 'aria-haspopup': 'dialog' }));
    const infoIcon = icon('info');
    infoIcon.setAttribute('class', 'icon icon-sm');
    infoBtn.append(infoIcon, 'Cómo leer el código');
    infoBtn.addEventListener('click', () => this.dispatchEvent(new CustomEvent('chint:code-info', { bubbles: true, composed: true, detail: { button: infoBtn } })));
    this._status = el('span', { class: 'sr-only', role: 'status' });
    const heading = el('div', { class: 'heading' }, this._category, el('div', { class: 'title' }, s.title, copy, this._status), infoBtn, this._summary);
    // Datos destacados (2026-12-23), debajo de las variantes: título (slot highlights-title, el h2 de la
    // página) y <chint-stat-item> con los 3 primeros atributos (slot highlights).
    this._highlightsTitle = el('div', { class: 'highlights-title role-body-strong' }, s['highlights-title']);
    this._highlights = el('div', { class: 'highlights-block' }, this._highlightsTitle, el('div', { class: 'highlights' }, s.highlights));
    this._variants = el('div', { class: 'variants' }, s.variants);
    this._actions = el('div', { class: 'actions' }, s.actions);
    this._dividers = [el('hr', { class: 'divider' }), el('hr', { class: 'divider' })];
    const info = el('div', { class: 'info' }, heading, this._dividers[0], this._variants, this._highlights, this._dividers[1], this._actions);

    this._crumbs = el('div', { class: 'crumbs' }, s.breadcrumbs);
    const content = el('div', { class: 'content' }, media, info);
    this.shadowRoot.append(el('div', { class: 'inner' }, this._crumbs, content));
  }

  update() {
    const has = (name) => this._slots[name].assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || n.textContent.trim());
    this._placeholder.style.display = has('image') ? 'none' : '';
    this._media.classList.toggle('empty', !has('image'));
    this._crumbs.hidden = !has('breadcrumbs');
    this._category.hidden = !has('category');
    this._summary.hidden = !has('summary');
    const highlights = has('highlights');
    this._highlights.hidden = !highlights;
    this._highlightsTitle.hidden = !has('highlights-title');
    this._copy.hidden = !this.hasAttribute('show-copy-code') || !has('title');
    this._info.hidden = !this.hasAttribute('show-code-info') || !has('title');
    // Sin variantes ni datos destacados (producto sin variantes o accesorio) no queda un divisor de más.
    const variants = has('variants');
    const actions = has('actions');
    const middle = variants || highlights;
    this._variants.hidden = !variants;
    this._actions.hidden = !actions;
    this._dividers[0].hidden = !(middle || actions);
    this._dividers[1].hidden = !(middle && actions);
  }
}

ChintProductSummary.prototype._copyCode = async function () {
  const text = this._slots.title.assignedNodes({ flatten: true }).map((n) => n.textContent).join('').trim();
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
};

ChintProductSummary.define('chint-product-summary');
