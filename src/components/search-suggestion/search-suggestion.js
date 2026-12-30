// <chint-search-suggestion> · Figma: search/suggestion (885:479). Ver README.md.
// Ítem del autocompletado: miniatura, nombre, meta y flecha. Todo el ítem es un link a la ficha
// (no tiene Selected: elegir lleva al producto). Size md (Desktop) · sm (Mobile y Tablet).
// Loading dibuja el esqueleto mientras llegan los resultados.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './search-suggestion.css?inline';

const SIZES = ['md', 'sm'];

export class ChintSearchSuggestion extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['size', 'href', 'show-thumbnail', 'loading', 'divider'];

  render() {
    const a = (this._el = document.createElement('a'));
    a.className = 'item';
    a.setAttribute('part', 'item');

    const thumb = (this._thumb = document.createElement('span'));
    thumb.className = 'thumb';
    const imageSlot = (this._imageSlot = document.createElement('slot'));
    imageSlot.name = 'image';
    imageSlot.addEventListener('slotchange', () => this.update());
    const placeholder = (this._placeholder = icon('placeholder-image'));
    placeholder.setAttribute('class', 'icon placeholder');
    thumb.append(imageSlot, placeholder);

    const texts = document.createElement('span');
    texts.className = 'texts';
    this._name = document.createElement('span');
    this._name.className = 'name';
    this._name.append(document.createElement('slot'));
    this._meta = document.createElement('span');
    this._meta.className = 'meta role-body-sm';
    const metaSlot = document.createElement('slot');
    metaSlot.name = 'meta';
    this._meta.append(metaSlot);
    texts.append(this._name, this._meta);

    const arrow = icon('arrow-right');
    arrow.setAttribute('class', 'icon icon-md arrow');

    // Esqueleto (State=Loading): miniatura y dos barras.
    this._skeleton = document.createElement('span');
    this._skeleton.className = 'skeleton';
    this._skeleton.setAttribute('aria-hidden', 'true');
    this._skeleton.innerHTML = '<span class="thumb"></span><span class="bars"><span class="bar bar-name"></span><span class="bar bar-meta"></span></span>';

    a.append(thumb, texts, arrow);
    this.shadowRoot.append(a, this._skeleton);
  }

  update() {
    const size = this.enumAttr('size', SIZES, 'md');
    const loading = this.hasAttribute('loading');
    this._el.dataset.size = size;
    this._skeleton.dataset.size = size;
    // Divider (prueba 2026-12-29): fila de lista con línea inferior, como las subfamilias del mega menú.
    const divider = this.hasAttribute('divider');
    this._el.toggleAttribute('data-divider', divider);
    this._skeleton.toggleAttribute('data-divider', divider);
    this._el.hidden = loading;
    this._skeleton.hidden = !loading;
    // Nombre: role/body-xl en md, role/body en sm.
    this._name.className = `name ${divider ? 'role-body-strong' : size === 'sm' ? 'role-body' : 'role-body-xl'}`;
    if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');
    const href = this.getAttribute('href');
    if (href && !loading) this._el.setAttribute('href', href);
    else this._el.removeAttribute('href');
    this._thumb.hidden = !this.hasAttribute('show-thumbnail');
    this._skeleton.querySelector('.thumb').hidden = !this.hasAttribute('show-thumbnail');
    // Sin imagen (o si no carga), queda placeholder/image.
    const hasImage = this._imageSlot.assignedElements().length > 0;
    this._placeholder.style.display = hasImage ? 'none' : '';
  }
}

ChintSearchSuggestion.define('chint-search-suggestion');
