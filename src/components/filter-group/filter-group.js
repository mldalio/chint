// <chint-filter-group> · Figma: filter/group (1174:3446). Ver README.md.
// Grupo de filtros: <chint-filter-group-header> (disparador) y el slot "options" con <chint-filter-option>.
// En Figma, para cerrarlo se pone el encabezado en Collapsed y se apaga Show options: en código las dos
// cosas son un solo atributo, open. Show divider: línea debajo del grupo (apagarla en el último).
// Type: divider (por defecto, dentro de filter/panel) o box (cada grupo en su caja, como la columna de filtros
// de 04 Productos y el panel de filtros en Mobile).
import { ChintElement } from '../../base/chint-element.js';
import { disclosure } from '../../base/disclosure.js';
import '../filter-group-header/filter-group-header.js';
import css from './filter-group.css?inline';

export class ChintFilterGroup extends ChintElement {
  static styles = css;
  static observedAttributes = ['open', 'show-divider', 'type'];

  render() {
    const header = (this._header = document.createElement('chint-filter-group-header'));
    header.setAttribute('part', 'header');
    const titleSlot = (this._titleSlot = document.createElement('slot'));
    titleSlot.name = 'title';
    header.append(titleSlot);

    const options = (this._options = document.createElement('div'));
    options.className = 'options';
    options.setAttribute('part', 'options');
    const optionsSlot = (this._optionsSlot = document.createElement('slot'));
    optionsSlot.name = 'options';
    options.append(optionsSlot);

    const divider = (this._divider = document.createElement('span'));
    divider.className = 'divider';
    this.shadowRoot.append(header, options, divider);

    // El header arma su <button> al conectarse: se conecta acá mismo, al agregarlo al Shadow DOM.
    this._disclosure = disclosure(header.trigger, options, (open) => {
      this.open = open;
      this.dispatchEvent(new CustomEvent('toggle', { detail: { open } }));
    });
    titleSlot.addEventListener('slotchange', () => this.update());
    optionsSlot.addEventListener('slotchange', () => this.update());
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }

  update() {
    const open = this.open;
    this._header.open = open;
    this._disclosure.set(open);
    // Type=Box: cada grupo en su caja, sin divisor.
    const box = this.enumAttr('type', ['divider', 'box'], 'divider') === 'box';
    this._divider.hidden = box || !this.hasAttribute('show-divider');

    // Las opciones forman un grupo con nombre (el título): radiogroup si son de selección única.
    const title = this._titleSlot.assignedNodes({ flatten: true }).map((n) => n.textContent).join('').trim();
    const opts = this._optionsSlot.assignedElements({ flatten: true });
    const single = opts.length > 0 && opts.every((o) => o.single);
    // Opciones que son links (None con href): lista de navegación.
    const links = opts.length > 0 && opts.every((o) => o.passive);
    if (links) for (const o of opts) if (!o.hasAttribute('role')) o.setAttribute('role', 'listitem');
    this._options.setAttribute('role', links ? 'list' : single ? 'radiogroup' : 'group');
    if (title) this._options.setAttribute('aria-label', title);
    else this._options.removeAttribute('aria-label');
  }
}

ChintFilterGroup.define('chint-filter-group');
