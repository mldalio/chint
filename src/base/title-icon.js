// Ícono decorativo delante de un título (exploración 2026-12-29): filter/group-header y filter/menu-row.
// Atributos del componente: title-icon (nombre) y title-icon-type (line, por defecto: Lucide · glass: vidrio, 32 px).
import { icon } from './icons.js';
import { glassIconSm } from './icons-glass-sm.js';

const DRAW = { line: icon, glass: glassIconSm };

/** Dibuja en `lead` el ícono que piden los atributos de `host`; sin ícono, lo oculta. */
export function updateTitleIcon(host, lead) {
  const name = host.getAttribute('title-icon');
  const asked = host.getAttribute('title-icon-type');
  const type = Object.hasOwn(DRAW, asked ?? '') ? asked : 'line';
  const key = name ? `${type}:${name}` : '';
  if (lead.dataset.key === key) return;
  lead.dataset.key = key;
  const svg = name ? DRAW[type](name) : null;
  svg?.setAttribute('class', type === 'line' ? 'icon icon-md' : 'icon icon-2xl');
  lead.replaceChildren(...(svg ? [svg] : []));
  lead.hidden = !svg;
}
