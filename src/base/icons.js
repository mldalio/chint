// Íconos del sitio (Lucide). Se importan uno por uno para que Vite deje afuera el resto.
// Nombre = nombre de Lucide. El trazo usa currentColor; el tamaño y el grosor salen de los tokens icon/*
// (DESIGN.md §5): 16 → 1.5, 20 → 1.75, 24 → 2. Lucide dibuja en una grilla de 24, así que el grosor
// se escala: stroke-width = trazo · 24 / tamaño.
//
// Catálogo: página 00 Componentes · Íconos (Navigation, Actions, Contact and social, Other). El nombre de
// Lucide sale de la descripción de cada icon/* en Figma (icon/close → x, icon/filters → funnel, etc.).
// Los «Suggested» se suman cuando un componente los use. Los logos de redes (social-*) son SVG propios exportados de Figma.
import {
  Search, Menu, X, ChevronLeft, ChevronRight, ChevronUp, ChevronDown,
  ArrowLeft, ArrowRight, ArrowUp, ArrowDown, ArrowUpRight,
  Download, Upload, Funnel, FunnelX, Plus, Minus, Copy, Check, Share2, ZoomIn, Expand, TriangleAlert, CircleCheck, LoaderCircle, FileText, LayoutGrid, List,
  BookOpen, Book, BadgeCheck, DraftingCompass,
  Phone, Mail, MapPin, Info, Play, MessageCircle,
  Wrench, Briefcase, ShieldCheck, Users,
  Layers, Package, Columns3, Zap, Activity, Gauge, Droplets, ZapOff, ToggleRight, Cog, Radar,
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
  upload: Upload, // icon/upload (field/file)
  funnel: Funnel, // icon/filters
  'funnel-x': FunnelX, // icon/clear-filters
  plus: Plus,
  minus: Minus,
  copy: Copy,
  'zoom-in': ZoomIn, // icon/zoom-in
  expand: Expand, // ampliar la foto (product/media): flechas hacia las esquinas
  'share-2': Share2, // icon/share: compartir la ficha (product/media)
  check: Check,
  'triangle-alert': TriangleAlert, // icon/alert
  'circle-check': CircleCheck, // confirmación de envío (09 Contacto)
  'loader-circle': LoaderCircle, // button loading
  'file-text': FileText, // icon/document
  // Tipos de archivo de descarga (modal/product-downloads)
  'book-open': BookOpen, // icon/catalog
  book: Book, // icon/manual
  'badge-check': BadgeCheck, // icon/certificate
  'drafting-compass': DraftingCompass, // icon/cad
  'layout-grid': LayoutGrid, // icon/view-grid
  list: List, // icon/view-list
  play: Play, // tipo «Videos» del filtro del blog (2026-12-28, antes eye)
  'message-circle': MessageCircle, // icon/chat: compartir por WhatsApp (artículo del blog)
  // Contact
  phone: Phone,
  mail: Mail,
  'map-pin': MapPin, // icon/location
  // Other
  info: Info, // icon/info (State=Default)
  // Tipos de consulta de 09 Contacto (tab/choice)
  wrench: Wrench, // icon/wrench: Consultas técnicas
  briefcase: Briefcase, // icon/briefcase: Consultas comerciales
  'shield-check': ShieldCheck, // icon/shield-check: Proceso de garantía
  users: Users, // icon/users: Trabajá con nosotros
  // Secciones de filtros de 04 Productos (2026-12-29, sin Figma)
  layers: Layers, // Subfamilia
  package: Package, // Tipo de producto
  'columns-3': Columns3, // Polos
  zap: Zap, // Corriente
  activity: Activity, // Tensión
  gauge: Gauge, // Potencia
  droplets: Droplets, // Protección IP
  'zap-off': ZapOff, // Corriente de cortocircuito
  'toggle-right': ToggleRight, // Contactos auxiliares
  cog: Cog, // Categoría de empleo
  radar: Radar, // Sensibilidad de fuga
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
  // card/blog-article · Play icon (Figma 1246:3540): círculo y triángulo con relleno, grilla de 56 (ver VIEWBOX).
  // Dos tonos: el círculo lleva la clase play-bg y el triángulo play-fg; el color lo pone el CSS del componente.
  'play-badge': [
    ['path', { class: 'play-bg', d: 'M28 55C42.9117 55 55 42.9117 55 28C55 13.0883 42.9117 1 28 1C13.0883 1 1 13.0883 1 28C1 42.9117 13.0883 55 28 55Z' }],
    ['path', { class: 'play-fg', d: 'M23 18L39 28L23 38V18Z' }],
  ],
  // document/row · File icon (Figma 1315:23930): hoja con «PDF». Grilla de 36 de Figma (ver VIEWBOX).
  'file-pdf': [
    ['path', { d: 'M33.75 20.25V18H27V29.25H29.25V24.75H32.625V22.5H29.25V20.25H33.75ZM21.375 29.25H16.875V18H21.375C22.2698 18.0009 23.1278 18.3568 23.7605 18.9895C24.3932 19.6222 24.7491 20.4802 24.75 21.375V25.875C24.7491 26.7698 24.3932 27.6278 23.7605 28.2605C23.1278 28.8932 22.2698 29.2491 21.375 29.25ZM19.125 27H21.375C21.6734 27 21.9595 26.8815 22.1705 26.6705C22.3815 26.4595 22.5 26.1734 22.5 25.875V21.375C22.5 21.0766 22.3815 20.7905 22.1705 20.5795C21.9595 20.3685 21.6734 20.25 21.375 20.25H19.125V27ZM12.375 18H6.75V29.25H9V25.875H12.375C12.9715 25.8741 13.5432 25.6368 13.965 25.215C14.3868 24.7932 14.6241 24.2215 14.625 23.625V20.25C14.625 19.6533 14.3879 19.081 13.966 18.659C13.544 18.2371 12.9717 18 12.375 18ZM9 23.625V20.25H12.375L12.3761 23.625H9Z' }],
    ['path', { d: 'M24.75 15.7495V11.2495C24.754 11.1017 24.7258 10.9547 24.6676 10.8188C24.6093 10.6828 24.5223 10.5611 24.4125 10.462L16.5375 2.58704C16.4389 2.47664 16.3173 2.3892 16.1812 2.33089C16.0451 2.27258 15.898 2.24481 15.75 2.24954H4.5C3.90381 2.25132 3.33255 2.48895 2.91098 2.91052C2.48941 3.33209 2.25178 3.90335 2.25 4.49954V31.4995C2.25 32.0963 2.48705 32.6686 2.90901 33.0905C3.33097 33.5125 3.90326 33.7495 4.5 33.7495H22.5V31.4995H4.5V4.49954H13.5V11.2495C13.5018 11.8457 13.7394 12.417 14.161 12.8386C14.5825 13.2601 15.1538 13.4978 15.75 13.4995H22.5V15.7495H24.75ZM15.75 11.2495V4.94954L22.05 11.2495H15.75Z' }],
  ],
};

