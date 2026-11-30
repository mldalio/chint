// <chint-footer> · Figma: footer (414:1837). Ver README.md.
// Footer global en color/bg/inverse: marca (logo On dark, descripción y teléfono), columnas de links y barra inferior.
// El contenido llega desde el HTML (indexable) y el componente lo dibuja con sus estilos:
//   <p slot="description">, <a slot="phone">, <div slot="column"> (un <p> de título y sus <a>), <p slot="bottom">.
// Un <a data-chint-icon="social-instagram"> se dibuja con su ícono (Redes).
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../logo/logo.js';
import css from './footer.css?inline';

const el = (tag, attrs = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) node.setAttribute(k, v);
  node.append(...children);
  return node;
};

let uid = 0;

export class ChintFooter extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['home-href', 'nav-label'];

  render() {
    this._uid = ++uid;
    const sources = el('div', { class: 'sources', hidden: '' });
    this._slots = Object.fromEntries(['description', 'phone', 'column', 'bottom'].map((name) => {
      const s = el('slot', { name });
      s.addEventListener('slotchange', () => this._build());
      sources.append(s);
      return [name, s];
    }));

    this._home = el('a', { class: 'home', 'aria-label': 'CHINT, inicio' }, el('chint-logo', { tone: 'on-dark' }));
    this._description = el('p', { class: 'description role-body' });
    this._phone = el('a', { class: 'phone role-body-strong' });
    const brand = el('div', { class: 'brand' }, this._home, this._description, this._phone);
    this._columns = el('nav', { class: 'columns', 'aria-label': 'Pie de página' });
    this._bottom = el('div', { class: 'bottom role-body-sm' });
    const inner = el('div', { class: 'inner' }, el('div', { class: 'main' }, brand, this._columns), this._bottom);
    this.shadowRoot.append(sources, el('footer', { class: 'footer', part: 'footer' }, inner));
    this._build();
  }

  update() {
    this._home.setAttribute('href', this.getAttribute('home-href') || '/');
    this._columns.setAttribute('aria-label', this.getAttribute('nav-label') || 'Pie de página');
  }

  _first(name) {
    return this._slots[name].assignedElements()[0];
  }

  _build() {
    // Si falta un dato, esa parte no se muestra.
    const description = this._first('description');
    this._description.textContent = description?.textContent.trim() ?? '';
    this._description.hidden = !description;

    const phone = this._first('phone');
    this._phone.hidden = !phone;
    if (phone) {
      this._phone.textContent = phone.textContent.trim();
      if (phone.getAttribute('href')) this._phone.setAttribute('href', phone.getAttribute('href'));
    }

    this._columns.replaceChildren(...this._slots.column.assignedElements().map((col, i) => {
      const titleSource = col.querySelector(':scope > :not(a)');
      const titleId = `chint-footer-${this._uid}-col-${i}`;
      const title = el('p', { class: 'title role-body-strong', id: titleId }, titleSource?.textContent.trim() ?? '');
      const list = el('ul', { class: 'links', role: 'list', 'aria-labelledby': titleSource ? titleId : null });
      for (const a of col.querySelectorAll('a')) {
        const link = el('a', { class: 'link role-body', href: a.getAttribute('href'), target: a.getAttribute('target') });
        if (a.getAttribute('target') === '_blank') link.setAttribute('rel', 'noopener');
        const name = a.dataset.chintIcon;
        const svg = name ? icon(name) : null;
        if (svg) {
          svg.setAttribute('class', 'icon icon-md');
          link.append(svg);
        }
        link.append(el('span', {}, a.textContent.trim()));
        list.append(el('li', {}, link));
      }
      return el('div', { class: 'column' }, ...(titleSource ? [title] : []), list);
    }));

    this._bottom.replaceChildren(...this._slots.bottom.assignedElements().map((p) => el('p', {}, p.textContent.trim())));
    this._bottom.hidden = !this._bottom.childElementCount;
  }
}

ChintFooter.define('chint-footer');
