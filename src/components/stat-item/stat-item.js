// <chint-stat-item> · Figma: stat/item (860:309). Ver README.md.
// Dato destacado: cifra (Value) + etiqueta (Label) y, opcional, descripción (Show description).
// Style=Card: caja con fondo (cifras del hero). Style=Divider: línea a la izquierda (hitos con descripción).
// Type (card · divider). En Figma se llamaba «Style» (choca con el atributo style de HTML).
// Toma el ancho de su columna (Fill en Figma): la fila la arma la página.
import { ChintElement } from '../../base/chint-element.js';
import css from './stat-item.css?inline';

const part = (name, cls) => {
  const el = document.createElement('span');
  el.className = cls;
  el.setAttribute('part', name);
  const slot = document.createElement('slot');
  slot.name = name;
  el.append(slot);
  return el;
};

export class ChintStatItem extends ChintElement {
  static styles = css;
  static observedAttributes = ['regular-label'];

  render() {
    this._label = part('label', 'label');
    this.shadowRoot.append(
      part('value', 'value role-body-xl-strong'),
      this._label,
      part('description', 'description role-body-sm'),
    );
  }

  // regular-label (2026-12-23): la etiqueta en role/body en vez de role/body-strong (datos destacados de la ficha,
  // donde el nombre de la característica acompaña al valor y no compite con él).
  update() {
    const regular = this.hasAttribute('regular-label');
    this._label.classList.toggle('role-body', regular);
    this._label.classList.toggle('role-body-strong', !regular);
  }
}

ChintStatItem.define('chint-stat-item');