// Ícono «PDF» de línea, con la silueta y el trazo de Lucide (grilla de 24). No es de Lucide: allí no hay uno con la
// palabra. Lo usa download-tile para que combine con drafting-compass y badge-check.
ICONS['file-pdf-line'] = [
  ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
  ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
  ['path', { d: 'M6.75 18v-6h1a1.5 1.5 0 0 1 0 3h-1' }],
  ['path', { d: 'M10.75 12v6h.5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2Z' }],
  ['path', { d: 'M17.75 12H15.5v6M15.5 15h1.75' }],
];

// Logos de redes (icon/social/*, Figma 830:849 · 830:866 · 830:800 · 830:820): no existen en Lucide. Trazo exportado
// de Figma en una grilla de 20 (ver VIEWBOX), grosor 1.75 (STROKE); se dibujan con currentColor como los de Lucide.
const SOCIAL = {
  'social-instagram': [['path', { d: 'M13.75 6.25V6.25833M3.33333 6.66667C3.33333 5.78261 3.68452 4.93477 4.30964 4.30964C4.93477 3.68452 5.78261 3.33333 6.66667 3.33333H13.3333C14.2174 3.33333 15.0652 3.68452 15.6904 4.30964C16.3155 4.93477 16.6667 5.78261 16.6667 6.66667V13.3333C16.6667 14.2174 16.3155 15.0652 15.6904 15.6904C15.0652 16.3155 14.2174 16.6667 13.3333 16.6667H6.66667C5.78261 16.6667 4.93477 16.3155 4.30964 15.6904C3.68452 15.0652 3.33333 14.2174 3.33333 13.3333V6.66667ZM7.5 10C7.5 10.663 7.76339 11.2989 8.23223 11.7678C8.70107 12.2366 9.33696 12.5 10 12.5C10.663 12.5 11.2989 12.2366 11.7678 11.7678C12.2366 11.2989 12.5 10.663 12.5 10C12.5 9.33696 12.2366 8.70107 11.7678 8.23223C11.2989 7.76339 10.663 7.5 10 7.5C9.33696 7.5 8.70107 7.76339 8.23223 8.23223C7.76339 8.70107 7.5 9.33696 7.5 10Z' }]],
  'social-youtube': [['path', { d: 'M1.66667 6.66667C1.66667 5.78261 2.01786 4.93477 2.64298 4.30964C3.2681 3.68452 4.11594 3.33333 5 3.33333H15C15.8841 3.33333 16.7319 3.68452 17.357 4.30964C17.9821 4.93477 18.3333 5.78261 18.3333 6.66667V13.3333C18.3333 14.2174 17.9821 15.0652 17.357 15.6904C16.7319 16.3155 15.8841 16.6667 15 16.6667H5C4.11594 16.6667 3.2681 16.3155 2.64298 15.6904C2.01786 15.0652 1.66667 14.2174 1.66667 13.3333V6.66667ZM8.33333 7.5L12.5 10L8.33333 12.5V7.5Z' }]],
  'social-linkedin': [['path', { d: 'M6.66667 9.16667V13.3333M6.66667 6.66667V6.675M10 13.3333V9.16667M13.3333 13.3333V10.8333C13.3333 10.3913 13.1577 9.96738 12.8452 9.65482C12.5326 9.34226 12.1087 9.16667 11.6667 9.16667C11.2246 9.16667 10.8007 9.34226 10.4882 9.65482C10.1756 9.96738 10 10.3913 10 10.8333M2.5 5.83333C2.5 4.94928 2.85119 4.10143 3.47631 3.47631C4.10143 2.85119 4.94928 2.5 5.83333 2.5H14.1667C15.0507 2.5 15.8986 2.85119 16.5237 3.47631C17.1488 4.10143 17.5 4.94928 17.5 5.83333V14.1667C17.5 15.0507 17.1488 15.8986 16.5237 16.5237C15.8986 17.1488 15.0507 17.5 14.1667 17.5H5.83333C4.94928 17.5 4.10143 17.1488 3.47631 16.5237C2.85119 15.8986 2.5 15.0507 2.5 14.1667V5.83333Z' }]],
  'social-facebook': [['path', { d: 'M5.83333 8.33333V11.6667H8.33333V17.5H11.6667V11.6667H14.1667L15 8.33333H11.6667V6.66667C11.6667 6.44565 11.7545 6.23369 11.9107 6.07741C12.067 5.92113 12.279 5.83333 12.5 5.83333H15V2.5H12.5C11.3949 2.5 10.3351 2.93899 9.55372 3.72039C8.77232 4.50179 8.33333 5.5616 8.33333 6.66667V8.33333H5.83333Z' }]],
};

