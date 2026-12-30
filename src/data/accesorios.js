// Cómo se muestran los accesorios de la ficha (decisión 2026-12-30): un bloque por producto (una sola imagen) y, por
// variante, primero en qué se diferencia y después el SKU.
//
// TODO (equipo): la base va a traer la diferencia en columnas de atributo (attr 1, 2 y 3); hoy no existen. Mientras
// tanto PROVISORIO: se lee de la descripción y de los campos que ya hay (variantFacts). Cuando estén, se reemplaza.

const collator = new Intl.Collator('es', { numeric: true });
const cap = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
const COLOR = /\b(gris|amarill[oa]|azul|roj[oa]|verde|blanc[oa]|negr[oa])\b/i;
/** Texto de la base que no describe nada («Codigo incorrecto»). */
const BROKEN = /^c[oó]digo incorrecto/i;

const clean = (d) => {
  const t = String(d ?? '').replace(/\s*\(\d{4,}\)\s*/g, ' ').trim();
  return BROKEN.test(t) ? '' : t;
};

/** Nombre del producto, sin lo que cambia entre variantes: lo que la descripción dice antes del primer detalle. */
export function accessoryName(description) {
  const head = clean(description).split(/\s+-\s+|,|\s+p\/|\s+para\s+|\s+chint\b|\s+\(/i)[0];
  return cap(head.replace(COLOR, '').replace(/\s+/g, ' ').trim()) || null;
}

/** Datos que pueden diferenciar a una variante, en orden de prioridad. */
const FACTS = [
  ['contacts', (r) => (clean(r.description).match(/\d\s*N[AOC](?:\s*\/\s*N[AOC])?(?:\s+(?:de\s+)?(?:posici[oó]n|falla))?/gi) ?? [])
    .map((m) => m.replace(/N[Oo]\b/g, 'NA').replace(/n([aoc])/gi, (_, x) => `N${x.toUpperCase()}`)).join(' + ')],
  // Las bobinas de repuesto no traen el campo tensión: se lee del final de la descripción («… - 110V 50Hz»).
  ['voltage', (r) => r.attrs.tension ?? /^bobina\b.*?(\d+\s*V\b[^,(]*)/i.exec(clean(r.description))?.[1]?.trim()],
  ['current', (r) => r.attrs.corriente],
  ['power', (r) => r.attrs.potencia],
  ['poles', (r) => r.attrs.polos],
  ['delay', (r) => {
    const m = /\bret\.?\s*(desconexi|conexi)/i.exec(r.description ?? '');
    return m ? `A la ${m[1].toLowerCase()}ón` : null;
  }],
  ['color', (r) => cap(COLOR.exec(r.description ?? '')?.[1]?.toLowerCase() ?? '')],
  ['side', (r) => cap(/\b(izquierdo|derecho)\b/i.exec(r.description ?? '')?.[1]?.toLowerCase() ?? '')],
];

/** A las descripciones les quita las palabras que todas comparten al principio y al final. */
function distinctive(descriptions) {
  const texts = descriptions.map(clean);
  if (texts.length < 2) return texts;
  const trim = (t) => t.replace(/^[\s,;:\-–·+]+|[\s,;:\-–·]+$/g, '');
  const tokens = texts.map((d) => d.split(/\s+/));
  const low = (t, i) => t[i]?.toLowerCase();
  let head = 0;
  while (tokens.every((t) => t.length > head + 1 && low(t, head) === low(tokens[0], head))) head++;
  let tail = 0;
  while (tokens.every((t) => t.length - head > tail + 1 && low(t, t.length - 1 - tail) === low(tokens[0], tokens[0].length - 1 - tail))) tail++;
  return tokens.map((t, i) => cap(trim(t.slice(head, t.length - tail).join(' ')) || texts[i]));
}

/**
 * Texto principal de cada fila de un bloque. `plain`: no hay un dato corto que la diferencie y va la descripción.
 * Entre varias variantes se suman datos solo mientras sigan separando filas (si la tensión ya alcanza, no se repite
 * la corriente nominal). Una sola variante muestra sus contactos, su tensión de bobina y su lado, si los tiene.
 * @param {Array<{ description: string, attrs: object }>} rows
 * @returns {Array<{ label: string, plain: boolean }>}
 */
function variantLabels(rows) {
  const values = rows.map((r) => Object.fromEntries(FACTS.map(([k, get]) => [k, get(r) || ''])));
  let keys;
  if (rows.length === 1) {
    // La tensión y la corriente solo si la descripción las nombra como propias de la bobina o de la regulación.
    const d = rows[0].description ?? '';
    const applies = { voltage: /\bbob|\d\s*V(CA|CC)/i.test(d), current: /regulaci/i.test(d) };
    keys = ['contacts', 'voltage', 'current', 'side'].filter((k) => values[0][k] && applies[k] !== false);
  } else {
    keys = [];
    const distinct = (ks) => new Set(values.map((v) => ks.map((k) => v[k]).join('|'))).size;
    for (const [k] of FACTS) {
      if (keys.length < 3 && distinct([...keys, k]) > (keys.length ? distinct(keys) : 1)) keys.push(k);
    }
    // Si los datos no alcanzan para separar todas las filas, se usa la descripción.
    if (distinct(keys) < rows.length) keys = [];
  }
  const fallback = distinctive(rows.map((r) => r.description));
  return values.map((v, i) => {
    const label = keys.map((k) => v[k]).filter(Boolean).join(' · ');
    return label ? { label, plain: false } : { label: fallback[i], plain: true };
  });
}

/**
 * Filas de un grupo (una columna Compatible_N) → bloques, uno por producto. Con un solo bloque no lleva título: el
 * nombre ya está en el encabezado del grupo.
 * @param {Array<{ sku, slug, description, image, attrs }>} items
 * @returns {Array<{ title: string | null, image: string | null, rows: object[] }>}
 */
export function accessoryBlocksOf(items) {
  const blocks = new Map();
  const unnamed = [];
  for (const r of items) {
    const name = accessoryName(r.description);
    if (!name) { unnamed.push(r); continue; }
    const key = name.toLowerCase();
    if (!blocks.has(key)) blocks.set(key, { title: name, rows: [] });
    blocks.get(key).rows.push(r);
  }
  // Sin descripción útil no se arma un bloque aparte: va con el primero.
  if (unnamed.length) {
    const first = blocks.values().next().value;
    if (first) first.rows.push(...unnamed);
    else blocks.set('', { title: null, rows: unnamed });
  }
  const list = [...blocks.values()];
  return list.map((b) => {
    const labels = variantLabels(b.rows);
    const rows = b.rows
      .map((r, i) => ({ sku: r.sku, slug: r.slug, image: r.image, ...labels[i] }))
      .sort((a, b2) => collator.compare(a.label || a.sku, b2.label || b2.sku));
    return { title: list.length > 1 ? b.title : null, image: b.rows.find((r) => r.image)?.image ?? null, rows };
  });
}

/** Línea comercial de un SKU: «NXM-400S/4300B 315A» → «NXM», «NXB-63H 1P C6» → «NXB-63H». */
const lineOf = (sku) => /^(NXB-\d+H?|[A-Z]+\d*)/i.exec(sku)?.[1] ?? sku;

/** «3P» → «3 polos». Otro formato se muestra como viene. */
const polesText = (v) => (/^\dP$/i.test(v ?? '') ? `${v[0]} ${v[0] === '1' ? 'polo' : 'polos'}` : (v ?? null));

/** Rango de corrientes de una serie: «125–630 A». Null si los valores no son un número en amperes. */
function currentRange(members) {
  const values = members.map((p) => p.attrs.corriente).filter(Boolean);
  if (!values.length) return null;
  const numbers = values.map((v) => /^([\d.,]+)\s*A$/i.exec(v)?.[1]);
  if (numbers.some((n) => !n)) return new Set(values).size === 1 ? values[0] : null;
  const sorted = [...new Set(numbers)].sort((a, b) => parseFloat(a.replace(',', '.')) - parseFloat(b.replace(',', '.')));
  return sorted.length > 1 ? `${sorted[0]}–${sorted.at(-1)} A` : `${sorted[0]} A`;
}

/**
 * Compatibilidad: un bloque por familia y línea («Térmicas 6 kA · NXB-63», una imagen) y una fila por cantidad de polos,
 * no por SKU. La fila lleva a la ficha del primero; ahí el selector de variantes elige el resto.
 * Sin dato de polos, lo que distingue la fila es el rango de corriente.
 * @param {object[]} products productos del catálogo
 * @param {(p: object) => string} familyOf nombre visible de la familia
 * @param {(n: number) => string} variantsText
 * @returns {{ blocks: Array<{ title: string, image: string | null, rows: object[] }>, count: number }} count: filas
 */
export function compatibleBlocks(products, familyOf, variantsText) {
  const blocks = new Map();
  for (const p of products) {
    const title = [familyOf(p), lineOf(p.sku)].filter(Boolean).join(' · ');
    if (!blocks.has(title)) blocks.set(title, new Map());
    const rows = blocks.get(title);
    const poles = p.attrs.polos ?? '';
    if (!rows.has(poles)) rows.set(poles, []);
    rows.get(poles).push(p);
  }
  let count = 0;
  const list = [...blocks].sort((a, b) => collator.compare(a[0], b[0])).map(([title, byPoles]) => {
    const rows = [...byPoles].sort((a, b) => collator.compare(a[0], b[0])).map(([poles, members]) => {
      const sorted = [...members].sort((a, b) => collator.compare(a.sku, b.sku));
      const first = sorted[0];
      const range = currentRange(sorted);
      const label = polesText(poles || null) ?? range ?? first.sku;
      const amount = sorted.length > 1 ? variantsText(sorted.length) : first.sku;
      count++;
      return {
        slug: first.slug,
        sku: first.sku,
        image: sorted.find((p) => p.image)?.image ?? null,
        label,
        code: [range, amount].filter((v) => v && v !== label).join(' · '),
      };
    });
    return { title, image: rows.find((r) => r.image)?.image ?? null, rows };
  });
  return { blocks: list, count };
}
