// Nomenclatura de los códigos (SKU): parte un código en segmentos y explica cada uno.
// Dos capas: TYPES es el diccionario de tipos de segmento que se repiten entre líneas (polos, curva, corriente, poder de corte,
// sensibilidad, tensión de bobina…) y LINES define, por línea de producto, el patrón del código y el orden de sus segmentos.
// Para sumar una línea solo hay que escribir su patrón y la lista de tipos; no se repiten los textos.
// PROVISORIO: los textos salen de los diagramas de la lista de precios (sept. 2026), que tiene errores. Las líneas con
// `review: true` tienen un error o una duda en el PDF: no muestran el botón «Cómo leer el código» hasta que el equipo las confirme.
// TODO (equipo): revisar los textos y decidir dónde viven las definiciones (archivo del repo ahora; Typesense con `serie` cargado después).
// Los productos de líneas sin definición no muestran «Cómo leer el código».

const num = (v) => String(v).replace(/[^\d.]/g, '');

const CURVA = {
  B: 'Dispara entre 3 y 5 veces la corriente nominal. Para cargas resistivas y de uso residencial',
  C: 'Dispara entre 5 y 10 veces la corriente nominal. Uso general: iluminación y tomas',
  D: 'Dispara entre 10 y 20 veces la corriente nominal. Para motores y transformadores con arranque exigente',
};
const FUGA = {
  AC: 'Detecta fugas alternas senoidales (la mayoría de las cargas comunes)',
  A: 'Detecta fugas alternas y también pulsantes de continua (electrónica, variadores)',
  B: 'Detecta además fugas de continua lisa',
  'A-G': 'Superinmunizado: detecta fugas tipo A y resiste disparos intempestivos por sobretensiones',
  'A-S': 'Selectivo, con retardo: dispara después que un diferencial aguas abajo (tableros jerarquizados)',
};
const COLOR = { GRN: 'Verde', RED: 'Rojo', YEL: 'Amarillo', BLU: 'Azul', WHT: 'Blanco' };

