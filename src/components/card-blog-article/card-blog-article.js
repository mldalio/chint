// <chint-card-blog-article> · Figma: card/blog-article (1246:3622). Ver README.md.
// Card de publicación del blog: imagen (o miniatura de video con play),
// categoría + tipo, título y fecha/duración. Toda la card lleva a la publicación: el link está en el título y se
// estira sobre la card. Los productos relacionados no van acá: se muestran dentro del artículo.
// Type (video · article) y Size (default · featured) son props de Figma.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './card-blog-article.css?inline';

const TYPES = ['video', 'article'];
const SIZES = ['default', 'featured'];
const LAYOUTS = ['vertical', 'horizontal'];

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...children);
  return n;
};
// Códigos de producto («NXR-25»): el guion no puede partirlos en dos renglones. El título llega por slot desde el CMS,
// así que cada código se envuelve en un <span> con white-space: nowrap (el texto no cambia).
const CODE = /[A-Z]{2,}\d*-\d[\w-]*/g;
const keepCodes = (title) => {
  for (const node of [...title.childNodes]) {
    if (node.nodeType !== 3 || node.data.search(CODE) < 0) continue;
    const parts = [];
    let last = 0;
    for (const m of node.data.matchAll(CODE)) {
      parts.push(node.data.slice(last, m.index), el('span', { style: 'white-space: nowrap' }, m[0]));
      last = m.index + m[0].length;
    }
    node.replaceWith(...parts, node.data.slice(last));
  }
};
const slot = (name) => el('slot', name ? { name } : {});

export class ChintCardBlogArticle extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['type', 'size', 'layout', 'href'];

  render() {
    // Media: imagen por slot; en video, el play es decorativo (la duración va en el texto de Meta).
    this._imageSlot = slot('image');
    this._play = icon('play-badge');
    this._play.setAttribute('class', 'icon play');
    const media = el('div', { class: 'media', part: 'media' }, this._imageSlot, this._play);

    // Categoría + tipo (Tags) y, en Featured, Meta a la derecha (Meta row).
    const categorySlot = slot('category');
    this._category = el('span', { class: 'category role-label-strong' }, categorySlot);
    // Sin categoría no queda una píldora vacía (SD-15).
    const syncCategory = () => { this._category.hidden = !categorySlot.assignedNodes().some((n) => n.textContent.trim()); };
    categorySlot.addEventListener('slotchange', syncCategory);
    syncCategory();
    this._typeLabel = el('span', { class: 'type role-label-strong' }, slot('type-label'));
    const tags = el('div', { class: 'tags' }, this._category, this._typeLabel);
    this._metaSlot = slot('meta');
    this._meta = el('span', { class: 'meta role-label-lg' }, this._metaSlot);
    this._metaRow = el('div', { class: 'meta-row' }, tags);

    // Título: link a la publicación (el h3 llega por slot desde el HTML de la página).
    const titleSlot = slot('title');
    titleSlot.addEventListener('slotchange', () => titleSlot.assignedElements().forEach(keepCodes));
    this._link = el('a', { class: 'link', part: 'link' }, titleSlot);
    this._title = el('div', { class: 'title' }, this._link);
    // Meta (fecha y duración o lectura): siempre debajo del título, en los dos tamaños.
    this._text = el('div', { class: 'text' }, this._title, this._meta);
    const header = el('div', { class: 'header' }, this._metaRow, this._text);


    const content = el('div', { class: 'content' }, header);
    this._card = el('article', { class: 'card', part: 'card' }, media, content);
    this.shadowRoot.append(this._card);
    for (const s of [this._imageSlot, this._metaSlot]) s.addEventListener('slotchange', () => this.update());
  }

  update() {
    const type = this.enumAttr('type', TYPES, 'video');
    const size = this.enumAttr('size', SIZES, 'default');
    this._card.dataset.type = type;
    this._card.dataset.size = size;
    // Horizontal (2026-12-30, sin Figma): fila de la vista Lista de 08 Blog.
    this._card.dataset.layout = this.enumAttr('layout', LAYOUTS, 'vertical');
    this._play.style.display = type === 'video' ? '' : 'none';
    // Título en bold y del mismo tamaño en los dos tamaños: role/body-lg-strong-tight (18/24).
    this._title.className = 'title role-body-lg-strong-tight';
    const href = this.getAttribute('href');
    if (href) this._link.setAttribute('href', href);
    else this._link.removeAttribute('href');
    const has = (s) => s.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || n.textContent.trim());
    this._meta.hidden = !has(this._metaSlot);
    this._card.toggleAttribute('data-image', has(this._imageSlot));
  }
}

ChintCardBlogArticle.define('chint-card-blog-article');
