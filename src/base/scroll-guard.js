// Evita que la página de atrás se desplace mientras hay algo abierto encima (paneles, bottom sheets, mega menú).
// No se puede bloquear el scroll en <html> o <body> (AGENTS.md · Integración con Webflow): se frena el gesto en el
// propio panel, salvo que empiece sobre algo que se desplaza adentro. Lo que se desplaza adentro lleva
// `overscroll-behavior: contain`, para no pasarle el gesto a la página al llegar al final.
const scrolls = (n) => {
  if (!(n instanceof Element)) return false;
  const y = n.scrollHeight > n.clientHeight + 1;
  const x = n.scrollWidth > n.clientWidth + 1;
  if (!y && !x) return false;
  const s = getComputedStyle(n);
  return (y && /auto|scroll/.test(s.overflowY)) || (x && /auto|scroll/.test(s.overflowX));
};

/** @param {HTMLElement} el panel o velo sobre el que se frena el gesto */
export function guardScroll(el) {
  const stop = (e) => {
    if (!e.cancelable || e.ctrlKey || e.touches?.length > 1) return; // zoom: queda libre
    const path = e.composedPath();
    if (path.slice(0, path.indexOf(el) + 1).some(scrolls)) return;
    e.preventDefault();
  };
  el.addEventListener('wheel', stop, { passive: false });
  el.addEventListener('touchmove', stop, { passive: false });
}
