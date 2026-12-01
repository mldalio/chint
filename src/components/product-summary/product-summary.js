// <chint-product-summary> · Figma: product/summary (1315:4993). Ver README.md.
// Encabezado de la ficha: migas de pan, foto y datos principales (categoría, nombre, resumen), variantes y acciones.
// El nombre es el <h1> que imprime el template del CMS (slot "title"); el resto llega por slots desde la página.
// Size (Desktop · Desktop XL · Tablet · Mobile) no es atributo: dos columnas desde 1024, foto arriba por debajo.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './product-summary.css?inline';

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...children);
  return n;
};

export class ChintProductSummary extends ChintElement {
  static styles = `${iconStyles}\n${css}`;

  render() {
    const s = (this._slots = {});
    for (const name of ['breadcrumbs', 'image', 'category', 'title', 'summary', 'variants', 'actions']) {
      s[name] = el('slot', { name });
      s[name].addEventListener('slotchange', () => this.update());
    }
    this._placeholder = icon('placeholder-image');
    this._placeholder.setAttribute('class', 'icon placeholder');
    const media = (this._media = el('div', { class: 'media', part: 'media' }, s.image, this._placeholder));

    this._category = el('div', { class: 'category role-body' }, s.category);
    this._summary = el('div', { class: 'summary role-body-lg' }, s.summary);
    const heading = el('div', { class: 'heading' }, this._category, el('div', { class: 'title' }, s.title), this._summary);
    this._variants = el('div', { class: 'variants' }, s.variants);
    this._actions = el('div', { class: 'actions' }, s.actions);
    this._dividers = [el('hr', { class: 'divider' }), el('hr', { class: 'divider' })];
    const info = el('div', { class: 'info' }, heading, this._dividers[0], this._variants, this._dividers[1], this._actions);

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
    // Sin variantes (producto sin variantes o accesorio) no queda un divisor de más.
    const variants = has('variants');
    const actions = has('actions');
    this._variants.hidden = !variants;
    this._actions.hidden = !actions;
    this._dividers[0].hidden = !(variants || actions);
    this._dividers[1].hidden = !(variants && actions);
  }
}

ChintProductSummary.define('chint-product-summary');
