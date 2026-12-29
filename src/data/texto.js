// Formato de los textos que vienen de la base (decisión 2026-12-09). Solo cambia lo que se muestra: los códigos de
// la base (SKU, familia, macro_familia) se siguen usando tal cual para slugs, claves y búsquedas.
//
//   sentenceCase(texto)         → minúsculas con mayúscula inicial, sin romper códigos ni siglas.
//   stripParent(texto, padres)  → saca del nombre lo que repite el de su nivel superior.

const LETTER = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ';
const RUN = new RegExp(`[${LETTER}]+`, 'g');
// Expresiones regulares creadas una sola vez: crearlas por palabra costaba ~220 ms de CPU en Mobile (auditoría AP-11).
const GLUED = new RegExp(`^(\\d+-)([${LETTER}]{4,})(\\W*)$`);
const ONE_LETTER = new RegExp(`[${LETTER}]`, 'g');
const MEANINGFUL = new RegExp(`[${LETTER}]{4,}|\\d`);
// Los mismos nombres (familias, tipos, descripciones) se repiten cientos de veces: el resultado se guarda por texto.
const sentenceCache = new Map();
const stripCache = new Map();

/**
 * Siglas, unidades y marca con su forma correcta (clave en minúsculas). Se aplican siempre, también a un texto que ya
 * viene en minúsculas. TODO (equipo): completar la lista a medida que aparezcan siglas.
 */
const KNOWN = {
  din: 'DIN', led: 'LED', plc: 'PLC', hmi: 'HMI', ip: 'IP', afdd: 'AFDD', usb: 'USB', ups: 'UPS', hp: 'HP',
  ac: 'AC', dc: 'DC', ca: 'CA', cc: 'CC', vca: 'VCA', vcc: 'VCC', vac: 'VAC', vdc: 'VDC', nh: 'NH', nf: 'NF',
  mm: 'mm', cm: 'cm', ka: 'kA', kw: 'kW', ma: 'mA', kvar: 'kVAr',
  chint: 'Chint',
};

const isUpper = (c) => c === c.toUpperCase();
const known = (s) => s.replace(RUN, (run) => KNOWN[run.toLowerCase()] ?? run);

/**
 * @param {string} token una palabra (sin espacios)
 * @param {boolean} shouting el texto viene casi todo en mayúsculas
 * @param {string|undefined} prev palabra anterior · @param {string|undefined} next palabra siguiente
 */
function formatToken(token, shouting, prev, next) {
  // «3-POLOS»: una palabra pegada a un número. El resto de los códigos («NXC-100», «380VCA», «1NA+1NC») no se toca.
  const glued = token.match(GLUED);
  if (glued) return glued[1] + glued[2].toLowerCase() + glued[3];
  if (/\d/.test(token)) return known(token);
  // El modelo que sigue a la marca («CHINT NXL») queda como viene.
  if (prev && /^chint\W*$/i.test(prev) && /^[A-ZÁÉÍÓÚÜÑ]{2,}\W*$/.test(token)) return known(token);
  // «Y», «O» y «A» sueltas son palabras, no letras de un código («Clase A» sí es un código).
  if (shouting && /^[YO]$/.test(token)) return token.toLowerCase();
  if (shouting && token === 'A' && !/^clase$/i.test(prev ?? '') && /^[A-ZÁÉÍÓÚÜÑ]{3,}\W*$/.test(next ?? '')) return 'a';
  return token.replace(RUN, (run) => {
    const k = KNOWN[run.toLowerCase()];
    if (k) return k;
    if (run !== run.toUpperCase()) return run;
    // En un texto que ya mezcla, solo se bajan las palabras largas en mayúsculas (las de 2 o 3 letras pueden ser siglas).
    return run.length >= (shouting ? 2 : 4) ? run.toLowerCase() : run;
  });
}

/**
 * Minúsculas con la primera letra en mayúscula. Un texto que viene casi todo en mayúsculas (≥ 60 % de sus letras) se
 * convierte entero; en uno que mezcla solo se bajan las palabras largas en mayúsculas. Quedan como vienen los códigos
 * (los que llevan números), las letras sueltas y las siglas conocidas.
 */
export function sentenceCase(input) {
  if (input === null || input === undefined) return input;
  const key = String(input);
  const cached = sentenceCache.get(key);
  if (cached !== undefined) return cached;
  const result = formatSentence(key);
  sentenceCache.set(key, result);
  return result;
}

function formatSentence(input) {
  const text = input.normalize('NFC').trim();
  if (!text) return text;
  const letters = text.match(ONE_LETTER) ?? [];
  const shouting = letters.length > 0 && letters.filter(isUpper).length / letters.length >= 0.6;
  const parts = text.split(/(\s+)/);
  const wordAt = parts.map((p, i) => (/^\s*$/.test(p) ? null : i)).filter((i) => i !== null);
  const out = parts.slice();
  wordAt.forEach((i, k) => {
    out[i] = formatToken(parts[i], shouting, parts[wordAt[k - 1]], parts[wordAt[k + 1]]);
  });
  const result = out.join('');
  return result.charAt(0).toUpperCase() + result.slice(1);
}

const plain = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Saca de `text` lo que repite el nombre de su nivel superior: «Seccionador Riel DIN» dentro de «Riel DIN» queda
 * «Seccionador»; «Riel DIN - conmutadora», «Conmutadora». Sin tildes ni mayúsculas, y los guiones y espacios del medio
 * valen igual. Si no queda nada con sentido (el nombre es igual al del padre, o queda solo una abreviatura como
 * «Acc.»), se deja el texto como está.
 * @param {string} text
 * @param {Array<string|null|undefined>} parents nombres ya formateados, del más general al más cercano
 */
export function stripParent(text, parents) {
  if (!text) return text;
  const key = `${text}\u0000${parents.map((p) => p ?? '').join('\u0000')}`;
  const cached = stripCache.get(key);
  if (cached !== undefined) return cached;
  const result = stripParentUncached(text, parents);
  stripCache.set(key, result);
  return result;
}

function stripParentUncached(text, parents) {
  let out = text;
  for (const parent of parents) {
    if (!parent || !out) continue;
    const words = plain(parent).trim().split(/[\s\-–]+/).filter(Boolean);
    if (!words.length) continue;
    const re = new RegExp(`(?<![A-Za-z0-9])${words.map(escape).join('[\\s\\-–]+')}(?![A-Za-z0-9])`, 'i');
    const hit = re.exec(plain(out));
    if (!hit) continue;
    const next = (out.slice(0, hit.index) + ' ' + out.slice(hit.index + hit[0].length))
      .replace(/\s{2,}/g, ' ')
      .replace(/^[\s\-–:,;/]+|[\s\-–:,;/]+$/g, '')
      .replace(/\s+([,;:])/g, '$1');
    if (MEANINGFUL.test(next)) out = next.charAt(0).toUpperCase() + next.slice(1);
  }
  return out;
}
