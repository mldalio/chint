// <chint-product-spec-row> · Figma: product/spec-row (520:139). Ver README.md.
// Fila de la tabla de especificaciones: característica (+ ícono info opcional) y valor.
// Desktop/Tablet: dos columnas; Mobile (≤ 767): apilado. Layout no es prop: media query.
// Semántica de tabla: el host es una fila (role row); la característica, su encabezado (rowheader).
// El ícono info es un <chint-tooltip> que pone la página en el slot "info" solo si hay explicación.
import { ChintElement } from '../../base/chint-element.js';
import css from './product-spec-row.css?inline';

export class ChintProductSpecRow extends ChintElement {
  static styles = css;

  constructor() {
    super();
    this.internals = this.attachInternals();
    this.internals.role = 'row';
  }

  connectedCallback() {
    // También como atributo: axe no lee ElementInternals y no reconocería la fila dentro de la tabla.
    if (!this.hasAttribute('role')) this.setAttribute('role', 'row');
    super.connectedCallback();
  }

  render() {
    const feature = document.createElement('div');
    feature.className = 'feature';
    feature.setAttribute('role', 'rowheader');
    feature.setAttribute('part', 'feature');
    const label = document.createElement('span');
    label.className = 'label role-body';
    const labelSlot = document.createElement('slot');
    labelSlot.name = 'label';
    label.append(labelSlot);
    const info = document.createElement('slot');
    info.name = 'info';
    feature.append(label, info);
    // La palabra y el ícono abren el mismo tooltip (solo con mouse).
    const tip = () => this.querySelector('chint-tooltip');
    feature.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') tip()?.show();
    });
    feature.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      const t = tip();
      if (t && !t._pinned) t.hide();
    });

    const value = document.createElement('div');
    value.className = 'value role-body-strong';
    value.setAttribute('role', 'cell');
    value.setAttribute('part', 'value');
    const valueSlot = document.createElement('slot');
    valueSlot.name = 'value';
    value.append(valueSlot);
    this.shadowRoot.append(feature, value);
  }
}

ChintProductSpecRow.define('chint-product-spec-row');