// Cada tipo recibe (valor del código, argumento de la línea) y devuelve [etiqueta, significado, resumen corto (opcional)].
const TYPES = {
  // Texto fijo de la línea; arg = texto, o [texto, regex, agregado] si el valor puede llevar una marca (H, G).
  line: (v, a) => ['Línea', Array.isArray(a) ? (a[1].test(v) ? `${a[0]}. ${a[2]}` : a[0]) : a],
  // Lista cerrada: arg = { label, map: { VALOR: significado } }
  enum: (v, a) => [a.label, a.map[v.toUpperCase()] || `${a.label}: ${v}`],
  polos: (v) => {
    const n = parseInt(v, 10);
    const neutro = /N/i.test(v);
    const s = n === 1 ? '' : 's';
    const base = neutro
      ? `${n} polo${s} protegido${s} más neutro: corta fase${s} y neutro`
      : { 1: '1 polo: corta solo la fase', 2: '2 polos: corta fase y neutro', 3: '3 polos: corta las tres fases (trifásico sin neutro)', 4: '4 polos: corta tres fases y neutro' }[n] || `${n} polos`;
    return ['Polos', base, `${n}P${neutro ? '+N' : ''}`];
  },
  curva: (v) => {
    const [, l, a] = v.toUpperCase().match(/^([A-D])(\d+)/);
    return [`Curva ${l} · ${a} A`, `${CURVA[l]}. Corriente nominal: ${a} A`, `curva ${l}, ${a} A`];
  },
  corriente: (v) => ['Corriente nominal', `Corriente máxima que soporta de forma continua: ${num(v)} A`, `${num(v)} A`],
  // El número del código es la corriente en cientos de amperes (04 = 400 A, 25 = 2500 A).
  corrienteX100: (v) => ['Corriente nominal', `Corriente máxima que soporta de forma continua: ${Number(v) * 100} A`, `${Number(v) * 100} A`],
  poderCorte: (v) => ['Poder de corte', `Corriente de cortocircuito máxima que puede interrumpir sin dañarse: ${num(v)} kA`, `${num(v)} kA`],
  tensionDC: (v) => ['Tensión nominal DC', `Tensión máxima de la red de corriente continua: ${num(v)} V`, `${num(v)} V DC`],
  sensibilidad: (v) => {
    const mA = Number(num(v));
    return ['Sensibilidad', `Dispara con fugas de ${mA} mA: ${mA <= 30 ? 'protege a las personas' : 'protege la instalación contra incendio'}`, `${mA} mA`];
  },
  fuga: (v) => [`Tipo ${v.toUpperCase()}`, FUGA[v.toUpperCase()] || 'Tipo de fuga que detecta', `tipo ${v.toUpperCase()}`],
  rango: (v) => { const [a, b] = v.replace(/[\sA]/gi, '').split('-'); return ['Rango de regulación', `Se ajusta entre ${a} y ${b} A según la corriente del motor`, v.replace(/\s/g, '')]; },
  bobina: (v) => ['Tensión de bobina', `Tensión con la que se energiza la bobina para cerrar el contactor: ${v}`, v],
  tensionControl: (v) => ['Tensión de control', `Tensión del circuito de control (bobinas y accesorios): ${v}`, v],
  tensionLED: (v) => ['Tensión del LED', `Tensión de alimentación del indicador luminoso: ${v}`],
  frecuencia: (v) => ['Frecuencia', `Frecuencia de la red de la bobina: ${v}`, v.replace(/\s/g, '')],
  tamanoNH: (v) => [`Tamaño ${v}`, 'Tamaño del fusible tipo NH (00 a 4): define sus medidas y la base que lo aloja'],
  // Fusible cilíndrico: 32 = 10 × 38 mm, 63 = 14 × 51 mm (diagrama de RT28).
  tamanoCilindrico: (v) => [`Tamaño ${v}`, { 32: 'Fusible cilíndrico de 10 × 38 mm', 63: 'Fusible cilíndrico de 14 × 51 mm' }[v] || `Tamaño ${v}`],
  claseFusible: (v) => [`Clase ${v}`, v === 'gG' ? 'Uso general: protege cables y equipos contra sobrecarga y cortocircuito' : 'Clase de funcionamiento del fusible', `clase ${v}`],
  contactos: (v) => ['Contactos', { 4: '4 contactos normalmente abiertos (4 NA)', 22: '2 contactos NA + 2 contactos NC' }[v] || `Combinación de contactos: ${v}`],
  funcionamiento: (v) => ['Código de funcionamiento', `El primer dígito (${v[0]}) indica el tipo de disparo: ${v[0] === '3' ? 'termomagnético' : 'ver la lista del fabricante'}`],
  potenciaKW: (v) => ['Potencia', `Potencia nominal del equipo: ${num(v)} kW`, `${num(v)} kW`],
  tensionKV: (v) => ['Tensión nominal', `Tensión nominal del capacitor: ${num(v)} kV`, `${num(v)} kV`],
  capacidadKVAR: (v) => ['Capacidad', `Potencia reactiva del capacitor: ${num(v)} kVAr`, `${num(v)} kVAr`],
  fases: (v) => ['Fases', `${v} fases`],
  salidas: (v) => ['Salidas', v === '1' ? '1 salida' : `${v} salidas`],
  tension: (v) => ['Tensión', `Tensión de la red que mide: ${v}`, v],
  lectura: (v) => ['Corriente de lectura', `Corriente base y, entre paréntesis, la máxima que mide el equipo: ${v}`],
  bobinaTipo: (v) => ['Bobina', `Tensión de bobina en corriente ${/^A/i.test(v) ? 'alterna' : 'continua'}: ${num(v)} V`],
};

