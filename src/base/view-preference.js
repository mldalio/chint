// Vista de los listados (list · grid) elegida en control/view-switcher. Es una sola para todo el sitio (2026-12-30):
// quien elige Lista en 04 Productos la encuentra también en 05 Descargas y 08 Blog.
const KEY = 'chint:vista';

/** @param {'list' | 'grid'} fallback vista de la página mientras no se eligió ninguna. */
export function getView(fallback) {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'list' || v === 'grid' ? v : fallback;
  } catch { return fallback; } // sin almacenamiento
}

export function setView(view) {
  try { localStorage.setItem(KEY, view); } catch { /* sin almacenamiento */ }
}
