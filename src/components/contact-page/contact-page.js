// <chint-contact-page> · Figma: 09 Contacto (331:7150), dirección D de «09 Contacto — Direcciones de diseño» (1635:4074):
// Desktop 1440 (1639:5903) y Mobile 390 (1640:4621). Campos por tipo y formulario enviado: propuesta anterior
// (1628:6050: 1628:4031, 1628:4229 y 1628:4329). Ver README.md.
//
// Rediseño 2026-12-30 (sin Figma): portada con foto, onda, migas, h1 y bajada → tarjeta de tipos (tab/choice glass)
// montada sobre la portada → tarjeta con el título, la descripción y la nota a la izquierda y el formulario a la derecha.
// navbar y footer no son parte de este componente: van en la página.
//
// Texto desde el HTML de la página (indexable): h1 (slot title), bajada (slot lead), migas, un h2 por tipo de consulta
// (slot types, con data-chint-type y el ícono de su pestaña en data-chint-icon) y su descripción (slot descriptions,
// mismo data-chint-type). Asignación manual de slots: el componente muestra solo el h2 y la descripción del tipo
// elegido. Los campos son los del sitio actual por tipo y sus textos están acá.
//
// Envío: fetch POST a `endpoint` o, sin atributo, a config.contactEndpoint (TODO equipo: webhook de n8n). Sin archivo,
// JSON (como antes); con archivo (ticket o CV), multipart/form-data. Validación en el componente y honeypot
// (AGENTS.md · Formulario). Estados: enviando, enviado y error.
import { ChintElement } from '../../base/chint-element.js';
import { pageCss } from '../../base/page.js';
import { icon, iconStyles } from '../../base/icons.js';
import { config } from '../../config.js';
import '../tab-choice/tab-choice.js';
import '../tab-list/tab-list.js';
import '../dropdown-option/dropdown-option.js';
import '../field-dropdown/field-dropdown.js';
import '../button/button.js';
import '../button-icon/button-icon.js';
import { heroCrumbs, heroCrumbsCss } from '../breadcrumbs/hero-crumbs.js';
import '../accent/accent.js';
import wave from '../downloads-page/wave.svg?raw';
import css from './contact-page.css?inline';

// Textos de interfaz. Etiquetas y opciones: las del sitio actual (con los signos de apertura corregidos).
// Placeholders, ayudas y mensajes: los de la propuesta de Figma (1628:6050). TODO (equipo): revisar los textos nuevos.
const T = {
  tabs: 'Tipo de consulta',
  select: 'Seleccione',
  submit: 'Enviar consulta',
  submitCv: 'Enviar CV',
  note: 'Todos los campos son obligatorios.',
  email: 'Revisá el email. Ejemplo: nombre@empresa.com.',
  phone: 'Revisá el teléfono. Escribí el código de área y el número.',
  fileSize: 'El archivo supera los 10\u00a0MB. Adjuntá uno más liviano.',
  fileType: (formats) => `Ese formato no está permitido. Adjuntá un archivo ${formats}.`,
  fileAction: 'Elegí un archivo',
  fileDrop: ' o arrastralo acá',
  fileRemove: 'Quitar archivo',
  check: (n) => (n === 1 ? 'Hay 1 campo para revisar.' : `Hay ${n} campos para revisar.`),
  sending: 'Enviando…',
  sentTitle: '¡Gracias! Recibimos tu consulta.',
  sentText: 'Te respondemos a la brevedad al email que nos dejaste.',
  sentCvTitle: '¡Recibimos tu CV! Muchas gracias.',
  sentCvText: 'Lo tenemos en cuenta para las próximas búsquedas.',
  again: 'Enviar otra consulta',
  againCv: 'Volver al formulario',
  failedTitle: 'No pudimos enviar tu consulta.',
  failedCvTitle: 'No pudimos enviar tu CV.',
  failedText: 'Tus datos siguen acá. Probá de nuevo en unos minutos',
  failedPhone: ' o llamanos al ',
};

