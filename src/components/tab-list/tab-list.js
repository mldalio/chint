// <chint-tab-list> · Figma: tab/list (1178:15242). Ver README.md.
// Barra de pestañas (rol tablist). Slot «tabs» con <chint-tab> o <chint-tab-choice>. Maneja la selección (clic, Enter, Espacio),
// el foco itinerante y las flechas, Inicio y Fin (activación automática). Emite change.
import { ChintElement } from '../../base/chint-element.js';
import css from './tab-list.css?inline';

// Pestañas que maneja: tab (texto con línea inferior) y tab/choice (botón con ícono).
const TAB = 'chint-tab, chint-tab-choice';

export class ChintTabList extends ChintElement {
  static styles = css;

  constructor() {
    super();
    this.attachInternals().role = 'tablist';
    this.addEventListener('click', (e) => {
      const tab = e.target.closest?.(TAB);
      if (tab && this.tabs.includes(tab)) this.select(tab);
    });
    this.addEventListener('keydown', (e) => this._onKeydown(e));
  }

  render() {
    const scroller = document.createElement('div');
    scroller.className = 'scroller';
    const track = document.createElement('div');
    track.className = 'track';
    track.setAttribute('part', 'track');
    const slot = document.createElement('slot');
    slot.name = 'tabs';
    slot.addEventListener('slotchange', () => {
      // Con tab/choice no hay línea inferior y las pestañas se separan como botones.
      this.toggleAttribute('data-chint-choice', this.tabs.some((t) => t.localName === 'chint-tab-choice'));
      this.syncTabIndex();
    });
    track.append(slot);
    scroller.append(track);
    this.shadowRoot.append(scroller);
  }

  get tabs() { return [...this.querySelectorAll(':scope > :is(chint-tab, chint-tab-choice)')]; }
  get selected() { return this.tabs.find((t) => t.active) ?? null; }
  get selectedIndex() { return this.tabs.indexOf(this.selected); }

  select(tab, { focus = false } = {}) {
    if (!tab || tab.hasAttribute('disabled')) return;
    const changed = !tab.active;
    for (const t of this.tabs) t.active = t === tab;
    this.syncTabIndex();
    if (focus) tab.focus();
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (changed) this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  syncTabIndex() {
    const enabled = this.tabs.filter((t) => !t.hasAttribute('disabled'));
    const current = enabled.find((t) => t.active) ?? enabled[0];
    for (const t of this.tabs) t.setAttribute('tabindex', t === current ? '0' : '-1');
  }

  _onKeydown(e) {
    const tab = e.target.closest?.(TAB);
    if (!tab) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.select(tab); return; }
    const enabled = this.tabs.filter((t) => !t.hasAttribute('disabled'));
    const i = enabled.indexOf(tab);
    const next = { ArrowRight: enabled[(i + 1) % enabled.length], ArrowLeft: enabled[(i - 1 + enabled.length) % enabled.length], Home: enabled[0], End: enabled.at(-1) }[e.key];
    if (next) { e.preventDefault(); this.select(next, { focus: true }); }
  }
}

ChintTabList.define('chint-tab-list');
