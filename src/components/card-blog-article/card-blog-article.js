// <chint-card-blog-article> · Figma: card/blog-article (1246:3622). Ver README.md.
// Card de publicación del blog: imagen (o miniatura de video con play), categoría + tipo, título, fecha/duración y
// hasta 3 productos relacionados como links. Toda la card lleva a la publicación: el link está en el título y se
// estira sobre la card; los productos relacionados quedan por encima con sus propios links (no hay links anidados).
// Type (video · article) y Size (default · featured) son props de Figma.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './card-blog-article.css?inline';

const TYPES = ['video', 'article'];
const SIZES = ['default', 'featured'];

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...children);
  return n;
};
const slot = (name) => el('slot', name ? { name } : {});

export class ChintCardBlogArticle extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['type', 'size', 'href', 'show-products'];

  render() {
    // Media: imagen por slot; en video, el play es decorativo (la duración va en el texto de Meta).
    this._imageSlot = slot('image');
    this._play = icon('play-badge');
    this._play.setAttribute('class', 'icon play');
    const media = el('div', { class: 'media', part: 'media' }, this._imageSlot, this._play);

    // Categoría + tipo (Tags) y, en Featured, Meta a la derecha (Meta row).
    this._category = el('span', { class: 'category role-label' }, slot('category'));
    this._typeLabel = el('span', { class: 'type role-label' }, slot('type-label'));
    const tags = el('div', { class: 'tags' }, this._category, this._typeLabel);
    this._metaSlot = slot('meta');
    this._meta = el('span', { class: 'meta role-label' }, this._metaSlot);
    this._metaRow = el('div', { class: 'meta-row' }, tags);

    // Título: link a la publicación (el h3 llega por slot desde el HTML de la página).
    this._link = el('a', { class: 'link', part: 'link' }, slot('title'));
    this._title = el('div', { class: 'title' }, this._link);
    this._text = el('div', { class: 'text' }, this._title);
    const header = el('div', { class: 'header' }, this._metaRow, this._text);

    // Productos relacionados: etiqueta y links (<a slot="products">).
    this._productsSlot = slot('products');
    this._productsLabel = el('span', { class: 'products-label role-label-strong' }, slot('products-label'));
    this._products = el('div', { class: 'products' }, this._productsLabel, el('div', { class: 'product-links role-label-lg' }, this._productsSlot));

    const content = el('div', { class: 'content' }, header, this._products);
    this._card = el('article', { class: 'card', part: 'card' }, media, content);
    this.shadowRoot.append(this._card);
    for (const s of [this._imageSlot, this._productsSlot, this._metaSlot]) s.addEventListener('slotchange', () => this.update());
  }

  update() {
    const type = this.enumAttr('type', TYPES, 'video');
    const size = this.enumAttr('size', SIZES, 'default');
    this._card.dataset.type = type;
    this._card.dataset.size = size;
    this._play.style.display = type === 'video' ? '' : 'none';
    // Título: role/body-lg (Default) · role/heading-3 (Featured).
    this._title.className = `title ${size === 'featured' ? 'role-heading-3' : 'role-body-lg'}`;
    // Meta: debajo del título (Default) o a la derecha de las etiquetas (Featured).
    // Solo se mueve si cambia de lugar: mover el slot dispara slotchange (y otro update).
    const metaParent = size === 'featured' ? this._metaRow : this._text;
    if (this._meta.parentNode !== metaParent) metaParent.append(this._meta);
    const href = this.getAttribute('href');
    if (href) this._link.setAttribute('href', href);
    else this._link.removeAttribute('href');
    const has = (s) => s.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || n.textContent.trim());
    this._meta.hidden = !has(this._metaSlot);
    this._products.hidden = !(this.hasAttribute('show-products') && has(this._productsSlot));
    this._card.toggleAttribute('data-image', has(this._imageSlot));
  }
}

ChintCardBlogArticle.define('chint-card-blog-article');