// Las 24 jurisdicciones de Argentina, en orden alfabético.
const PROVINCES = [
  'Buenos Aires', 'Catamarca', 'Chaco', 'Chubut', 'Ciudad Autónoma de Buenos Aires', 'Córdoba', 'Corrientes',
  'Entre Ríos', 'Formosa', 'Jujuy', 'La Pampa', 'La Rioja', 'Mendoza', 'Misiones', 'Neuquén', 'Río Negro', 'Salta',
  'San Juan', 'San Luis', 'Santa Cruz', 'Santa Fe', 'Santiago del Estero', 'Tierra del Fuego', 'Tucumán',
];
// Áreas de «¡Trabajá con nosotros!», como en el sitio actual.
const AREAS = [
  'Administración', 'Comercio Exterior', 'Contabilidad', 'Cobranzas', 'Diseño y Marketing', 'Logística y Operarios',
  'Recursos Humanos', 'Servicio Técnico', 'Sistemas (IT)', 'Ventas', 'Otros',
];

const MAX_FILE = 10 * 1024 * 1024; // 10 MB, como en el sitio actual

// Campos. Todos obligatorios (TODO equipo: confirmar cuáles lo son).
const FIELDS = {
  nombre: { label: 'Nombre completo', required: 'Ingresá tu nombre completo.', placeholder: 'Nombre y apellido', type: 'text', autocomplete: 'name' },
  email: { label: 'Email', required: 'Ingresá tu email.', placeholder: 'nombre@empresa.com', type: 'email', autocomplete: 'email', spellcheck: 'false' },
  telefono: { label: 'Teléfono', required: 'Ingresá tu teléfono.', placeholder: 'Código de área y número', type: 'tel', autocomplete: 'tel' },
  ciudad: { label: 'Ciudad', required: 'Ingresá tu ciudad.', placeholder: 'Tu ciudad', type: 'text', autocomplete: 'address-level2' },
  provincia: { label: 'Provincia', required: 'Elegí tu provincia.', kind: 'select', options: PROVINCES },
  comercio: { label: 'Nombre del comercio donde adquiriste el producto', required: 'Ingresá el nombre del comercio.', placeholder: 'Nombre del comercio', type: 'text', autocomplete: 'off' },
  comentario: { label: 'Comentario', required: 'Escribí tu comentario.', placeholder: 'Contanos tu consulta', kind: 'textarea' },
  domicilio: { label: 'Domicilio real', required: 'Ingresá tu domicilio.', placeholder: 'Calle y número', type: 'text', autocomplete: 'street-address' },
  localidad: { label: 'Localidad', required: 'Ingresá tu localidad.', placeholder: 'Tu localidad', type: 'text', autocomplete: 'address-level2' },
  area: { label: 'Área', required: 'Elegí un área.', kind: 'select', options: AREAS },
  ticket: { label: 'Subir ticket o factura', kind: 'file', required: 'Adjuntá el ticket o la factura.', formats: 'PDF, JPG o PNG', hint: 'PDF, JPG o PNG. Máximo 10\u00a0MB.', accept: '.pdf,.jpg,.jpeg,.png' },
  cv: { label: 'Subir currículum vitae', kind: 'file', required: 'Adjuntá tu CV.', formats: 'PDF o Word', hint: 'PDF o Word. Máximo 10\u00a0MB.', accept: '.pdf,.doc,.docx' },
};

// Filas de cada tipo (data-chint-type del h2). Dos campos en una fila van lado a lado desde 768; en Mobile, apilados.
// LINE: línea que separa los datos personales del resto en los formularios largos.
const LINE = [];
const BASE = [['nombre'], ['email', 'telefono'], ['ciudad', 'provincia'], ['comentario']];
const LAYOUTS = {
  garantia: [['nombre'], ['email', 'telefono'], ['ciudad', 'provincia'], LINE, ['comercio'], ['comentario'], ['ticket']],
  trabajo: [['nombre'], ['email', 'telefono'], ['domicilio'], ['localidad', 'provincia'], LINE, ['area'], ['cv']],
};
// Placeholders que cambian según el tipo.
const PLACEHOLDERS = {
  garantia: { comentario: 'Contanos qué pasó con el producto' },
  trabajo: { email: 'nombre@correo.com' },
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Teléfono: 6 dígitos o más, con espacios, puntos, guiones, barras o paréntesis, y un interno opcional («int. 23»).
const PHONE = /^([\d\s().+/-]+?)(?:\s*(?:int|interno|ext)\.?\s*\d+)?$/i;
const isPhone = (v) => (PHONE.exec(v)?.[1].replace(/\D/g, '').length ?? 0) >= 6;

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === true) n.setAttribute(k, '');
    else if (v != null && v !== false) n.setAttribute(k, v);
  }
  n.append(...children.flat().filter((c) => c != null));
  return n;
};
const ico = (name, size) => { const s = icon(name); s?.classList.add(`icon-${size}`); return s; };
const mb = (bytes) => `${(bytes / 1024 / 1024).toLocaleString('es-AR', { maximumFractionDigits: 1 })} MB`;

