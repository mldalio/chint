// Nomenclatura de los códigos (SKU) por línea de producto: parte un código en segmentos y explica cada uno.
// PROVISORIO: los textos salen del PDF de la lista de precios (sept. 2026), que tiene errores conocidos (NL210, ND, NXMS, NXB-125).
// TODO (equipo): revisar los textos y decidir dónde viven las definiciones (archivo del repo ahora; Typesense con `serie` cargado después).
// Solo hay definición para las líneas de abajo: el resto de los productos no muestra «Cómo leer el código».

const POL = (n) => ({ 1: '1 polo: corta solo la fase', 2: '2 polos: corta fase y neutro', 3: '3 polos: corta las tres fases (trifásico sin neutro)', 4: '4 polos: corta tres fases y neutro' }[n] || `${n} polos`);
const CURVA = { B: 'Dispara entre 3 y 5 veces la corriente nominal. Para cargas resistivas y de uso residencial', C: 'Dispara entre 5 y 10 veces la corriente nominal. Uso general: iluminación y tomas', D: 'Dispara entre 10 y 20 veces la corriente nominal. Para motores y transformadores con arranque exigente' };
const FUGA = { AC: 'Detecta fugas alternas senoidales (la mayoría de las cargas comunes)', A: 'Detecta fugas alternas y también pulsantes de continua (electrónica, variadores)', B: 'Detecta además fugas de continua lisa', 'A-G': 'Superinmunizado: detecta fugas tipo A y resiste disparos intempestivos por sobretensiones' };
const sens = (mA) => (Number(mA) <= 30 ? 'Dispara con fugas de ese valor: protege a las personas' : 'Dispara con fugas de ese valor: protege la instalación contra incendio');
const LINES = [
  { re: /^(NXB-\d+H?)\s+(\dP)\s+([A-D])(\d+)(?:\s+(\d+)kA)?$/i, name: 'Interruptor termomagnético',
    seg: (m) => [[m[1], 'Línea', 'Minidisyuntor: protege contra sobrecarga y cortocircuito'], [m[2], 'Polos', POL(m[2][0])], [m[3] + m[4], `Curva ${m[3].toUpperCase()} · ${m[4]} A`, `${CURVA[m[3].toUpperCase()]}. Corriente nominal: ${m[4]} A`], ...(m[5] ? [[m[5] + 'kA', 'Poder de corte', `Corriente de cortocircuito máxima que puede interrumpir sin dañarse: ${m[5]} kA`]] : [])],
    sum: (m) => `Minidisyuntor de ${m[2][0]} polo${m[2][0] === '1' ? '' : 's'}, curva ${m[3].toUpperCase()}, ${m[4]} A${m[5] ? `, ${m[5]} kA de poder de corte` : ''}.` },
  { re: /^(NXL-\d+)\s+(\dP)\s+(\d+)A\s+(\d+)mA\s+([A-Z]{1,2}(?:-[A-Z])?)\s+(\d+)kA/i, name: 'Interruptor diferencial',
    seg: (m) => [[m[1], 'Línea', 'Interruptor diferencial: protege contra fugas a tierra'], [m[2], 'Polos', POL(m[2][0])], [m[3] + 'A', 'Corriente nominal', `Corriente máxima que soporta de forma continua: ${m[3]} A`], [m[4] + 'mA', 'Sensibilidad', `${sens(m[4])} (${m[4]} mA)`], [m[5], `Tipo ${m[5].toUpperCase()}`, FUGA[m[5].toUpperCase()] || 'Tipo de fuga que detecta'], [m[6] + 'kA', 'Poder de corte', `Corriente de cortocircuito máxima que puede interrumpir: ${m[6]} kA`]],
    sum: (m) => `Diferencial de ${m[2][0]} polos, ${m[3]} A, dispara con ${m[4]} mA, tipo ${m[5].toUpperCase()}, ${m[6]} kA de poder de corte.` },
  { re: /^(NXC)-(\d+)(?:-\d+)?\s+(?:COIL\s+)?(\d+V)\s+([\d\/-]+\s?Hz)$/i, name: 'Contactor',
    seg: (m) => [[m[1], 'Línea', 'Contactor: abre y cierra circuitos de potencia a distancia'], [m[2], 'Tamaño', `Tamaño ${m[2]}: corriente nominal de unos ${Number(m[2])} A en servicio de motor (AC-3)`], [m[3], 'Tensión de bobina', `Tensión con la que se energiza la bobina para cerrar el contactor: ${m[3]}`], [m[4], 'Frecuencia', `Frecuencia de la red de la bobina: ${m[4]}`]],
    sum: (m) => `Contactor tamaño ${m[2]} con bobina de ${m[3]} a ${m[4]}.` },
  { re: /^(NXM)-(\d+)([A-Z])\/(\d)(\d+)[A-Z]?\s+(\d+)A$/i, name: 'Interruptor en caja moldeada',
    seg: (m) => [[`${m[1]}-${m[2]}`, 'Línea y bastidor', `Caja moldeada; el bastidor de ${m[2]} A es la corriente máxima de la carcasa`], [m[3], 'Versión', `Versión ${m[3].toUpperCase()}: define el poder de corte (S estándar, H alto)`], [m[4], 'Polos', POL(m[4])], [m[5], 'Disparo', `Código de la unidad de disparo (${m[5]}). A confirmar con el PDF`], [m[6] + 'A', 'Corriente nominal', `Calibre al que se ajusta: ${m[6]} A`]],
    sum: (m) => `Caja moldeada con bastidor de ${m[2]} A, ${m[4]} polos, calibre de ${m[6]} A.` },
  { re: /^(RT\d+-\d+)\s+(\d+)A\s+(\w+)$/i, name: 'Fusible cilíndrico',
    seg: (m) => [[m[1], 'Línea y tamaño', `Fusible; la medida ${m[1].split('-')[1]} indica la base portafusible (hasta ${m[1].split('-')[1]} A)`], [m[2] + 'A', 'Corriente nominal', `Calibre del fusible: funde por encima de ${m[2]} A sostenidos`], [m[3], `Clase ${m[3]}`, m[3] === 'gG' ? 'Uso general: protege cables y equipos contra sobrecarga y cortocircuito' : 'Clase de funcionamiento']],
    sum: (m) => `Fusible de ${m[2]} A, clase ${m[3]}.` },
  { re: /^(NXR-\d+)\s+([\d.]+)\s*A?-([\d.]+)\s*A$/i, name: 'Relé térmico',
    seg: (m) => [[m[1], 'Línea', `Relé térmico para proteger motores; bastidor de ${m[1].split('-')[1]} A`], [`${m[2]}-${m[3]}A`, 'Rango de regulación', `Se ajusta entre ${m[2]} y ${m[3]} A según la corriente del motor`]],
    sum: (m) => `Relé térmico regulable de ${m[2]} a ${m[3]} A.` },
];
export const explainCode = (sku) => { for (const l of LINES) { const m = sku.trim().match(l.re); if (m) return { name: l.name, sku: sku.trim(), segs: l.seg(m), sum: l.sum(m) }; } return null; };
