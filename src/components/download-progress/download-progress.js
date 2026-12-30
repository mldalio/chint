// <chint-download-progress> · Sin nodo en Figma (pedido del 2026-12-30). Ver README.md.
// Aviso de una descarga que tarda (el ZIP de 05 Descargas): qué se baja, cuánto falta y cómo cancelar. No bloquea la
// página: la persona puede seguir buscando mientras se arma. La página lo ubica y maneja la descarga; acá solo se ve.
// state: working (Cancelar) · done (Guardar de nuevo) · canceled (Reanudar) · error (Reintentar).
import { ChintElement } from '../../base/chint-element.js';
import '../button/button.js';
import '../button-icon/button-icon.js';
import css from './download-progress.css?inline';

const STATES = ['working', 'done', 'canceled', 'error'];
/** Terminada o cancelada, se cierra sola; espera si el mouse está encima o si se la está usando con teclado. */
const HIDE_DELAY = 8000;

const fmt = new Intl.NumberFormat('es-AR');
const files = (n) => `${fmt.format(n)} ${n === 1 ? 'archivo' : 'archivos'}`;
const T = {
  region: 'Descarga en curso',
  close: 'Cerrar aviso de descarga',
  status: {
    working: (v, m) => (!v ? `Reuniendo los datos de ${files(m)}…` : v >= m ? 'Armando el ZIP…' : `Preparando ${fmt.format(v)} de ${files(m)}…`),
    done: (v, m) => `Listo: ZIP con ${files(m)}.`,
    canceled: (v, m) => v >= m ? 'Cancelada.' : `Cancelada en ${fmt.format(v)} de ${files(m)}.`,
    error: (v, m) => v >= m ? 'No se pudo armar el ZIP.' : `No se pudo completar: quedó en ${fmt.format(v)} de ${files(m)}.`,
  },
  action: { working: 'Cancelar', done: 'Guardar de nuevo', canceled: 'Reanudar', error: 'Reintentar' },
};
/** Evento que emite el botón en cada estado. */
const EVENTS = { working: 'chint:cancel', done: 'chint:save', canceled: 'chint:retry', error: 'chint:retry' };

const el = (tag, cls, ...children) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  n.append(...children);
  return n;
};

export class ChintDownloadProgress extends ChintElement {
  static styles = css;
  static observedAttributes = ['open', 'state', 'value', 'max'];

  render() {
    this._name = el('p', 'name role-body-strong', document.createElement('slot'));
    this._name.id = 'name';
    this._status = el('p', 'status role-body-sm');
    this._bar = el('div', 'bar', (this._fill = el('span', 'fill')));
    this._bar.setAttribute('role', 'progressbar');
    this._bar.setAttribute('aria-labelledby', 'name');
    this._action = el('chint-button', 'action');
    this._action.setAttribute('type', 'tertiary');
    this._action.setAttribute('size', 'md');
    this._action.addEventListener('click', () => this.dispatchEvent(new CustomEvent(EVENTS[this.state], { bubbles: true, composed: true })));
    this._close = el('chint-button-icon', 'close');
    for (const [k, v] of Object.entries({ type: 'tertiary', size: 'sm', icon: 'x', 'aria-label': T.close })) this._close.setAttribute(k, v);
    this._close.addEventListener('click', () => this.close());
    this._panel = el('div', 'panel', el('div', 'texts', this._name, this._status), this._close, this._bar, this._action);
    this._panel.setAttribute('role', 'region');
    this._panel.setAttribute('aria-label', T.region);
    this._panel.setAttribute('part', 'panel');
    // Región viva: siempre en la página; anuncia el comienzo y cada cambio de estado, no cada archivo.
    this._live = el('p', 'live');
    this._live.setAttribute('role', 'status');
    this.shadowRoot.append(this._panel, this._live);
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }
  get state() { return this.enumAttr('state', STATES, 'working'); }
  set state(v) { this.setAttribute('state', v); }

  /** Lleva el foco a la acción del momento (Cancelar, Reanudar…). */
  focus(options) { this._action?.focus(options); }

  close() {
    if (!this.open) return;
    const focused = Boolean(this.shadowRoot.activeElement);
    this.open = false;
    // focused: la página decide a dónde vuelve el foco.
    this.dispatchEvent(new CustomEvent('close', { detail: { focused } }));
  }

  update() {
    const open = this.open;
    const state = this.state;
    const max = Math.max(1, Number(this.getAttribute('max')) || 1);
    const value = Math.min(max, Math.max(0, Number(this.getAttribute('value')) || 0));
    this._panel.hidden = !open;
    this._panel.dataset.state = state;
    const text = T.status[state](value, max);
    this._status.textContent = text;
    this._fill.style.transform = `scaleX(${value / max})`;
    this._bar.setAttribute('aria-valuemin', '0');
    this._bar.setAttribute('aria-valuemax', String(max));
    this._bar.setAttribute('aria-valuenow', String(value));
    this._bar.setAttribute('aria-valuetext', text);
    this._action.textContent = T.action[state];
    // Mientras trabaja, la salida es Cancelar: cerrar el aviso dejaría una descarga sin control a la vista.
    this._close.hidden = state === 'working';
    const key = open ? state : '';
    if (key === this._key) return;
    this._key = key;
    this._live.textContent = open ? text : '';
    clearTimeout(this._timer);
    if (key === 'done' || key === 'canceled') this._timer = setTimeout(() => this._autoClose(), HIDE_DELAY);
  }

  _autoClose() {
    const keyboard = getComputedStyle(this).getPropertyValue('--chint-focus-ring').trim() !== '0';
    if (this.matches(':hover') || (keyboard && this.shadowRoot.activeElement)) {
      this._timer = setTimeout(() => this._autoClose(), HIDE_DELAY / 4);
      return;
    }
    this.close();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this._timer);
  }
}

ChintDownloadProgress.define('chint-download-progress');
