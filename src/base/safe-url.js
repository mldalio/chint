// URLs que pueden llegar a un href: http(s), mailto, tel, rutas relativas y anclas.
// Cualquier otro esquema (javascript:, data:, vbscript:…) se descarta (auditoría SD-22).
const ALLOWED = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/** Devuelve la URL si es segura para un href, o null si no. */
export function safeUrl(url) {
  if (url == null) return null;
  const value = String(url).trim();
  if (!value) return value;
  // Sin esquema (relativa, absoluta de sitio, ?query o #ancla): siempre segura.
  // Se quitan los caracteres de control y espacios que el navegador ignora dentro de un esquema («java\tscript:»).
  const compact = value.replace(/[\u0000- ]/g, '');
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(compact);
  if (!scheme) return value;
  return ALLOWED.has(scheme[1].toLowerCase() + ':') ? value : null;
}
