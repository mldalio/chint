// <chint-filter-drawer> · Figma: filter/drawer (1295:4108). Ver README.md.
// Panel de filtros para Tablet y Mobile. Es un <dialog> abierto con showModal() (top layer, foco
// atrapado, Esc cierra). Mobile: bottom sheet anclado abajo con handle. Tablet y más: panel lateral derecho a todo
// el alto. Detrás, scrim color/bg/inverse a opacity/scrim.
// Body: <chint-filter-panel> sin encabezado, con los grupos del slot groups (en Figma, filter/group Type=Box).
// Footer fijo: «Borrar filtros» (button Tertiary, destilda todo, chint:clear) y «Ver N resultados» (chint:apply y cierra).
import { ChintElement } from '../../base/chint-element.js';
import { guardScroll } from '../../base/scroll-guard.js';
import '../button/button.js';
import '../button-icon/button-icon.js';
import '../filter-panel/filter-panel.js';
import css from './filter-drawer.css?inline';

const el = (tag, cls, part) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (part) n.setAttribute('part', part);
  return n;
};
const slot = (name, assignTo) => {
  const s = document.createElement('slot');
  if (name) s.name = name;
  if (assignTo) s.slot = assignTo;
  return s;
};

export class ChintFilterDrawer extends ChintElement {
  static styles = css;
  static observedAttributes = ['open', 'show-footer'];

  render() {
    const dialog = (this._dialog = el('dialog', 'drawer', 'dialog'));
    dialog.setAttribute('aria-labelledby', 'title');

    // Handle del bottom sheet (decorativo; solo en Mobile).
    const handle = el('span', 'handle');
    handle.setAttribute('aria-hidden', 'true');
    const top = el('div', 'top-bar', 'top-bar');
    const title = el('span', 'title role-body-xl-strong', 'title');
    title.id = 'title';
    title.append(slot('title'));
    const close = el('chint-button-icon', 'close', 'close');
    close.setAttribute('type', 'tertiary');
    close.setAttribute('size', 'md');
    close.setAttribute('icon', 'x');
    close.setAttribute('aria-label', 'Cerrar');
    close.addEventListener('click', () => this.close());
    top.append(title, close);

    const body = el('div', 'body', 'body');
    const panel = (this.panel = el('chint-filter-panel', 'panel', 'panel'));
    panel.append(slot('groups', 'groups'));
    body.append(panel);

    const footer = (this._footer = el('div', 'footer', 'footer'));
    const clear = el('chint-button', 'clear', 'clear');
    clear.setAttribute('type', 'tertiary');
    clear.setAttribute('size', 'md');
    clear.append(slot('clear-label'));
    clear.addEventListener('click', () => panel.clear());
    const apply = el('chint-button', 'apply', 'apply');
    apply.setAttribute('type', 'primary');
    apply.setAttribute('size', 'md');
    apply.append(slot('apply-label'));
    apply.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('chint:apply', { bubbles: true, composed: true }));
      this.close();
    });
    footer.append(clear, apply);

    dialog.append(handle, top, body, footer);
    this.shadowRoot.append(dialog);
    guardScroll(dialog);

    // Cierre con Esc o desde close(): el atributo open sigue al <dialog>.
    dialog.addEventListener('close', () => {
      this.removeAttribute('open');
      this.dispatchEvent(new CustomEvent('toggle', { detail: { open: false } }));
    });
    // Clic en el fondo (fuera del panel): el target es el propio <dialog>. También lo es la franja junto al handle,
    // que es parte del panel: se decide por las coordenadas, para no descartar el borrador al tocar ahí (SD-16).
    dialog.addEventListener('click', (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) this.close();
    });
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }

  show() { this.open = true; }
  close() { this.open = false; }

  update() {
    // Show footer (Figma, activado por defecto): sin pie, el drawer es de navegación (bottom sheet de subfamilias).
    this._footer.hidden = !this.hasAttribute('show-footer');
    const d = this._dialog;
    if (this.open && !d.open && this.isConnected) {
      d.showModal();
      this.dispatchEvent(new CustomEvent('toggle', { detail: { open: true } }));
    } else if (!this.open && d.open) {
      d.close();
    }
  }
}

ChintFilterDrawer.define('chint-filter-drawer');
