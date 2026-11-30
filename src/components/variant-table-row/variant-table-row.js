// <chint-variant-table-row> · Figma: variant/table-row (1192:4151). Ver README.md.
// Fila de la tabla «Todas las variantes» de la ficha: radio, código y hasta 4 atributos.
// Type=Row: toda la fila es un radio (form-associated, grupo por name); elegirla carga esa variante.
// Type=Header: fila de títulos, solo visual (aria-hidden): cada fila ya se nombra con su contenido.
import { ChintRadioControl } from '../../base/radio-control.js';
import '../control-radio/control-radio.js';
import css from './variant-table-row.css?inline';

const TYPES = ['header', 'row'];
const CELLS = ['code', 'attr-1', 'attr-2', 'attr-3', 'attr-4'];

export class ChintVariantTableRow extends ChintRadioControl {
  static styles = css;
  static observedAttributes = [...ChintRadioControl.observedAttributes, 'type', 'show-attr-3', 'show-attr-4'];

  render() {
    const select = (this._select = document.createElement('span'));
    select.className = 'cell select';
    const radio = (this._radio = document.createElement('chint-control-radio'));
    radio.inert = true;
    radio.setAttribute('aria-hidden', 'true');
    select.append(radio);
    this._cells = {};
    for (const name of CELLS) {
      const cell = document.createElement('span');
      cell.className = `cell ${name === 'code' ? 'code' : 'attr'}`;
      cell.setAttribute('part', name);
      const slot = document.createElement('slot');
      slot.name = name;
      cell.append(slot);
      this._cells[name] = cell;
    }
    this.shadowRoot.append(select, ...Object.values(this._cells));
  }

  get type() { return this.enumAttr('type', TYPES, 'header'); }
  get isRadio() { return this.type === 'row'; }

  activate() { if (this.isRadio) super.activate(); }

  update(name) {
    const row = this.isRadio;
    this.dataset.chintType = this.type;
    this.internals.role = row ? 'radio' : null;
    if (row) this.removeAttribute('aria-hidden');
    else this.setAttribute('aria-hidden', 'true');
    this._radio.hidden = !row;
    this._radio.toggleAttribute('checked', row && this.checked);

    // Header: textos de título (role/body-sm-strong); Row: código en negrita y atributos regulares.
    this._cells.code.className = 'cell code role-body-sm-strong';
    for (const n of ['attr-1', 'attr-2', 'attr-3', 'attr-4']) this._cells[n].className = `cell attr ${row ? 'role-body-sm' : 'role-body-sm-strong'}`;
    this._cells['attr-3'].hidden = !this.hasAttribute('show-attr-3');
    this._cells['attr-4'].hidden = !this.hasAttribute('show-attr-4');

    super.update(name);
    if (!row) this.internals.setFormValue(null);
  }
}

ChintVariantTableRow.define('chint-variant-table-row');
