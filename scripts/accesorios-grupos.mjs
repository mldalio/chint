/**
 * Grupo y etiquetas de cada accesorio, inferidos de la descripción.
 *
 * PROVISORIO (propuesta 2026-12-01, pendiente de aprobación): la base no tiene estos campos. Son las dos columnas
 * que se proponen para la planilla maestra (hoja Productos): «Grupo_accesorio» (lista cerrada) y
 * «Etiquetas_accesorio» (1 a 3 valores cortos que diferencian al accesorio dentro de su grupo).
 * Cuando la base los tenga, este archivo se borra.
 *
 * Lo usa scripts/accesorios-inferidos.mjs.
 */

/** Lista cerrada de grupos, en el orden en que se muestran en la ficha. */
export const GROUPS = [
  'Contactos auxiliares',
  'Relés de disparo',
  'Bobinas',
  'Mandos motorizados',
  'Manijas y mandos a puerta',
  'Enclavamientos mecánicos',
  'Terminales prolongados',
  'Polos y barras de neutro y tierra',
  'Temporizadores',
  'Supresores de transitorios',
  'Bloqueos y cubiertas',
  'Conmutación',
  'Cajas',
  'Cables y displays',
  'Reactores',
  'Controladores',
];

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();

// Grupo: la primera regla que coincide con la descripción (o la subfamilia).
const GROUP_RULES = [
  ['Contactos auxiliares', /CONTACTO AUXILIAR|CONTACTOS AUXILIARES/],
  ['Relés de disparo', /RELE DE (DISPARO|CIERRE|MINIMA)|SOBRE\/BAJO TENSION/],
  ['Bobinas', /^BOBINA/],
  ['Mandos motorizados', /MANDO MOTORIZADO/],
  ['Manijas y mandos a puerta', /MANIJA|MANDO EN PUERTA/],
  ['Enclavamientos mecánicos', /ENCLAVAMIENTO/],
  ['Terminales prolongados', /TERMINAL/],
  ['Polos y barras de neutro y tierra', /NEUTRO|BARRA DE TIERRA/],
  ['Temporizadores', /TEMPORIZADOR/],
  ['Supresores de transitorios', /SUPRESOR/],
  ['Bloqueos y cubiertas', /BLOQUEO|CANDADO|COBERTOR|INTERFAZ SEPARADORA|TAPA/],
  ['Conmutación', /CONMUTACION/],
  ['Cajas', /CAJA VACIA|CASETINA/],
  ['Cables y displays', /CABLE|DISPLAY/],
  ['Reactores', /REACTOR/],
  ['Controladores', /CONTROLADOR/],
];

// Etiquetas: cada atributo da como mucho un valor. El orden es el de prioridad al mostrarlas.
const ATTRS = [
  // Montaje
  (d, sub) => (/FRONTAL MINI/.test(sub) ? 'Frontal mini'
    : /MONTAJE LATERAL/.test(d) ? 'Lateral'
    : /MONTAJE (SUPERIOR|FRONTAL)/.test(d) ? 'Frontal'
    : /RIEL DIN/.test(sub) && /NEUTRO|TIERRA|CONTACTO/.test(sub) ? 'Riel DIN'
    : /FRENTE DE TABLERO/.test(sub) ? 'Frente de tablero'
    : null),
  // Lado
  (d) => (/- DERECHO/.test(d) ? 'Derecho' : /- IZQUIERDO/.test(d) ? 'Izquierdo' : null),
  // Función
  (d) => (/POSICION Y ABIERTO POR FALLA/.test(d) ? 'Posición + falla'
    : /ABIERTO POR FALLA/.test(d) ? 'Falla'
    : /CONTACTO AUXILIAR DE POSICION/.test(d) ? 'Posición'
    : /SOBRE\/BAJO TENSION/.test(d) ? 'Sobre y baja tensión'
    : /MINIMA TENSION.*RETARDO/.test(d) ? 'Mínima tensión con retardo'
    : /MINIMA TENSION AUTOALIMENTADO/.test(d) ? 'Mínima tensión autoalimentado'
    : /MINIMA TENSION/.test(d) ? 'Mínima tensión'
    : /RELE DE CIERRE/.test(d) ? 'Cierre remoto'
    : /RELE DE DISPARO REMOTO/.test(d) ? 'Disparo remoto'
    : /NEUTRO ANTICIPADO/.test(d) ? 'Neutro anticipado'
    : /BARRA DE NEUTRO/.test(d) ? 'Barra de neutro'
    : /BARRA DE TIERRA/.test(d) ? 'Barra de tierra'
    : /- NEUTRO -/.test(d) ? 'Polo neutro'
    : /RET\.? DESCONEXION/.test(d) ? 'Retardo a la desconexión'
    : /RET\.? CONEXION/.test(d) ? 'Retardo a la conexión'
    : null),
  // Polos
  (d) => (/TETRAPOLAR|4 POLOS/.test(d) ? 'Tetrapolar' : /TRIPOLAR|3 POLOS/.test(d) ? 'Tripolar' : null),
  // Tensión de bobina
  (d) => {
    const m = d.match(/(?:BOB:\s*|- )(\d+(?:-\d+)?\s*V(?:CA|CC|AC)?(?:\/(?:\d+\s*)?V?C[AC])?)/);
    if (!m) return null;
    return m[1].replace(/\s+/g, '').replace(/VAC/, 'VCA').replace(/(\d)V/g, '$1 V').replace(/\/(\d)/g, ' / $1');
  },
];

/** @returns {{ group: string, tags: string[] }} */
export function classifyAccessory({ desc, subfamilia }) {
  const d = norm(desc);
  const sub = norm(subfamilia);
  const group = GROUP_RULES.find(([, re]) => re.test(d) || re.test(sub))?.[0] ?? subfamilia;
  // Prioridad al mostrar (máximo 2 en la ficha): función, montaje, tensión, polos, lado.
  const [montaje, lado, funcion, polos, tension] = ATTRS.map((f) => f(d, sub));
  const tags = [funcion, montaje, tension, polos, lado].filter(Boolean);
  return { group, tags };
}
