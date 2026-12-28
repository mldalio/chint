// Mismo entorno que producción: tokens + roles de src/ y la fuente central de demo/fonts.css.
import '../src/styles/tokens.css';
import '../demo/fonts.css';

const VIEWPORTS = {
  w320: { name: '320 · Mobile chico', styles: { width: '320px', height: '640px' } },
  w390: { name: '390 · Mobile (Figma)', styles: { width: '390px', height: '844px' } },
  w768: { name: '768 · Tablet (Figma)', styles: { width: '768px', height: '1024px' } },
  w1440: { name: '1440 · Desktop (Figma)', styles: { width: '1440px', height: '900px' } },
  w1920: { name: '1920 · Large (Figma)', styles: { width: '1920px', height: '1080px' } },
};

// Aviso visible (nunca fuente de respaldo en silencio) si faltan los archivos de Futura BT.
const checkFont = async () => {
  try { await document.fonts.load('400 16px "Futura BT"'); await document.fonts.load('700 16px "Futura BT"'); } catch { /* sigue */ }
  if (document.fonts.check('400 16px "Futura BT"') && document.fonts.check('700 16px "Futura BT"')) return;
  const bar = document.createElement('div');
  bar.textContent = 'Falta la tipografía Futura BT: copiá los .TTF en fonts/ (ver docs/storybook.md). Estás viendo una fuente de respaldo.';
  bar.style.cssText = 'position:fixed;inset:0 0 auto 0;z-index:99999;padding:8px 16px;background:#b42318;color:#fff;font:14px sans-serif';
  document.body.prepend(bar);
};
checkFont();

export default {
  parameters: {
    layout: 'padded',
    viewport: { options: VIEWPORTS },
    controls: { expanded: true },
    // axe hace fallar la prueba (auditoría ST-01). Antes era 'todo' (solo aviso). Las stories de andamiaje que no
    // pueden pasar (contenido vacío a propósito, piezas sueltas sin su contenedor) lo bajan a 'todo' con un comentario.
    // Solo reglas WCAG 2.2 A y AA (sin best-practice), como la auditoría del 2026-12-28.
    a11y: { test: 'error', options: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } } },
    options: {
      storySort: {
        order: ['Bienvenida', 'Fundamentos', 'Navegación', 'Acciones', 'Controles y formularios',
          'Contenido y datos', 'Cards y bloques', 'Media', 'Overlays', 'Ficha de producto', 'Componentes — Blog', 'Páginas', 'Exploraciones'],
      },
    },
  },
};