// Íconos propios que no usan la grilla de 24 de Lucide.
const VIEWBOX = { 'file-pdf': '0 0 36 36', 'play-badge': '0 0 56 56', ...Object.fromEntries(Object.keys(SOCIAL).map((k) => [k, '0 0 20 20'])) };
// Grosor propio (en unidades de su grilla) para los íconos que no son de Lucide.
const STROKE = Object.fromEntries(Object.keys(SOCIAL).map((k) => [k, '1.75']));

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Devuelve un <svg> del ícono, decorativo (aria-hidden). El tamaño lo pone el CSS del componente
 * con width/height; el grosor, la clase del tamaño (ver iconStyles).
 */
export function icon(name) {
  const filled = name in FILLED;
  const node = ICONS[name] ?? SOCIAL[name] ?? FILLED[name];
  if (!node) {
    console.warn(`[chint] Ícono «${name}» no está en src/base/icons.js`);
    return null;
  }
  const svg = document.createElementNS(SVG_NS, 'svg');
  const paint = filled ? { fill: 'currentColor', stroke: 'none' } : { fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  for (const [k, v] of Object.entries({ viewBox: VIEWBOX[name] ?? '0 0 24 24', ...paint, 'aria-hidden': 'true', focusable: 'false' })) svg.setAttribute(k, v);
  svg.classList.add('icon');
  if (STROKE[name]) svg.style.setProperty('--icon-stroke', STROKE[name]);
  for (const [tag, attrs] of node) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    svg.append(el);
  }
  return svg;
}

export const iconNames = [...Object.keys(ICONS), ...Object.keys(SOCIAL), ...Object.keys(FILLED)];

/**
 * CSS compartido para íconos dentro del Shadow DOM. Tamaños según tokens icon/*; el grosor de trazo
 * no es variable en Figma (sale de la descripción de cada token).
 */
export const iconStyles = `
.icon { flex: none; display: block; inline-size: var(--icon-size); block-size: var(--icon-size); stroke-width: var(--icon-stroke); }
.icon-sm { --icon-size: var(--chint-icon-sm); --icon-stroke: 2.25; }  /* 16 · trazo 1.5 → 1.5 × 24/16 */
.icon-md { --icon-size: var(--chint-icon-md); --icon-stroke: 2.1; }   /* 20 · trazo 1.75 → 1.75 × 24/20 */
.icon-lg { --icon-size: var(--chint-icon-lg); --icon-stroke: 2; }     /* 24 · trazo 2 */
.icon-2xl { --icon-size: var(--chint-icon-2xl); }                      /* 32 · solo íconos glass, con su propio trazo */
`;
