// <chint-article-page> · Figma: 08 Blog (149:70), «Blog - Viewports» (1234:32179): Detalle de artículo — 1440
// (1067:28881), 1920 (1247:4199), 2560 (1247:4962), 768 (1248:6180) y 390 (1248:7209). Ver README.md.
// Detalle de una publicación del blog (artículo o video: la misma página). Encabezado claro (h1, categoría, tipo, meta, autor y
// Compartir); debajo, dos columnas: contenido (media principal 16:9 —miniatura del video con play y duración—, «En resumen» opcional,
// cuerpo) y sidebar fija al desplazar (índice article/toc-item con scroll spy, product/mini-card y cta/advisor);
// «Artículos relacionados» (card/blog-article) sobre color/bg/soft.
//
// Todo el contenido llega por slot desde el HTML de la página (indexable). El cuerpo son elementos sueltos con
// slot="body" (p, h2, ul con list/check-item, ol con article/step, figure, callout/info): el índice se arma con los h2.
// TODO (equipo): fuente de datos del blog.
import { ChintElement } from '../../base/chint-element.js';
import { pageCss } from '../../base/page.js';
import { icon, iconStyles } from '../../base/icons.js';
import '../article-toc-item/article-toc-item.js';
import css from './article-page.css?inline';

// Textos de interfaz (Figma) y nombres accesibles.
const T = {
  share: 'Compartir',
  copied: 'Enlace copiado',
  copy: 'Copiar enlace',
  mail: 'Correo',
  chat: 'WhatsApp',
  toc: 'En este artículo',
  intro: 'Introducción',
  play: 'Reproducir video',
  player: 'Reproductor de video',
};

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === true) n.setAttribute(k, '');
    else if (v != null && v !== false) n.setAttribute(k, v);
  }
  n.append(...children.flat().filter((c) => c != null));
  return n;
};
const slot = (name) => el('slot', { name });
const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export class ChintArticlePage extends ChintElement {
  static styles = `${pageCss}\n${iconStyles}\n${css}`;
  static observedAttributes = ['video-href'];

  render() {
    const inner = (cls, ...children) => el('div', { class: `inner ${cls}` }, ...children);

    // Encabezado: h1, etiquetas (categoría en chip + tipo) y meta; autor y Compartir separados por un divisor.
    // Compartir: un solo botón de ícono (share-2) que abre un menú de 3 opciones, igual que product/media.
    const shareIcon = icon('share-2');
    shareIcon.classList.add('icon-md');
    this._shareBtn = el('button', { class: 'share-btn', type: 'button', 'aria-label': T.share, 'aria-haspopup': 'menu', 'aria-expanded': 'false' }, shareIcon);
    this._shareBtn.addEventListener('click', () => this._setShareOpen(this._shareBtn.getAttribute('aria-expanded') !== 'true'));
    this._mail = this._shareItem('mail', T.mail);
    this._chat = this._shareItem('message-circle', T.chat);
    this._shareMenu = el('div', { class: 'share-menu', role: 'menu', hidden: true }, this._shareItem('copy', T.copy, () => this._copyLink()), this._mail, this._chat);
    this._copiedMsg = el('span', { class: 'copied role-label', 'aria-hidden': 'true' }, T.copied);
    this._live = el('span', { class: 'visually-hidden', role: 'status' });
    const avatar = el('span', { class: 'avatar' }, slot('author-image'));
    const header = inner('header',
      el('div', { class: 'title' }, slot('title')),
      el('div', { class: 'tags' },
        el('span', { class: 'tag-group' },
          el('span', { class: 'category role-label-strong' }, slot('category')),
          el('span', { class: 'type role-label-strong' }, slot('type-label'))),
        el('span', { class: 'meta role-label' }, slot('meta'))),
      el('div', { class: 'byline' },
        el('div', { class: 'author' }, avatar,
          el('div', { class: 'author-texts' },
            el('span', { class: 'author-name role-body-sm-strong' }, slot('author-name')),
            el('span', { class: 'author-meta role-label' }, slot('author-meta')))),
        el('div', { class: 'share' }, this._shareBtn, this._shareMenu, this._copiedMsg, this._live)));

    // Media principal: miniatura (slot media) con play y duración; con video-href, toda la media es el link al video.
    const play = icon('play-badge');
    play.classList.add('play');
    this._mediaLink = el('a', { class: 'media-link', 'aria-label': T.play, target: '_blank', rel: 'noopener' });
    this._mediaLink.addEventListener('click', (e) => this._play(e));
    this._mediaBox = el('div', { class: 'media-box' }, slot('media'), play, el('span', { class: 'duration role-label-strong' }, slot('duration')), this._mediaLink);
    this._media = el('div', { class: 'media' }, this._mediaBox, el('div', { class: 'caption role-label' }, slot('caption')));

    // «En resumen»: lo esencial del video o del artículo para quien no quiere ver o leer todo (opcional).
    this._summary = el('div', { class: 'summary' }, el('div', { class: 'summary-title role-body-strong' }, slot('summary-title')), slot('summary'));

    // Cuerpo + sidebar (índice, productos relacionados y cta/advisor).
    this._bodySlot = slot('body');
    this._toc = el('nav', { class: 'box toc', 'aria-label': T.toc });
    this._productsSlot = slot('products');
    this._products = el('div', { class: 'box products' }, slot('products-label'), this._productsSlot);
    const body = this._article = inner('article',
      el('div', { class: 'content' }, this._media, this._summary, this._bodySlot, el('hr', { class: 'end' })),
      this._sidebar = el('div', { class: 'sidebar' }, this._toc, this._products, slot('cta')));

    // Artículos relacionados: encabezado (section/heading con el link y bajada) y una fila de card/blog-article.
    this._relatedSlot = slot('related');
    this._related = el('section', { class: 'related' }, inner('related-inner',
      el('div', { class: 'related-titles' }, slot('related-heading'), slot('related-lead')),
      el('div', { class: 'related-grid' }, this._relatedSlot)));

    this.shadowRoot.append(inner('crumbs', slot('breadcrumbs')), header, body, this._related);

    const sync = () => this._sync();
    for (const s of this.shadowRoot.querySelectorAll('slot')) s.addEventListener('slotchange', sync);
    this._bodySlot.addEventListener('slotchange', () => this._buildToc());
    this._onScroll = () => {
      if (this._raf) return;
      this._raf = requestAnimationFrame(() => { this._raf = 0; this._spy(); this._syncSidebar(); });
    };
    this.shadowRoot.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || this._shareMenu.hidden) return;
      this._setShareOpen(false);
      this._shareBtn.focus();
    });
    window.addEventListener('scroll', this._onScroll, { passive: true });
    window.addEventListener('resize', this._onScroll, { passive: true });
    this._buildToc();
    this._sync();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('pointerdown', this._onDocPointer);
    window.removeEventListener('scroll', this._onScroll);
    window.removeEventListener('resize', this._onScroll);
  }

  update() {
    if (!this._mediaLink) return;
    const href = this.getAttribute('video-href');
    if (href) this._mediaLink.setAttribute('href', href);
    else this._mediaLink.removeAttribute('href');
    this._mediaBox.toggleAttribute('data-video', Boolean(href));
  }

  // ---------- Reproductor ----------

  /** URL de embed (youtube-nocookie) si el video-href es de YouTube; si no, null y el link abre el video aparte. */
  _embedUrl(href) {
    let u;
    try { u = new URL(href, location.href); } catch { return null; }
    const host = u.hostname.replace(/^www\./, '');
    let id = null;
    if (host === 'youtu.be') id = u.pathname.slice(1);
    else if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      id = u.searchParams.get('v') || (/^\/(embed|shorts)\/([\w-]{6,})/.exec(u.pathname) || [])[2] || null;
    }
    return id && /^[\w-]{6,}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : null;
  }

  /** Click en la portada: reproduce el video en el lugar (iframe); sin embed posible, sigue el link. */
  _play(e) {
    const src = this._embedUrl(this.getAttribute('video-href') || '');
    if (!src || this._player) return;
    e.preventDefault();
    this._player = el('iframe', { class: 'player', src, title: T.player, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' });
    this._mediaBox.setAttribute('data-playing', '');
    this._mediaBox.append(this._player);
    this._player.focus();
  }

  // ---------- Partes opcionales ----------

  _sync() {
    const has = (name) => this.querySelector(`:scope > [slot="${name}"]`) != null;
    this._media.hidden = !has('media');
    this._mediaBox.querySelector('.duration').hidden = !has('duration');
    this._media.querySelector('.caption').hidden = !has('caption');
    this._summary.hidden = !has('summary');
    this._products.hidden = !has('products');
    this._related.hidden = !has('related');
    this.shadowRoot.querySelector('.avatar').toggleAttribute('data-image', has('author-image'));
    for (const cls of ['category', 'type', 'meta']) {
      const node = this.shadowRoot.querySelector(`.tags .${cls}`);
      node.hidden = !has(cls === 'type' ? 'type-label' : cls);
    }
    // Divisor entre productos: en todos menos el primero (data-chint-divider, un atributo en el DOM de la página).
    this._productsSlot.assignedElements().forEach((p, i) => p.toggleAttribute('data-chint-divider', i > 0));
    // Compartir: correo y WhatsApp con el título del h1 y la URL de la página.
    const title = this.querySelector(':scope > [slot="title"]')?.textContent.trim() || document.title;
    const url = location.href.split('#')[0];
    this._mail.setAttribute('href', `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`);
    this._chat.setAttribute('href', `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`);
    this.update();
  }

  async _copyLink() {
    try {
      await navigator.clipboard.writeText(location.href.split('#')[0]);
    } catch (err) {
      console.warn('[chint] article-page: no se pudo copiar el enlace.', err);
      return;
    }
    // Aviso visible junto al botón y para lectores de pantalla.
    this._setShareOpen(false);
    this._copiedMsg.classList.add('on');
    this._live.textContent = T.copied;
    clearTimeout(this._copyTimer);
    this._copyTimer = setTimeout(() => {
      this._copiedMsg.classList.remove('on');
      this._live.textContent = '';
    }, 2000);
  }

  /** Opción del menú de Compartir: botón (copiar) o enlace (correo, WhatsApp). */
  _shareItem(name, label, onClick) {
    const glyph = icon(name);
    glyph.classList.add('icon-sm');
    const item = onClick
      ? el('button', { class: 'share-item role-body', type: 'button', role: 'menuitem' }, glyph, label)
      : el('a', { class: 'share-item role-body', role: 'menuitem', target: '_blank', rel: 'noopener' }, glyph, label);
    item.addEventListener('click', () => { if (onClick) onClick(); else this._setShareOpen(false); });
    return item;
  }

  _setShareOpen(open) {
    this._shareBtn.setAttribute('aria-expanded', String(open));
    this._shareMenu.hidden = !open;
    if (open) {
      this._onDocPointer ??= (e) => {
        const path = e.composedPath();
        if (path.includes(this._shareBtn) || path.includes(this._shareMenu)) return;
        this._setShareOpen(false);
      };
      document.addEventListener('pointerdown', this._onDocPointer);
    } else {
      document.removeEventListener('pointerdown', this._onDocPointer);
    }
  }

  // ---------- Índice «En este artículo» ----------

  /** Un article/toc-item por h2 del cuerpo, más «Introducción» (el primer bloque del cuerpo). */
  _buildToc() {
    const nodes = this._bodySlot.assignedElements();
    // Imágenes dentro de una figura del cuerpo: ::slotted no llega a los nietos, así que se limitan al ancho de la
    // columna con estilo en línea (una <img width="880"> desbordaría la página en Mobile).
    for (const img of nodes.filter((n) => n.localName === 'figure').flatMap((f) => [...f.querySelectorAll('img')])) {
      img.style.maxInlineSize = '100%';
      img.style.blockSize = 'auto';
    }
    const used = new Set();
    const ensureId = (node, base) => {
      if (!node.id) {
        let id = `chint-${base || 'seccion'}`;
        for (let i = 2; used.has(id) || document.getElementById(id); i += 1) id = `chint-${base}-${i}`;
        node.id = id;
      }
      used.add(node.id);
      return node.id;
    };
    this._targets = [];
    const items = [];
    const first = nodes[0];
    if (first && first.localName !== 'h2') {
      this._targets.push(first);
      items.push(el('chint-article-toc-item', { href: `#${ensureId(first, 'introduccion')}` }, T.intro));
    }
    for (const h of nodes.filter((n) => n.localName === 'h2')) {
      this._targets.push(h);
      items.push(el('chint-article-toc-item', { href: `#${ensureId(h, slugify(h.textContent))}` }, h.textContent.trim()));
    }
    this._tocItems = items;
    this._toc.replaceChildren(...items);
    this._toc.hidden = items.length < 2;
    this._spy();
  }

  /**
   * Sidebar fija (desde 1024) con scroll propio: acompaña al de la página. El avance del contenido (de que la sidebar se pega hasta que
   * termina el contenido) se traduce en su scrollTop, así al llegar al final del documento ya se recorrió entera, incluida la asesoría.
   * Con el mouse encima se puede scrollear a mano; el siguiente scroll de la página vuelve a sincronizarla.
   */
  _syncSidebar() {
    const sb = this._sidebar;
    const max = sb.scrollHeight - sb.clientHeight;
    if (max <= 0 || getComputedStyle(sb).position !== 'sticky') { sb.scrollTop = 0; return; }
    const stick = parseFloat(getComputedStyle(sb).top) || 0;
    const area = this._article.getBoundingClientRect();
    const span = area.height - sb.clientHeight;
    if (span <= 0) return;
    sb.scrollTop = Math.min(1, Math.max(0, (stick - area.top) / span)) * max;
  }

  /** Scroll spy: activo el último encabezado que ya pasó la línea de debajo del navbar. */
  _spy() {
    if (!this._targets?.length) return;
    const navbar = parseFloat(getComputedStyle(this).getPropertyValue('--chint-layout-navbar-height')) || 0;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const line = navbar * rem * 1.5;
    let active = 0;
    this._targets.forEach((t, i) => { if (t.getBoundingClientRect().top <= line) active = i; });
    this._tocItems.forEach((item, i) => item.toggleAttribute('active', i === active));
  }
}

ChintArticlePage.define('chint-article-page');
