// <chint-button> · Figma: button (414:908). Ver README.md.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './button.css?inline';

const TYPES = ['primary', 'secondary', 'tertiary'];
const SIZES = ['sm', 'md', 'lg'];

// Estilo role/* del texto según tamaño (Figma, State=Default de cada tamaño).
const LABEL_ROLE = { sm: 'role-label-lg-strong', md: 'role-body-sm-strong', lg: 'role-body-strong' };

export class ChintButton extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['type', 'tone', 'size', 'show-left-icon', 'left-icon', 'show-right-icon', 'right-icon', 'href', 'target', 'disabled', 'aria-label'];

  render() {
    this._label = document.createElement('span');
    this._label.className = 'label';
    this._label.append(document.createElement('slot'));
    this._label.firstChild.addEventListener('slotchange', () => this._syncText());
    this._left = document.createElement('span');
    this._left.className = 'icon-wrap';
    this._right = document.createElement('span');
    this._right.className = 'icon-wrap';
  }

  /** Valor normalizado de un atributo con lista cerrada. */
  _enum(name, list, fallback) {
    const v = (this.getAttribute(name) || '').toLowerCase();
    return list.includes(v) ? v : fallback;
  }

  update() {
    const type = this._enum('type', TYPES, 'primary');
    // Tertiary solo existe en md y lg (descripción de Figma).
    let size = this._enum('size', SIZES, 'md');
    if (type === 'tertiary' && size === 'sm') size = 'md';
    const href = this.getAttribute('href');
    const disabled = this.hasAttribute('disabled');

    // <a> si navega, <button> si ejecuta una acción.
    const tag = href !== null ? 'a' : 'button';
    if (this._el?.localName !== tag) {
      this._el?.remove();
      this._el = document.createElement(tag);
      this._el.className = 'button';
      this._el.setAttribute('part', 'button');
      this._el.append(this._left, this._label, this._right);
      this.shadowRoot.append(this._el);
    }
    const el = this._el;
    el.dataset.type = type;
    el.dataset.size = size;
    el.dataset.tone = this.getAttribute('tone') === 'on-dark' ? 'on-dark' : 'default';

    if (tag === 'button') {
      el.type = 'button';
      el.disabled = disabled;
    } else {
      // Un link deshabilitado no navega: sin href y con aria-disabled.
      if (disabled) el.removeAttribute('href');
      else el.setAttribute('href', href);
      if (disabled) el.setAttribute('aria-disabled', 'true');
      else el.removeAttribute('aria-disabled');
      const target = this.getAttribute('target');
      if (target && !disabled) el.setAttribute('target', target);
      else el.removeAttribute('target');
      if (target === '_blank') el.setAttribute('rel', 'noopener');
      else el.removeAttribute('rel');
    }

    const label = this.getAttribute('aria-label');
    if (label) el.setAttribute('aria-label', label);
    else el.removeAttribute('aria-label');

    this._label.className = `label ${LABEL_ROLE[size]}`;
    // Ícono: 16 (icon/sm) en sm y md, y en todo Tertiary; 20 (icon/md) en lg.
    const iconSize = size === 'lg' && type !== 'tertiary' ? 'icon-md' : 'icon-sm';
    this._setIcon(this._left, this.hasAttribute('show-left-icon'), this.getAttribute('left-icon') || 'funnel', iconSize);
    this._setIcon(this._right, this.hasAttribute('show-right-icon'), this.getAttribute('right-icon') || 'arrow-right', iconSize);
    this._syncText();
  }

  _setIcon(wrap, show, name, sizeClass) {
    wrap.hidden = !show;
    if (!show) return;
    if (wrap.dataset.name !== name) {
      wrap.replaceChildren(...[icon(name)].filter(Boolean));
      wrap.dataset.name = name;
    }
    wrap.firstElementChild?.setAttribute('class', `icon ${sizeClass}`);
  }

  // «Show text» de Figma: el texto se muestra si el slot tiene contenido.
  _syncText() {
    const slot = this._label.firstChild;
    const hasText = slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || n.textContent.trim());
    this._label.hidden = !hasText;
  }
}

ChintButton.define('chint-button');
