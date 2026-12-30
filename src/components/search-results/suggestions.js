// Sugerencias de un buscador de página: conecta un <chint-search-bar> con su panel flotante <chint-search-results>.
// Mismo comportamiento que el buscador del navbar (flujo 406:1261): hasta 4 sugerencias al escribir, esqueleto si tarda,
// ↑↓ recorren, Enter en la barra busca. No cambia la página hasta que se elige algo.
import { searchProducts } from '../../data/buscar.js';
import '../search-suggestion/search-suggestion.js';
import '../search/search.js';
import './search-results.js';

export { default as suggestionsCss } from './suggestions.css?inline';

const INPUT_DELAY = 250;
const LOADING_DELAY = 300;
const SKELETON_ROWS = 3;
const T = {
  all: (q) => `Ver todos los resultados para «${q}»`,
  none: (q) => `No encontramos productos para «${q}». Probá con otro código o modelo.`,
  count: (n) => `${n} ${n === 1 ? 'sugerencia' : 'sugerencias'}`,
};

const el = (tag, attrs = {}, ...children) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v === true ? '' : v);
  n.append(...children);
  return n;
};
/** Clic común: con Ctrl, Cmd, Shift o la rueda, el link se abre como siempre. */
const plain = (e) => e.button === 0 && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey);

/**
 * @param {object} o
 * @param {HTMLElement} o.bar <chint-search-bar>
 * @param {(q: string) => string} o.allHref destino de «Ver todos los resultados»
 * @param {(item: object) => string} o.itemHref destino de cada sugerencia
 * @param {(q: string) => void} o.onSearch Enter o «Ver todos los resultados»; con '' cuando se vacía la barra
 * @param {(item: object, e: Event) => void} [o.onPick] eligió una sugerencia; sin esto, el link navega a itemHref
 * @param {(q: string) => string | null} [o.shortcut] texto del pie si lo escrito no es un producto (un tipo de documento)
 * @param {(q: string) => Promise<{ items: Array<{ title, meta, image }> }>} [o.source] de dónde salen; por defecto, los productos
 * @param {(q: string) => string} [o.none] texto sin sugerencias
 * @returns {{ box: HTMLElement, close: () => void, outside: (e: Event) => void }} outside: ponerlo en el pointerdown (captura) del documento
 */
export function attachSuggestions({ bar, allHref, itemHref, onSearch, onPick, shortcut = () => null, source = searchProducts, none = T.none }) {
  const panel = el('chint-search-results', { class: 'suggest-panel', 'show-footer': true, hidden: true });
  const live = el('p', { class: 'suggest-live', role: 'status' });
  const announce = (text) => { live.textContent = text; };
  const box = el('div', { class: 'suggest-box' }, bar, panel, live);
  const wide = matchMedia('(min-width: 1024px)');
  let run = 0;
  let timer;
  let loading;

  const close = () => {
    run += 1;
    clearTimeout(timer);
    clearTimeout(loading);
    panel.hidden = true;
    announce('');
  };
  const search = (q) => { close(); onSearch(q); };
  const row = (attrs, ...children) => el('chint-search-suggestion', { size: wide.matches ? 'md' : 'sm', divider: true, 'show-thumbnail': true, ...attrs }, ...children);
  const footer = (q, text) => {
    const link = el('chint-search', { slot: 'footer', href: allHref(q) }, text);
    link.addEventListener('click', (e) => { if (plain(e)) { e.preventDefault(); search(q); } });
    return link;
  };

  const suggest = async () => {
    const q = bar.value.trim();
    const mine = (run += 1);
    clearTimeout(loading);
    if (!q) { close(); return; }
    const direct = shortcut(q);
    if (direct) {
      panel.replaceChildren(footer(q, direct));
      panel.hidden = false;
      announce(direct);
      return;
    }
    loading = setTimeout(() => {
      if (mine !== run) return;
      panel.replaceChildren(...Array.from({ length: SKELETON_ROWS }, () => row({ loading: true, 'aria-hidden': 'true' })));
      panel.hidden = false;
    }, LOADING_DELAY);
    let items = [];
    try {
      ({ items } = await source(q));
    } catch (err) {
      console.error('[chint] sugerencias:', err);
    }
    if (mine !== run) return;
    clearTimeout(loading);
    if (!items.length) {
      panel.replaceChildren(el('p', { slot: 'footer', class: 'no-suggestions role-body' }, none(q)));
      announce(none(q));
    } else {
      panel.replaceChildren(...items.map((item) => {
        const s = row({ href: itemHref(item) }, item.title);
        if (item.meta) s.append(el('span', { slot: 'meta' }, item.meta));
        if (item.image) {
          const img = el('img', { slot: 'image', src: item.image, alt: '', decoding: 'async' });
          img.addEventListener('error', () => img.remove(), { once: true });
          s.append(img);
        }
        s.addEventListener('click', (e) => { if (onPick && plain(e)) { e.preventDefault(); close(); onPick(item, e); } });
        return s;
      }), footer(q, T.all(q)));
      announce(T.count(items.length));
    }
    panel.hidden = false;
  };

  bar.addEventListener('input', () => {
    clearTimeout(timer);
    // Vacío: el panel se va en el momento y se quita la búsqueda aplicada.
    if (bar.value.trim()) timer = setTimeout(suggest, INPUT_DELAY);
    else search('');
  });
  bar.addEventListener('chint:search-submit', (e) => search(e.detail.query));

  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      // El primer Esc cierra el panel; el texto queda.
      e.preventDefault();
      close();
      bar.focus();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const active = box.getRootNode().activeElement;
    // Con el panel cerrado y texto escrito, ↓ lo vuelve a abrir.
    if (panel.hidden) {
      if (e.key === 'ArrowDown' && active === bar && bar.value.trim()) { e.preventDefault(); suggest(); }
      return;
    }
    const stops = [bar, ...panel.querySelectorAll('chint-search-suggestion:not([loading]), chint-search')];
    const next = stops[stops.indexOf(active) + (e.key === 'ArrowDown' ? 1 : -1)];
    e.preventDefault();
    if (stops.includes(active)) next?.focus();
  });
  box.addEventListener('focusout', (e) => { if (e.relatedTarget && !box.contains(e.relatedTarget)) close(); });
  const outside = (e) => { if (!panel.hidden && !e.composedPath().includes(box)) close(); };
  return { box, close, outside };
}
