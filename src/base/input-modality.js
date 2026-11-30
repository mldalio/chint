// Foco visible solo con teclado (como en Macroled Arq).
// :focus-visible ya lo hace en la mayoría de los casos, pero el navegador también lo muestra cuando el foco
// se mueve por código (por ejemplo al cerrar un diálogo) aunque la persona use el mouse.
// Este módulo publica la última modalidad en --chint-focus-ring (1 = teclado, 0 = puntero) en :root;
// la variable se hereda dentro de cada Shadow DOM y los componentes la multiplican por el grosor del anillo.
// Es la única propiedad que se escribe en <html>, y lleva el prefijo --chint-.
const root = document.documentElement;
const set = (keyboard) => root.style.setProperty('--chint-focus-ring', keyboard ? '1' : '0');

if (!window.Chint?.inputModality) {
  window.Chint = window.Chint ?? {};
  window.Chint.inputModality = true;
  set(true);
  addEventListener('keydown', (e) => { if (!e.metaKey && !e.ctrlKey && !e.altKey) set(true); }, true);
  addEventListener('pointerdown', () => set(false), true);
}
