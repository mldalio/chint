// <chint-control-checkbox> · Figma: control/checkbox (1174:3360). Ver README.md.
import { ChintFormControl } from '../../base/form-control.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './control-checkbox.css?inline';

export class ChintControlCheckbox extends ChintFormControl {
  static role = 'checkbox';
  static styles = `${iconStyles}\n${css}`;

  render() {
    const box = document.createElement('span');
    box.className = 'box';
    box.setAttribute('part', 'box');
    const check = icon('check');
    check.setAttribute('class', 'icon icon-sm');
    box.append(check);
    this.shadowRoot.append(box);
  }
}

ChintControlCheckbox.define('chint-control-checkbox');
