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

// Íconos propios (no existen en Lucide): se dibujan con relleno en currentColor, exportados de Figma.
const FILLED = {
  // icon/info · State=Active (Figma 953:540)
  'info-filled': [['path', { d: 'M12 2C17.523 2 22 6.477 22 12C22.0021 14.6255 20.9715 17.1464 19.1309 19.0186C17.2902 20.8908 14.7872 21.9641 12.162 22.0066C9.53689 22.0491 7.00034 21.0576 5.1 19.246C3.19966 17.4344 2.08799 14.9482 2.005 12.324L2 12L2.004 11.72C2.152 6.327 6.57 2 12 2ZM12 11H11L10.883 11.007C10.64 11.0359 10.4159 11.153 10.2534 11.336C10.0909 11.519 10.0011 11.7552 10.0011 12C10.0011 12.2448 10.0909 12.481 10.2534 12.664C10.4159 12.847 10.64 12.9641 10.883 12.993L11 13V16L11.007 16.117C11.0333 16.3402 11.1341 16.5481 11.293 16.707C11.4519 16.8659 11.6598 16.9667 11.883 16.993L12 17H13L13.117 16.993C13.3402 16.9667 13.5481 16.8659 13.707 16.707C13.8659 16.5481 13.9667 16.3402 13.993 16.117L14 16L13.993 15.883C13.9691 15.679 13.8829 15.4873 13.7462 15.3339C13.6095 15.1806 13.4289 15.0731 13.229 15.026L13.117 15.006L13 15V12L12.993 11.883C12.9667 11.6598 12.8659 11.4519 12.707 11.293C12.5481 11.1341 12.3402 11.0333 12.117 11.007L12 11ZM12.01 8L11.883 8.007C11.64 8.03591 11.4159 8.15296 11.2534 8.33597C11.0909 8.51897 11.0011 8.75524 11.0011 9C11.0011 9.24476 11.0909 9.48103 11.2534 9.66403C11.4159 9.84704 11.64 9.96409 11.883 9.993L12 10L12.127 9.993C12.37 9.96409 12.5941 9.84704 12.7566 9.66403C12.9191 9.48103 13.0089 9.24476 13.0089 9C13.0089 8.75524 12.9191 8.51897 12.7566 8.33597C12.5941 8.15296 12.37 8.03591 12.127 8.007L12.01 8Z' }]],
  // placeholder/image (Figma 410:54): marco con trazo, sol y montaña rellenos. Coordenadas de Figma (48) a la grilla de 24.
  'placeholder-image': [
    ['rect', { x: '3.625', y: '5.125', width: '16.75', height: '13.75', rx: '1.375', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.25' }],
    ['circle', { cx: '8.25', cy: '9.25', r: '1.75' }],
    ['path', { d: 'M4.5 15.5L9 10.5L12 13.5L14.5 11.5L19.5 15.5H4.5Z' }],
  ],
  // document/row · File icon (Figma 1315:23930): hoja con «PDF». Grilla de 36 de Figma (ver VIEWBOX).
  'file-pdf': [
    ['path', { d: 'M33.75 20.25V18H27V29.25H29.25V24.75H32.625V22.5H29.25V20.25H33.75ZM21.375 29.25H16.875V18H21.375C22.2698 18.0009 23.1278 18.3568 23.7605 18.9895C24.3932 19.6222 24.7491 20.4802 24.75 21.375V25.875C24.7491 26.7698 24.3932 27.6278 23.7605 28.2605C23.1278 28.8932 22.2698 29.2491 21.375 29.25ZM19.125 27H21.375C21.6734 27 21.9595 26.8815 22.1705 26.6705C22.3815 26.4595 22.5 26.1734 22.5 25.875V21.375C22.5 21.0766 22.3815 20.7905 22.1705 20.5795C21.9595 20.3685 21.6734 20.25 21.375 20.25H19.125V27ZM12.375 18H6.75V29.25H9V25.875H12.375C12.9715 25.8741 13.5432 25.6368 13.965 25.215C14.3868 24.7932 14.6241 24.2215 14.625 23.625V20.25C14.625 19.6533 14.3879 19.081 13.966 18.659C13.544 18.2371 12.9717 18 12.375 18ZM9 23.625V20.25H12.375L12.3761 23.625H9Z' }],
    ['path', { d: 'M24.75 15.7495V11.2495C24.754 11.1017 24.7258 10.9547 24.6676 10.8188C24.6093 10.6828 24.5223 10.5611 24.4125 10.462L16.5375 2.58704C16.4389 2.47664 16.3173 2.3892 16.1812 2.33089C16.0451 2.27258 15.898 2.24481 15.75 2.24954H4.5C3.90381 2.25132 3.33255 2.48895 2.91098 2.91052C2.48941 3.33209 2.25178 3.90335 2.25 4.49954V31.4995C2.25 32.0963 2.48705 32.6686 2.90901 33.0905C3.33097 33.5125 3.90326 33.7495 4.5 33.7495H22.5V31.4995H4.5V4.49954H13.5V11.2495C13.5018 11.8457 13.7394 12.417 14.161 12.8386C14.5825 13.2601 15.1538 13.4978 15.75 13.4995H22.5V15.7495H24.75ZM15.75 11.2495V4.94954L22.05 11.2495H15.75Z' }],
  ],
};

// Íconos propios que no usan la grilla de 24 de Lucide.
const VIEWBOX = { 'file-pdf': '0 0 36 36' };

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Devuelve un <svg> del ícono, decorativo (aria-hidden). El tamaño lo pone el CSS del componente
 * con width/height; el grosor, la clase del tamaño (ver iconStyles).
 */
export function icon(name) {
  const filled = name in FILLED;
  const node = ICONS[name] ?? FILLED[name];
  if (!node) {
    console.warn(`[chint] Ícono «${name}» no está en src/base/icons.js`);
    return null;
  }
  const svg = document.createElementNS(SVG_NS, 'svg');
  const paint = filled ? { fill: 'currentColor', stroke: 'none' } : { fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  for (const [k, v] of Object.entries({ viewBox: VIEWBOX[name] ?? '0 0 24 24', ...paint, 'aria-hidden': 'true', focusable: 'false' })) svg.setAttribute(k, v);
  svg.classList.add('icon');
  for (const [tag, attrs] of node) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    svg.append(el);
  }
  return svg;
}

export const iconNames = [...Object.keys(ICONS), ...Object.keys(FILLED)];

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