export class ChintContactPage extends ChintElement {
  static styles = `${pageCss}\n${iconStyles}\n${heroCrumbsCss}\n${css}`;
  static slotAssignment = 'manual';

  render() {
    this._slots = {};
    const slot = (name) => (this._slots[name] = el('slot'));

    // ── Encabezado: banda con foto a sangre y velo color/bg/brand (Figma dirección D).

    this._tabs = el('chint-tab-list', { class: 'tabs', 'aria-label': T.tabs });
    this._tabs.addEventListener('change', () => this._onTab());

    this._controls = {};
    this._errors = {};
    this._wrappers = {};
    this._fields = el('div', { class: 'fields' });
    this._honeypot = el('input', { class: 'honeypot', type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    this._submit = el('chint-button', { class: 'submit', type: 'primary', size: 'lg' }, T.submit);
    // Región de aviso: siempre en la página y vacía; solo cambia su texto (DESIGN.md §9).
    this._noticeTitle = el('strong', { class: 'notice-title role-body-lg-strong' });
    this._noticeText = el('span', { class: 'notice-text role-body' });
    this._notice = el('p', { class: 'notice', role: 'status', 'aria-live': 'polite' }, this._noticeTitle, this._noticeText);
    // El <button> de chint-button está en su propio Shadow DOM: no envía el form por sí mismo. El submit nativo oculto
    // hace que Enter (y «Ir» en el teclado del teléfono) envíe desde cualquier campo de una línea.
    this._form = el('form', { class: 'form', novalidate: true }, this._fields, this._honeypot,
      el('button', { type: 'submit', hidden: true, tabindex: '-1' }),
      el('div', { class: 'actions' }, this._submit), this._notice);
    // Confirmación: reemplaza al formulario; el foco pasa a su título.
    this._doneTitle = el('p', { class: 'done-title role-heading-3', tabindex: '-1' });
    this._doneText = el('p', { class: 'done-text role-body' });
    this._again = el('chint-button', { type: 'secondary', size: 'md' }, T.again);
    this._again.addEventListener('click', () => { this._showForm(); this._focus(this._names[0]); });
    this._doneBox = el('div', { class: 'done', hidden: true },
      el('span', { class: 'done-icon' }, ico('circle-check', 'lg')), this._doneTitle, this._doneText, this._again);
    this._submit.addEventListener('click', () => this._form.requestSubmit());
    this._form.addEventListener('submit', (e) => { e.preventDefault(); this._send(); });
    this._form.addEventListener('input', (e) => this._revalidate(e));
    this._form.addEventListener('change', (e) => this._revalidate(e));

    // Tarjeta del formulario: a la izquierda, título (con accent), descripción y nota; a la derecha, el formulario. Por
    // debajo de 1024 el texto va arriba.
    this._note = el('p', { class: 'note role-body-sm' }, T.note);
    this._panel = el('div', { class: 'panel', role: 'tabpanel' },
      el('div', { class: 'aside' }, el('div', { class: 'heading' },
        el('div', { class: 'title' }, el('chint-accent', { menu: 'menu2', 'aria-hidden': 'true' }), slot('types')), slot('descriptions'), this._note)),
      el('div', { class: 'main' }, this._form, this._doneBox));

    const sheet = el('div', { class: 'sheet' }, el('div', { class: 'choices' }, this._tabs), this._panel);
    // Portada como 05 Descargas y 07 Nosotros: onda de marca y, desde 1024, debajo del navbar en cápsula (overlay).
    const waveEl = el('div', { class: 'wave', 'aria-hidden': 'true' });
    waveEl.innerHTML = wave;
    const hero = el('section', { class: 'hero', 'data-under-navbar': Boolean(document.querySelector('chint-navbar[overlay]')) },
      el('div', { class: 'hero-bg' }, slot('hero-image')), waveEl,
      heroCrumbs('Contacto'),
      el('div', { class: 'hero-copy' }, slot('title'), slot('lead')));
    // tab/choice Layout: Horizontal desde 1024; Vertical (ícono arriba) por debajo.
    this._narrow = window.matchMedia('(max-width: 1023px)');
    this._narrow.addEventListener('change', () => this._setTabLayout());
    this.shadowRoot.append(hero, sheet);

    // Los textos pueden llegar o cambiar después (Webflow o JS de la página).
    new MutationObserver(() => this._sync()).observe(this, { childList: true, subtree: true, characterData: true });
  }

  update() { this._sync(); }

  _bySlot(name) { return [...this.children].filter((n) => n.slot === name); }

  // ── Tipos de consulta ─────────────────────────────
  get types() { return this._bySlot('types'); }

  _typeId(h, i) { return h.dataset.chintType || `tipo-${i + 1}`; }

  _sync() {
    for (const name of ['hero-image', 'title', 'lead']) this._slots[name].assign(...this._bySlot(name));
    const types = this.types;
    const key = types.map((h, i) => `${this._typeId(h, i)}|${h.dataset.chintIcon ?? ''}|${h.textContent.trim()}`).join('\n');
    if (key !== this._typesKey) {
      this._typesKey = key;
      const current = this._active ?? new URLSearchParams(location.search).get('tipo');
      this._tabs.replaceChildren(...types.map((h, i) => {
        const id = this._typeId(h, i);
        return el('chint-tab-choice', { slot: 'tabs', icon: h.dataset.chintIcon, glass: true, 'data-type': id, active: id === current }, h.textContent.trim());
      }));
      this._setTabLayout();
      if (!this._tabs.selected && this._tabs.tabs[0]) this._tabs.tabs[0].active = true;
      this._tabs.syncTabIndex?.();
    }
    this._showActive();
  }

  _setTabLayout() {
    for (const t of this._tabs.tabs) t.setAttribute('layout', this._narrow.matches ? 'vertical' : 'horizontal');
  }

  _onTab() {
    this._showActive();
    // El tipo elegido queda en la URL (?tipo=…), así un link puede abrir una pestaña.
    const q = new URLSearchParams(location.search);
    q.set('tipo', this._active);
    history.replaceState(history.state, '', `${location.pathname}?${q}${location.hash}`);
  }

  _showActive() {
    const tab = this._tabs.selected;
    const changed = (tab?.dataset.type ?? null) !== this._active || !this._layout;
    this._active = tab?.dataset.type ?? null;
    const types = this.types;
    const h = types.find((t, i) => this._typeId(t, i) === this._active);
    this._slots.types.assign(...(h ? [h] : []));
    this._slots.descriptions.assign(...this._bySlot('descriptions').filter((p) => p.dataset.chintType === this._active));
    this._panel.ariaLabelledByElements = tab ? [tab] : [];
    this._panel.hidden = !tab;
    if (changed) this._buildFields();
  }

  // ── Campos ────────────────────────────────────────
  _buildFields() {
    this._layout = LAYOUTS[this._active] ?? BASE;
    const placeholders = PLACEHOLDERS[this._active] ?? {};
    this._fields.replaceChildren(...this._layout.map((names) => (names === LINE ? el('hr', { class: 'line' }) : el('div', { class: names.length > 1 ? 'row two' : 'row' },
      names.map((name) => {
        const wrap = this._wrappers[name] ?? (this._wrappers[name] = this._field(name));
        const control = this._controls[name];
        if (control.localName !== 'chint-field-dropdown' && FIELDS[name].placeholder) {
          control.placeholder = placeholders[name] ?? FIELDS[name].placeholder;
        }
        return wrap;
      })))));
    // Errores del tipo anterior: se limpian al cambiar de tipo.
    this._tried = false;
    for (const name of this._names) this._setError(name, '');
    this._submit.textContent = this._active === 'trabajo' ? T.submitCv : T.submit;
    this._showForm();
  }

  get _names() { return (this._layout ?? BASE).flat(); }

  _field(name) {
    const f = FIELDS[name];
    const id = `campo-${name}`;
    const error = el('p', { class: 'error role-body-sm', id: `${id}-error`, hidden: true },
      ico('triangle-alert', 'sm'), el('span', { class: 'error-text' }));
    this._errors[name] = error;

    if (f.kind === 'select') {
      const control = el('chint-field-dropdown', { class: 'dropdown', name, 'show-label': true, fill: true, searchable: true, sheet: true },
        el('span', { slot: 'label' }, f.label),
        el('chint-dropdown-option', { slot: 'options', value: '', selected: true }, T.select),
        f.options.map((p) => el('chint-dropdown-option', { slot: 'options', value: p }, p)));
      control.describedByElements = [error];
      this._controls[name] = control;
      return el('div', { class: 'field' }, control, error);
    }

    if (f.kind === 'file') return this._fileField(name, f, id, error);

    const attrs = { class: 'control role-body', id, name, required: true, 'aria-describedby': error.id };
    const control = f.kind === 'textarea'
      ? el('textarea', { ...attrs, rows: '4' })
      : el('input', { ...attrs, type: f.type, autocomplete: f.autocomplete, spellcheck: f.spellcheck });
    this._controls[name] = control;
    return el('div', { class: 'field' }, el('label', { class: 'label role-body-strong', for: id }, f.label), control, error);
  }

  // field/file (Figma 1625:5143): zona punteada que abre el selector de archivos (y acepta arrastrar y soltar);
  // con un archivo elegido, la fila del archivo con «Quitar». El <input type="file"> queda oculto a la vista, no al
  // teclado: el anillo de foco se dibuja en la zona.
  _fileField(name, f, id, error) {
    const hintId = `${id}-hint`;
    const input = el('input', {
      class: 'file-input', id, name, type: 'file', accept: f.accept, required: true,
      'aria-labelledby': `${id}-label ${id}-action`,
      'aria-describedby': `${hintId} ${error.id}`,
    });
    this._controls[name] = input;
    const drop = el('label', { class: 'drop', for: id },
      ico('upload', 'md'),
      el('span', { class: 'drop-text role-body' }, el('span', { class: 'drop-action role-body-strong', id: `${id}-action` }, T.fileAction),
        el('span', { class: 'drop-more' }, T.fileDrop)),
      el('span', { class: 'drop-hint role-body-sm', id: hintId }, f.hint));
    const fileName = el('span', { class: 'file-name role-body-strong' });
    const fileSize = el('span', { class: 'file-size role-body-sm' });
    const remove = el('chint-button-icon', { type: 'tertiary', size: 'sm', icon: 'x', 'aria-label': T.fileRemove });
    const chosen = el('div', { class: 'file', hidden: true },
      el('span', { class: 'file-thumb' }, ico('file-text', 'md')),
      el('span', { class: 'file-data' }, fileName, fileSize), remove);

    const show = () => {
      const file = input.files[0];
      drop.hidden = !!file;
      chosen.hidden = !file;
      if (file) { fileName.textContent = file.name; fileSize.textContent = mb(file.size); }
    };
    input.addEventListener('change', show);
    remove.addEventListener('click', () => {
      input.value = '';
      show();
      input.dispatchEvent(new Event('change', { bubbles: true }));
      input.focus();
    });
    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.dataset.drag = ''; });
    drop.addEventListener('dragleave', () => { delete drop.dataset.drag; });
    drop.addEventListener('drop', (e) => {
      e.preventDefault();
      delete drop.dataset.drag;
      if (!e.dataTransfer?.files.length) return;
      input.files = e.dataTransfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    input._reset = show;

    return el('div', { class: 'field' },
      el('span', { class: 'label role-body-strong', id: `${id}-label` }, f.label), input, drop, chosen, error);
  }

  /** Mensaje de error de un campo, o '' si está bien. */
  _check(name) {
    const f = FIELDS[name];
    const control = this._controls[name];
    if (f.kind === 'file') {
      const file = control.files[0];
      if (!file) return f.required;
      if (file.size > MAX_FILE) return T.fileSize;
      const ext = `.${file.name.split('.').pop().toLowerCase()}`;
      if (!f.accept.split(',').includes(ext)) return T.fileType(f.formats);
      return '';
    }
    const value = control.value.trim();
    if (f.kind === 'select') return value ? '' : f.required;
    if (!value) return f.required;
    if (name === 'email' && !EMAIL.test(value)) return T.email;
    if (name === 'telefono' && !isPhone(value)) return T.phone;
    return '';
  }

  _setError(name, message) {
    const control = this._controls[name];
    const error = this._errors[name];
    if (!control) return;
    error.querySelector('.error-text').textContent = message;
    error.hidden = !message;
    if (message) control.setAttribute('aria-invalid', 'true');
    else control.removeAttribute('aria-invalid');
  }

  /** Después del primer intento de envío, cada campo se vuelve a validar mientras se corrige. Un archivo, al elegirlo. */
  _revalidate(e) {
    const name = e.composedPath().map((n) => n.getAttribute?.('name')).find((n) => n && this._names.includes(n));
    if (!name) return;
    if (!this._tried) {
      if (FIELDS[name].kind === 'file') this._setError(name, this._controls[name].files.length ? this._check(name) : '');
      return;
    }
    this._setError(name, this._check(name));
    // El aviso acompaña: baja la cantidad y desaparece con el último error.
    if (this._notice.dataset.state !== 'invalid') return;
    const left = this._names.filter((n) => this._controls[n].hasAttribute('aria-invalid')).length;
    if (left) this._say(T.check(left), '', 'invalid');
    else this._say();
  }

  _focus(name) {
    const control = this._controls[name];
    if (control.localName === 'chint-field-dropdown') control.shadowRoot.querySelector('[part="control"]')?.focus();
    else control.focus();
  }

  // ── Envío ─────────────────────────────────────────
  async _send() {
    if (this._sending) return;
    this._tried = true;
    // Honeypot: un bot lo completa; se simula el envío sin mandar nada.
    if (this._honeypot.value) { this._done(); return; }

    const names = this._names;
    const invalid = names.filter((name) => {
      const message = this._check(name);
      this._setError(name, message);
      return message;
    });
    if (invalid.length) {
      this._say(T.check(invalid.length), '', 'invalid');
      this._focus(invalid[0]);
      return;
    }

    const tipo = this._tabs.selected?.textContent.trim() ?? '';
    const files = names.filter((n) => FIELDS[n].kind === 'file');
    let body;
    let headers;
    if (files.length) {
      body = new FormData();
      body.append('tipo', tipo);
      for (const n of names) body.append(n, FIELDS[n].kind === 'file' ? this._controls[n].files[0] : this._controls[n].value.trim());
    } else {
      const data = { tipo };
      for (const n of names) data[n] = this._controls[n].value.trim();
      body = JSON.stringify(data);
      headers = { 'Content-Type': 'application/json' };
    }

    this._sending = true;
    this._form.setAttribute('aria-busy', 'true');
    // loading y no disabled: el botón conserva el foco mientras se envía.
    this._submit.setAttribute('loading', '');
    this._submit.textContent = T.sending;
    this._say();
    try {
      // TODO (equipo): webhook de n8n (config.contactEndpoint). Sin destino, el envío falla con aviso.
      const url = this.getAttribute('endpoint') || config.contactEndpoint;
      if (!url) throw new Error('contactEndpoint sin configurar (src/config.js)');
      const res = await fetch(url, { method: 'POST', headers, body });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this._done();
    } catch (err) {
      console.warn('[chint] contacto:', err.message);
      this._fail();
    } finally {
      this._sending = false;
      this._form.removeAttribute('aria-busy');
      this._submit.removeAttribute('loading');
      this._submit.textContent = this._active === 'trabajo' ? T.submitCv : T.submit;
    }
  }

  _done() {
    this._form.reset();
    for (const n of this._names) this._controls[n]._reset?.();
    this._tried = false;
    for (const n of this._names) this._setError(n, '');
    const cv = this._active === 'trabajo';
    this._say();
    this._doneTitle.textContent = cv ? T.sentCvTitle : T.sentTitle;
    this._doneText.textContent = cv ? T.sentCvText : T.sentText;
    this._again.textContent = cv ? T.againCv : T.again;
    this._form.hidden = true;
    this._note.hidden = true;
    this._panel.toggleAttribute('data-done', true);
    this._doneBox.hidden = false;
    // Centrada: con el foco solo, el ícono quedaba debajo del navbar.
    this._doneTitle.focus({ preventScroll: true });
    this._doneBox.scrollIntoView({ block: 'center' });
    this.dispatchEvent(new CustomEvent('chint:contact-sent', { bubbles: true, composed: true }));
  }

  /** Vuelve de la confirmación al formulario. */
  _showForm() {
    this._doneBox.hidden = true;
    this._note.hidden = false;
    this._panel.removeAttribute('data-done');
    this._form.hidden = false;
    this._say();
  }

  /** Falló el envío: el aviso queda a la vista (en Mobile caía debajo de la pantalla) y el foco sigue en el botón. */
  _fail() {
    const phone = this.getAttribute('phone');
    this._say(this._active === 'trabajo' ? T.failedCvTitle : T.failedTitle, T.failedText, 'error');
    if (phone) this._noticeText.append(T.failedPhone, el('a', { href: `tel:${phone.replace(/[^\d+]/g, '')}` }, phone));
    this._noticeText.append('.');
    this._notice.scrollIntoView({ block: 'nearest' });
  }

  _say(title = '', text = '', state) {
    this._noticeTitle.textContent = title;
    this._noticeText.textContent = text;
    if (state) this._notice.dataset.state = state; else delete this._notice.dataset.state;
  }
}

ChintContactPage.define('chint-contact-page');
