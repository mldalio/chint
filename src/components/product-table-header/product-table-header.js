// <chint-product-table-header> · Figma: product/table-header (757:149). Ver README.md.
// Encabezado de grupo en la tabla de especificaciones (Generales, Eléctricas…). El título llega por slot:
// si es un encabezado de la página (h2–h4), la página escribe la etiqueta; el componente solo lo estiliza.
import { ChintElement } from '../../base/chint-element.js';
import css from './product-table-header.css?inline';

export class ChintProductTableHeader extends ChintElement {
  static styles = css;

  render() {
    const title = document.createElement('div');
    title.className = 'title role-body-lg';
    title.setAttribute('part', 'title');
    title.append(document.createElement('slot'));
    this.shadowRoot.append(title);
  }
}

ChintProductTableHeader.define('chint-product-table-header');