const E = (label, map) => ['enum', { label, map }];
const ENUM = {
  tamano: E('Tamaño', {}),
  nxmVersion: E('Código de poder de corte', { S: 'S: poder de corte estándar', F: 'F: poder de corte intermedio', H: 'H: poder de corte alto' }),
  nxmNeutro: E('Prestación del cuarto polo', { B: 'B: el neutro se corta junto a los 3 polos, sin protección contra sobrecorriente' }),
  nf2Tipo: E('Tipo de seccionador', { DIR: 'Manija directa', DOB: 'Eje y manija en puerta del tablero', BO: 'En caja armada IP66 (incluye barra de tierra y manija con candado)', HB: 'Para frente de tablero' }),
  nh40Manija: E('Posición de maneta', { C: 'C: maneta lateral (si no lleva letra, es central)' }),
  nh40Contacto: E('Tipo de contacto', { S: 'S: contacto doble (si no lleva letra, es simple)', SZ: 'SZ: transferencia (conmutador entre dos fuentes)' }),
  nh40Eje: E('Eje a tablero', { W: 'W: eje extensor (si no lleva letra, es montaje directo)' }),
  nxaCapacidad: E('Capacidad de ruptura', { N: 'N: tipo básico', H: 'H: tipo avanzado' }),
  nxaControlador: E('Controlador inteligente', { M: 'M: tipo básico', A: 'A: tipo corriente', P: 'P: tipo potencia', H: 'H: tipo armónico' }),
  nxaInstalacion: E('Tipo de instalación', { D: 'D: extraíble', F: 'F: fijo' }),
};

const L = (text, re, extra) => ['line', re ? [text, re, extra] : text];

