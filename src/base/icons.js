// Íconos del sitio (Lucide). Se importan uno por uno para que Vite deje afuera el resto.
// Nombre = nombre de Lucide. El trazo usa currentColor; el tamaño y el grosor salen de los tokens icon/*
// (DESIGN.md §5): 16 → 1.5, 20 → 1.75, 24 → 2. Lucide dibuja en una grilla de 24, así que el grosor
// se escala: stroke-width = trazo · 24 / tamaño.
//
// Catálogo: página 00 Componentes · Íconos (Navigation, Actions, Contact and social, Other). El nombre de
// Lucide sale de la descripción de cada icon/* en Figma (icon/close → x, icon/filters → funnel, etc.).
// Los «Suggested» se suman cuando un componente los use. Los logos de redes no son de Lucide (TODO: SVG propios).
import {
  Search, Menu, X, ChevronLeft, ChevronRight, ChevronUp, ChevronDown,
  ArrowLeft, ArrowRight, ArrowUp, ArrowDown, ArrowUpRight,
  Download, Funnel, FunnelX, Plus, Minus, Copy, Check, TriangleAlert, FileText, LayoutGrid, List,
  Phone, Mail, MapPin, Info,
} from 'lucide';

const ICONS = {
  // Navigation
  search: Search, // icon/search
  menu: Menu, // icon/menu
  x: X, // icon/close
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-up': ChevronUp,
  'chevron-down': ChevronDown,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  'arrow-down': ArrowDown,
  'arrow-up-right': ArrowUpRight, // icon/external-link
  // Actions
  download: Download,
  funnel: Funnel, // icon/filters
  'funnel-x': FunnelX, // icon/clear-filters
  plus: Plus,
  minus: Minus,
  copy: Copy,
  check: Check,
  'triangle-alert': TriangleAlert, // icon/alert
  'file-text': FileText, // icon/document
  'layout-grid': LayoutGrid, // icon/view-grid
  list: List, // icon/view-list
  // Contact
  phone: Phone,
  mail: Mail,
  'map-pin': MapPin, // icon/location
  // Other
  info: Info, // icon/info (State=Default)
};

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Devuelve un <svg> del ícono, decorativo (aria-hidden). El tamaño lo pone el CSS del componente
 * con width/height; el grosor, la clase del tamaño (ver iconStyles).
 */
export function icon(name) {
  const node = ICONS[name];
  if (!node) {
    console.warn(`[chint] Ícono «${name}» no está en src/base/icons.js`);
    return null;
  }
  const svg = document.createElementNS(SVG_NS, 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false' })) svg.setAttribute(k, v);
  svg.classList.add('icon');
  for (const [tag, attrs] of node) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    svg.append(el);
  }
  return svg;
}

export const iconNames = Object.keys(ICONS);

/**
 * CSS compartido para íconos dentro del Shadow DOM. Tamaños según tokens icon/*; el grosor de trazo
 * no es variable en Figma (sale de la descripción de cada token).
 */
export const iconStyles = `
.icon { flex: none; display: block; inline-size: var(--icon-size); block-size: var(--icon-size); stroke-width: var(--icon-stroke); }
.icon-sm { --icon-size: var(--chint-icon-sm); --icon-stroke: 2.25; }  /* 16 · trazo 1.5 → 1.5 × 24/16 */
.icon-md { --icon-size: var(--chint-icon-md); --icon-stroke: 2.1; }   /* 20 · trazo 1.75 → 1.75 × 24/20 */
.icon-lg { --icon-size: var(--chint-icon-lg); --icon-stroke: 2; }     /* 24 · trazo 2 */
`;
