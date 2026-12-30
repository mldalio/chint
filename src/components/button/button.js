// <chint-button> · Figma: button (414:908). Ver README.md.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import { actionElement, syncActionAttributes, actionAttributes } from '../../base/action-element.js';
import css from './button.css?inline';

const TYPES = ['primary', 'secondary', 'tertiary'];
const SIZES = ['sm', 'md', 'lg'];

// Estilo role/* del texto según tamaño (Figma, State=Default de cada tamaño).
const LABEL_ROLE = { sm: 'role-label-lg-strong', md: 'role-body-sm-strong', lg: 'role-body-strong' };

export class ChintButton extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static delegatesFocus = true;
  static observedAttributes = ['type', 'tone', 'size', 'show-left-icon', 'left-icon', 'show-right-icon', 'right-icon', 'show-counter', 'loading', ...actionAttributes];

  render() {
    this._label = document.createElement('span');
    this._label.className = 'label';
    this._label.append(document.createElement('slot'));
    this._label.firstChild.addEventListener('slotchange', () => this._syncText());
    this._left = document.createElement('span');
    this._left.className = 'icon-wrap';
    this._right = document.createElement('span');
    this._right.className = 'icon-wrap';
    // loading: gira a la izquierda del texto. Sigue enfocable (no es disabled) y no responde al clic.
    this._spinner = document.createElement('span');
    this._spinner.className = 'icon-wrap spinner';
    this.addEventListener('click', (e) => {
      if (this.hasAttribute('loading')) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    // Counter (Figma «Show counter» + «Counter», en Size=sm y md): cantidad junto al ícono, p. ej. filtros aplicados.
    this._counter = document.createElement('span');
    this._counter.className = 'counter role-label-strong';
    this._counter.append(Object.assign(document.createElement('slot'), { name: 'counter' }));
  }

  update() {
    const type = this.enumAttr('type', TYPES, 'primary');
    // Tertiary solo existe en md y lg (descripción de Figma).
    let size = this.enumAttr('size', SIZES, 'md');
    if (type === 'tertiary' && size === 'sm') size = 'md';

    // <a> si navega, <button> si ejecuta una acción (src/base/action-element.js).
    const el = (this._el = actionElement(this, this._el, [this._spinner, this._left, this._counter, this._label, this._right]));
    syncActionAttributes(this, el);
    el.dataset.type = type;
    el.dataset.size = size;
    el.dataset.tone = this.getAttribute('tone') === 'on-dark' ? 'on-dark' : 'default';

    this._label.className = `label ${LABEL_ROLE[size]}`;
    // Ícono: 16 (icon/sm) en sm y md, y en todo Tertiary; 20 (icon/md) en lg.
    const iconSize = size === 'lg' && type !== 'tertiary' ? 'icon-md' : 'icon-sm';
    const loading = this.hasAttribute('loading');
    this._setIcon(this._spinner, loading, 'loader-circle', iconSize);
    if (loading) el.setAttribute('aria-busy', 'true');
    else el.removeAttribute('aria-busy');
    this._setIcon(this._left, this.hasAttribute('show-left-icon'), this.getAttribute('left-icon') || 'funnel', iconSize);
    this._setIcon(this._right, this.hasAttribute('show-right-icon'), this.getAttribute('right-icon') || 'arrow-right', iconSize);
    // El contador existe solo en Size=sm (Figma); en md y lg no se muestra.
    this._counter.hidden = !(this.hasAttribute('show-counter') && (size === 'sm' || size === 'md'));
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