const LINES = [
  { name: 'Interruptor termomagnético', re: /^(NXB-\d+H?)\s+(\dP(?:\+N)?)\s+([A-D]\d+)(?:\s+([\d.]+kA))?$/i,
    parts: [L('Minidisyuntor termomagnético: protege contra sobrecarga y cortocircuito', /H$/i, 'La H indica alto poder de corte'), 'polos', 'curva', 'poderCorte'] },
  { name: 'Interruptor termomagnético de corriente continua', re: /^(NB1-\d+DC)\s+(\dP)\s+([A-D]\d+)A\s+(DC\d+V)\s+(\d+kA)$/i,
    parts: [L('Minidisyuntor termomagnético para corriente continua (DC)'), 'polos', 'curva', 'tensionDC', 'poderCorte'] },
  { name: 'Interruptor diferencial', re: /^(NXL-\d+)\s+(\dP)\s+(\d+A)\s+(\d+mA)\s+([A-Z]{1,2}(?:-[A-Z])?)\s+(\d+kA)/i,
    parts: [L('Interruptor diferencial: protege contra fugas a tierra'), 'polos', 'corriente', 'sensibilidad', 'fuga', 'poderCorte'] },
  { name: 'Interruptor diferencial', re: /^(NL1-\d+(?:\s+G)?)\s+(\dP)\s+(\d+A)\s+(\d+mA)\s+([A-Z]{1,2}(?:-[A-Z])?)\s+(\d+kA)/i,
    parts: [L('Interruptor diferencial: protege contra fugas a tierra', /\sG$/i, 'La G indica versión superinmunizada: filtra armónicos y sobretensiones transitorias'), 'polos', 'corriente', 'sensibilidad', 'fuga', 'poderCorte'] },
  { name: 'Interruptor diferencial con detección de arco', re: /^(NB4LE-AFD)\s+(\dP)\s+([A-D]\d+)\s+([A-Z]{1,2})\s+(\d+mA)$/i,
    parts: [L('Termomagnético con diferencial y detección de falla de arco (AFDD): protege contra sobrecarga, cortocircuito, fugas y arcos'), 'polos', 'curva', 'fuga', 'sensibilidad'] },
  { name: 'Seccionador de riel DIN', re: /^(NXHB-\d+)\s+(\dP)\s+(\d+A)$/i,
    parts: [L('Seccionador de riel DIN: corta el circuito de forma segura para mantenimiento'), 'polos', 'corriente'] },
  { name: 'Conmutadora de riel DIN', re: /^(NZK1-\d+)\s+(\d)\s+(\dP)$/i,
    parts: [L('Conmutadora de riel DIN: transfiere un circuito entre dos salidas'), 'salidas', 'polos'] },
  { name: 'Interruptor en caja moldeada', re: /^(NXM-\d+)([A-Z])\/(\d)(\d{3})(B)?\s+(\d+)A$/i,
    parts: [L('Interruptor automático en caja moldeada (MCCB); el número es el bastidor: la corriente máxima de la carcasa, en A'), ENUM.nxmVersion, 'polos', 'funcionamiento', ENUM.nxmNeutro, 'corriente'] },
  { name: 'Contactor', re: /^(NXC)-(\d+)(M)?(?:[-/\s]+(\d+))?\s+(?:COIL\s+)?(\d+V)(?:\s+([\d/-]+\s?Hz))?$/i,
    parts: [L('Contactor: abre y cierra circuitos de potencia a distancia'), 'corriente', E('Formato', { M: 'M: mini contactor, para espacios reducidos en tablero' }), 'contactos', 'bobina', 'frecuencia'] },
  { name: 'Fusible tipo NH', re: /^(RT36)-(\d+)\s+(\d+A)\s+(g[GLM]|aM)$/i,
    parts: [L('Fusible de cuchilla tipo NH, para industria'), 'tamanoNH', 'corriente', 'claseFusible'] },
  { name: 'Fusible cilíndrico', re: /^(RT28)-(\d+)\s+(\d+A)\s+(g[GLM]|aM)$/i,
    parts: [L('Fusible cilíndrico'), 'tamanoCilindrico', 'corriente', 'claseFusible'] },
  { name: 'Relé térmico', re: /^(NXR-\d+)\s+([\d.]+\s*A?-[\d.]+\s*A)$/i,
    parts: [L('Relé térmico: protege motores contra sobrecarga y pérdida de fase. El número es el bastidor (12 a 100 bimetálicos; 200 y 630 electrónicos)'), 'rango'] },
  { name: 'Seccionador bajo carga', re: /^(NF2)-(\d+)\/(\d)(DIR|DOB|BO|HB)$/i,
    parts: [L('Seccionador bajo carga manual para riel DIN: aísla equipos para mantenimiento sin tensión'), 'corriente', 'polos', ENUM.nf2Tipo] },
  { name: 'Seccionador y conmutador', re: /^(NH40)-(\d+)\/(\d)(C)?(SZ|S)?(W)?$/i,
    parts: [L('Seccionador o conmutador bajo carga, manual o motorizado'), 'corriente', 'polos', ENUM.nh40Manija, ENUM.nh40Contacto, ENUM.nh40Eje] },
  { name: 'Interruptor abierto en aire (ACB)', re: /^(NXA)(\d{2})([NH])(\d{2})-([MAPH])([DF])(\d)-([AD]C\d+)$/i,
    parts: [L('Interruptor abierto en aire (ACB), para alta corriente'), ENUM.tamano, ENUM.nxaCapacidad, 'corrienteX100', ENUM.nxaControlador, ENUM.nxaInstalacion, 'polos', 'tensionControl'] },
  { name: 'Arrancador suave', re: /^(NJR2)-(\d+)(D)$/i,
    parts: [L('Arrancador suave: arranque y parada progresivos de motores trifásicos (requiere contactor de bypass externo)'), 'potenciaKW', E('Unidad de control', { D: 'D: unidad de control con protecciones completas en las 3 fases' })] },
  { name: 'Arrancador estrella-triángulo', re: /^(NQ1)-(\d+)(Z)?\s+(\d+A)\s+(\d+V)$/i,
    parts: [L('Arrancador estrella-triángulo inteligente: contactor, controlador y auxiliares en una sola unidad'), ENUM.tamano, E('Modelo', { Z: 'Z: multifunción (si no lleva letra, es automático)' }), 'corriente', 'bobina'] },
  { name: 'Variador de frecuencia', re: /^(NVF2L)-([\d.]+)\/(T[DS]\d)(?:-(B))?$/i,
    parts: [L('Variador de frecuencia en formato libro, para motores de baja potencia'), 'potenciaKW', E('Tensión de entrada', { TD2: 'TD2: alimentación de 230 V', TS4: 'TS4: alimentación trifásica de 380 V' }), E('Modelo', { B: 'B: modelo B de la serie' })] },
  { name: 'Capacitor trifásico', re: /^(NWC6)-([\d.]+)-([\d.]+)-(\d)T?$/i,
    parts: [L('Capacitor trifásico de aislación seca, para compensar energía reactiva'), 'tensionKV', 'capacidadKVAR', 'fases'] },
  { name: 'Medidor de energía', re: /^(D[DT]SU666)\s+(\S+)\s+(\S+A)\s+(\dP)$/i,
    parts: [L('Medidor de energía de riel DIN (DDSU: monofásico; DTSU: trifásico)'), 'tension', 'lectura', 'polos'] },

  // Con error o duda en el PDF: ocultas hasta que el equipo las confirme (review).
  // NL210: el diagrama rotula la corriente como «Potencia reactiva kVAr».
  { review: true, name: 'Interruptor diferencial', re: /^(NL210)\s+(\dP)\s+(\d+A)\s+(\d+mA)\s+([A-Z]{1,2})\s+(\d+kA)$/i,
    parts: [L('Interruptor diferencial: protege contra fugas a tierra'), 'polos', 'corriente', 'sensibilidad', 'fuga', 'poderCorte'] },
  // NXMS: el diagrama del PDF no coincide con los códigos reales.
  { review: true, name: 'Interruptor en caja moldeada', re: /^(NXMS-\d+)([A-Z])\/(\d)(\d{3})([A-Z])?\s+(\d+)A$/i,
    parts: [L('Interruptor automático en caja moldeada con regulación'), ENUM.nxmVersion, 'polos', 'funcionamiento', E('Variante', {}), 'corriente'] },
  // NXZ: la página rotula el diagrama como «NF2».
  { review: true, name: 'Interruptor en caja moldeada', re: /^(NXZ)-(\d+)\/(\d)(B)\s+(\d+A)$/i,
    parts: [L('Interruptor en caja moldeada'), ENUM.tamano, 'polos', E('Tipo', { B: 'B: inteligente' }), 'corriente'] },
  // NS2: el diagrama muestra «12» y los tamaños son 25, 32 y 80.
  { review: true, name: 'Guardamotor', re: /^(NS2-\d+[A-Z]?)\s+([\d.]+-[\d.]+A)$/i,
    parts: [L('Guardamotor: protege motores contra sobrecarga, cortocircuito y pérdida de fase'), 'rango'] },
  // NP8: el sentido de los dos dígitos de contactos auxiliares es inferido.
  { review: true, name: 'Pulsador metálico IP65', re: /^(NP8)-(\d\d)(BND|BN|SD|S|XD|X|D)\s+([A-Z]{3})(?:\s+(AC\/DC\s*\d+V|AC\d+V|DC\d+V))?$/i,
    parts: [L('Pulsador, selector o indicador metálico, IP65, de 22 mm'), E('Contactos auxiliares', {}),
      E('Modelo', { BND: 'BND: pulsador simple luminoso', BN: 'BN: pulsador simple', SD: 'SD: pulsador doble luminoso', S: 'S: pulsador doble', XD: 'XD: selector luminoso', X: 'X: selector', D: 'D: indicador luminoso' }),
      E('Color', COLOR), 'tensionLED'] },
  // NXJ: el significado de los últimos dos campos no está confirmado.
  { review: true, name: 'Relé auxiliar', re: /^(NXJ)-(A?\d+V)-(\dZ)(\d)(\(?[A-Z]\)?)?$/i,
    parts: [L('Relé auxiliar miniatura, para mando y señalización'), 'bobinaTipo', E('Contactos', { '2Z': '2 contactos inversores', '4Z': '4 contactos inversores' }), E('Método de conexión', {}), E('Función adicional', {})] },
];

export const explainCode = (sku, { review = false } = {}) => {
  const code = String(sku || '').trim();
  for (const l of LINES) {
    if (l.review && !review) continue;
    const m = code.match(l.re);
    if (!m) continue;
    const segs = [];
    const shorts = [];
    l.parts.forEach((p, i) => {
      const v = m[i + 1];
      if (v == null) return;
      const [key, arg] = Array.isArray(p) ? p : [p];
      const [label, meaning, short] = TYPES[key](v.trim(), arg);
      segs.push([v.trim(), label, meaning]);
      if (short) shorts.push(short);
    });
    return { name: l.name, sku: code, segs, sum: `${l.name}${shorts.length ? `: ${shorts.join(', ')}` : ''}.`, review: !!l.review };
  }
  return null;
};

// Líneas definidas y su estado, para las docs y para medir cobertura.
export const nomenclaturaLineas = () => LINES.map((l) => ({ name: l.name, pattern: String(l.re), review: !!l.review }));
