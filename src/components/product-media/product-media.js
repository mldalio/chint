// <chint-product-media> · Figma: product/media. Ver README.md.
// Foto del producto en la ficha (siempre una sola): foto 1:1, zoom al pasar el cursor (Desktop),
// «Ampliar» (visor a pantalla completa en un <dialog>) y «Compartir».
// La foto llega como un <img> hijo en el HTML (src y alt); el componente arma sus propias copias.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../button-icon/button-icon.js';
import css from './product-media.css?inline';

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === true) n.setAttribute(k, '');
    else if (v != null && v !== false) n.setAttribute(k, v);
  }
  n.append(...children);
  return n;
};

const T = {
  loading: 'Cargando foto',
  expand: 'Ampliar foto',
  share: 'Compartir',
  copy: 'Copiar enlace',
  mail: 'Correo',
  whatsapp: 'WhatsApp',
  copied: 'Enlace copiado',
  close: 'Cerrar',
  viewer: 'Foto ampliada',
};

// Zoom solo con mouse y con lugar al costado (dos columnas desde 1024).
const canZoom = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');

export class ChintProductMedia extends ChintElement {
  static styles = `${iconStyles}\n${css}`;
  static observedAttributes = ['share-title'];

  render() {
    this._img = el('img', { class: 'stage-img', part: 'photo', alt: '', decoding: 'async', draggable: 'false' });
    // Foto rota: se quita y se ve placeholder/image (sin Ampliar ni zoom).
    this._img.addEventListener('error', () => this._setPhoto(null));
    this._placeholder = icon('placeholder-image');
    this._placeholder.setAttribute('class', 'icon placeholder');
    this._spinner = el('span', { class: 'spinner', part: 'spinner', hidden: true, 'aria-hidden': 'true' });
    const expandIcon = icon('expand');
    expandIcon.classList.add('icon-md');
    this._expand = el('button', { class: 'tool expand', part: 'expand', type: 'button', 'aria-label': T.expand }, expandIcon);
    this._expand.addEventListener('click', () => this.openViewer());

    // Zoom: lupa circular que sigue el cursor. Decorativo (aria-hidden).
    this._zoom = el('div', { class: 'zoom', part: 'zoom', 'aria-hidden': 'true' });

    const shareIcon = icon('share-2');
    shareIcon.classList.add('icon-md');
    this._share = el('button', { class: 'tool share', part: 'share', type: 'button', 'aria-label': T.share, 'aria-expanded': 'false' }, shareIcon);
    this._share.addEventListener('click', () => this._setShareOpen(this._share.getAttribute('aria-expanded') !== 'true'));
    // Disclosure con botones y links (AP-10): sin role="menu", que promete un teclado de menú (flechas) que no hay.
    this._shareMenu = el('div', { class: 'share-menu', hidden: true },
      this._shareAction('copy', T.copy, () => this._copyLink()),
      this._shareAction('mail', T.mail),
      this._shareAction('message-circle', T.whatsapp),
    );
    // Aviso para lectores de pantalla: región siempre presente y vacía (DESIGN.md §9).
    this._status = el('span', { class: 'visually-hidden', role: 'status' });
    this._copied = el('span', { class: 'copied role-label', 'aria-hidden': 'true' }, T.copied);
    this._tools = el('div', { class: 'tools' }, el('div', { class: 'share-wrap' }, this._share, this._shareMenu), this._expand, this._copied);
    this._stage = el('div', { class: 'stage', part: 'stage' }, this._img, this._placeholder, this._spinner);
    // Clic en la foto: abre el visor (en Mobile es la forma de ampliar). Los botones de arriba no.
    this._stage.addEventListener('click', () => {
      if (this._src) this.openViewer();
    });
    this._stage.addEventListener('pointermove', (e) => this._moveZoom(e));
    this._stage.addEventListener('pointerleave', () => this._zoom.classList.remove('on'));

    // Visor: <dialog> modal a pantalla completa sobre bg/page (sin scrim: no hay token, DESIGN.md §8).
    this._viewerImg = el('img', { class: 'viewer-img', alt: '', decoding: 'async' });
    const close = el('chint-button-icon', { class: 'close', type: 'tertiary', size: 'md', icon: 'x', 'aria-label': T.close });
    close.addEventListener('click', () => this._viewer.close());
    this._viewer = el('dialog', { class: 'viewer', part: 'viewer', 'aria-label': T.viewer },
      el('div', { class: 'viewer-bar' }, close),
      el('div', { class: 'viewer-body' }, this._viewerImg),
    );

    this.shadowRoot.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || this._shareMenu.hidden) return;
      this._setShareOpen(false);
      this._share.focus();
    });

    this.shadowRoot.append(
      el('div', { class: 'stage-wrap' }, this._stage, el('span', { class: 'badge' }, el('slot', { name: 'badge' })), this._tools, this._zoom),
      this._status,
      this._viewer,
    );

    // La foto es el <img> hijo: si cambia (otra variante), se actualiza.
    new MutationObserver(() => this._readImage()).observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'alt'] });
    this._readImage();
  }

  update() {}

  disconnectedCallback() {
    super.disconnectedCallback();
    // Al salir del DOM: menú cerrado y sin el aviso «Copiado» pendiente (SD-24).
    this._setShareOpen(false);
    clearTimeout(this._copiedTimer);
    this._copied.classList.remove('on');
    this._status.textContent = '';
  }

  _readImage() {
    const img = this.querySelector('img[src]');
    this._setPhoto(img ? { src: img.getAttribute('src'), alt: img.getAttribute('alt') ?? '' } : null);
  }

  _setPhoto(photo) {
    const src = photo?.src ?? null;
    if (!src) {
      this._loadId = (this._loadId || 0) + 1;
      this._src = null;
      this._img.removeAttribute('src');
      this._viewerImg.removeAttribute('src');
      this._zoom.classList.remove('on');
      this._spinner.hidden = true;
      this._placeholder.style.display = '';
      this._expand.hidden = true;
      if (this._status.textContent === T.loading) this._status.textContent = '';
      return;
    }
    if (src === this._src && this._img.complete && this._img.naturalWidth) {
      this._img.alt = this._viewerImg.alt = photo.alt ?? '';
      return;
    }
    this._src = src;
    const id = (this._loadId = (this._loadId || 0) + 1);
    this._spinner.hidden = false;
    this._status.textContent = T.loading;
    const pre = new Image();
    const finish = () => {
      if (id !== this._loadId) return;
      this._spinner.hidden = true;
      if (this._status.textContent === T.loading) this._status.textContent = '';
    };
    pre.onload = () => {
      if (id !== this._loadId) return;
      this._img.src = this._viewerImg.src = src;
      this._img.alt = this._viewerImg.alt = photo.alt ?? '';
      this._zoom.style.backgroundImage = `url("${src.replace(/"/g, '%22')}")`;
      this._placeholder.style.display = 'none';
      this._expand.hidden = false;
      finish();
    };
    pre.onerror = () => {
      if (id !== this._loadId) return;
      this._setPhoto(null);
    };
    pre.src = src;
  }

  openViewer() {
    if (this._src && !this._viewer.open && this.isConnected) this._viewer.showModal();
  }

  /** Rectángulo donde se pinta la foto (object-fit: contain), no la caja del <img>. */
  _photoBox() {
    const img = this._img;
    const box = img.getBoundingClientRect();
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    if (!nw || !nh || !box.width || !box.height) return null;
    const scale = Math.min(box.width / nw, box.height / nh);
    const width = nw * scale;
    const height = nh * scale;
    return {
      left: box.left + (box.width - width) / 2,
      top: box.top + (box.height - height) / 2,
      width,
      height,
    };
  }

  _moveZoom(e) {
    const photo = this._photoBox();
    const overTools = e.composedPath().includes(this._tools);
    if (!canZoom.matches || !this._src || !photo || overTools || !this._spinner.hidden) {
      this._zoom.classList.remove('on');
      return;
    }
    const px = e.clientX - photo.left;
    const py = e.clientY - photo.top;
    if (px < 0 || py < 0 || px > photo.width || py > photo.height) {
      this._zoom.classList.remove('on');
      return;
    }
    const wrap = this._stage.parentElement.getBoundingClientRect();
    const stage = this._stage.getBoundingClientRect();
    const lens = this._zoom.offsetWidth;
    const zoom = 2.5;
    let left = e.clientX - wrap.left - lens / 2;
    let top = e.clientY - wrap.top - lens / 2;
    const minL = stage.left - wrap.left;
    const minT = stage.top - wrap.top;
    left = Math.min(Math.max(left, minL), minL + Math.max(stage.width - lens, 0));
    top = Math.min(Math.max(top, minT), minT + Math.max(stage.height - lens, 0));
    const cx = e.clientX - wrap.left - left;
    const cy = e.clientY - wrap.top - top;
    this._zoom.style.left = `${left}px`;
    this._zoom.style.top = `${top}px`;
    this._zoom.style.backgroundSize = `${photo.width * zoom}px ${photo.height * zoom}px`;
    this._zoom.style.backgroundPosition = `${cx - px * zoom}px ${cy - py * zoom}px`;
    this._zoom.classList.add('on');
  }

  /** Opción del menú de Compartir: botón (copiar) o enlace (correo, WhatsApp). */
  _shareAction(name, label, onClick) {
    const glyph = icon(name);
    glyph.classList.add('icon-sm');
    const item = onClick
      ? el('button', { class: 'share-item role-body', type: 'button' }, glyph, label)
      : el('a', { class: 'share-item role-body', target: '_blank', rel: 'noopener' }, glyph, label);
    item.addEventListener('click', () => {
      if (onClick) onClick();
      else this._setShareOpen(false);
    });
    return item;
  }

  _setShareOpen(open) {
    this._share.setAttribute('aria-expanded', String(open));
    this._shareMenu.hidden = !open;
    if (open) {
      const title = this.getAttribute('share-title') || document.title;
      const url = location.href.split('#')[0];
      const [mail, chat] = [...this._shareMenu.querySelectorAll('a')];
      mail.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`;
      chat.href = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;
      this._onDocPointer ??= (e) => {
        if (this._shareMenu.hidden) return;
        const path = e.composedPath();
        if (path.includes(this._share) || path.includes(this._shareMenu)) return;
        this._setShareOpen(false);
      };
      document.addEventListener('pointerdown', this._onDocPointer);
    } else {
      document.removeEventListener('pointerdown', this._onDocPointer);
    }
  }

  async _copyLink() {
    try {
      await navigator.clipboard.writeText(location.href.split('#')[0]);
    } catch {
      return;
    }
    this._setShareOpen(false);
    this._copied.classList.add('on');
    this._status.textContent = T.copied;
    clearTimeout(this._copiedTimer);
    this._copiedTimer = setTimeout(() => {
      this._copied.classList.remove('on');
      this._status.textContent = '';
    }, 2000);
  }
}

ChintProductMedia.define('chint-product-media');
