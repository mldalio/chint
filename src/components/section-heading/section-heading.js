// <chint-section-heading> · Figma: section/heading (642:16384). Ver README.md.
// Encabezado de sección: acento de marca (decorativo), título y enlace opcional («Ver todos ↗»).
// El título es un <h2> (o el nivel que corresponda) de la página, en el slot "title": el componente no
// crea encabezados. Breakpoint no es prop: en Mobile (menos de 768) el enlace pasa debajo del título
// y el título usa role/heading-3, con media query.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import css from './section-heading.css?inline';

export class ChintSectionHeading extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['href', 'target', 'show-link'];

  render() {
    const group = document.createElement('div');
    group.className = 'title-group';
    // accent (421:2476) · Menu=Menu2: decorativo.
    const accent = document.createElement('span');
    accent.className = 'accent';
    accent.setAttribute('aria-hidden', 'true');
    const title = document.createElement('slot');
    title.name = 'title';
    group.append(accent, title);

    const link = (this._link = document.createElement('a'));
    link.className = 'link role-label-lg-strong';
    link.setAttribute('part', 'link');
    const label = document.createElement('slot');
    label.name = 'link';
    label.textContent = 'Ver todos'; // texto por defecto de Link en Figma
    const arrow = icon('arrow-up-right'); // icon/external-link
    arrow.setAttribute('class', 'icon icon-sm');
    link.append(label, arrow);
    this.shadowRoot.append(group, link);
  }

  update() {
    const href = this.getAttribute('href');
    // Show link: se ve solo si está activado y hay destino.
    this._link.hidden = !(this.hasAttribute('show-link') && href);
    if (href) this._link.setAttribute('href', href);
    else this._link.removeAttribute('href');
    const target = this.getAttribute('target');
    if (target) this._link.setAttribute('target', target);
    else this._link.removeAttribute('target');
    if (target === '_blank') this._link.setAttribute('rel', 'noopener');
    else this._link.removeAttribute('rel');
  }
}

ChintSectionHeading.define('chint-section-heading');
