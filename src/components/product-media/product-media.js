// <chint-product-media> · Figma: product/media. Ver README.md.
// Foto del producto en la ficha (siempre una sola): foto 1:1, zoom al pasar el cursor (Desktop),
// «Ampliar» (visor a pantalla completa en un <dialog>) y «Compartir».
// La foto llega como un <img> hijo en el HTML (src y alt); el componente arma sus propias copias.
import { ChintElement } from '../../base/chint-element.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../button/button.js';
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
  copied: 'Enlace copiado',
  close: 'Cerrar',
  viewer: 'Foto ampliada',
};

// Zoom solo con mouse y con lugar al costado (dos columnas desde 1024).
const canZoom = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
const coarse = matchMedia('(pointer: coarse)');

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
    this._expand = el('chint-button-icon', { class: 'expand', part: 'expand', type: 'primary', size: 'sm', icon: 'zoom-in', 'aria-label': T.expand });
    this._expand.addEventListener('click', () => this.openViewer());
    this._stage = el('div', { class: 'stage', part: 'stage' }, this._img, this._placeholder, this._spinner, this._expand);
    // Clic en la foto: abre el visor (en Mobile es la forma de ampliar).
    this._stage.addEventListener('click', (e) => {
      if (!e.composedPath().includes(this._expand) && this._src) this.openViewer();
    });

    // Zoom: lupa circular que sigue el cursor. Decorativo (aria-hidden).
    this._zoom = el('div', { class: 'zoom', part: 'zoom', 'aria-hidden': 'true' });
    this._stage.addEventListener('pointermove', (e) => this._moveZoom(e));
    this._stage.addEventListener('pointerleave', () => this._zoom.classList.remove('on'));

    this._share = el('chint-button', { class: 'share', part: 'share', type: 'secondary', size: 'sm', 'show-left-icon': true, 'left-icon': 'share-2' }, T.share);
    this._share.addEventListener('click', () => this._shareLink());
    // Aviso para lectores de pantalla: región siempre presente y vacía (DESIGN.md §9).
    this._status = el('span', { class: 'visually-hidden', role: 'status' });
    this._copied = el('span', { class: 'copied role-label-lg', 'aria-hidden': 'true' }, T.copied);

    // Visor: <dialog> modal a pantalla completa sobre bg/page (sin scrim: no hay token, DESIGN.md §8).
    this._viewerImg = el('img', { class: 'viewer-img', alt: '', decoding: 'async' });
    const close = el('chint-button-icon', { class: 'close', type: 'tertiary', size: 'md', icon: 'x', 'aria-label': T.close });
    close.addEventListener('click', () => this._viewer.close());
    this._viewer = el('dialog', { class: 'viewer', part: 'viewer', 'aria-label': T.viewer },
      el('div', { class: 'viewer-bar' }, close),
      el('div', { class: 'viewer-body' }, this._viewerImg),
    );

    this.shadowRoot.append(
      el('div', { class: 'stage-wrap' }, this._stage, this._zoom),
      el('div', { class: 'actions' }, this._share, this._copied),
      this._status,
      this._viewer,
    );

    // La foto es el <img> hijo: si cambia (otra variante), se actualiza.
    new MutationObserver(() => this._readImage()).observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'alt'] });
    this._readImage();
  }

  update() {}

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
    const overExpand = e.composedPath().includes(this._expand);
    if (!canZoom.matches || !this._src || !photo || overExpand || !this._spinner.hidden) {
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

  // Compartir: en pantallas táctiles, la hoja nativa del sistema; con mouse, copia el enlace.
  async _shareLink() {
    const url = location.href;
    const title = this.getAttribute('share-title') || document.title;
    if (coarse.matches && navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch { /* cancelado */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      return;
    }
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
