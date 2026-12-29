// ZIP sin compresión (método «store»), armado en el navegador: lo usa Descargas para bajar varias fichas juntas. Los PDF
// llevan la foto en JPEG, que no se comprime más; así no hace falta una librería.
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

export function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Bloque binario: pares [valor, bytes] en little-endian. */
const record = (fields) => {
  const out = new Uint8Array(fields.reduce((n, [, size]) => n + size, 0));
  const view = new DataView(out.buffer);
  let o = 0;
  for (const [value, size] of fields) {
    if (size === 2) view.setUint16(o, value, true);
    else view.setUint32(o, value, true);
    o += size;
  }
  return out;
};

/**
 * @param {Array<{ name: string, bytes: Uint8Array }>} files nombres repetidos reciben «(2)», «(3)»…
 * @returns {Blob} application/zip
 */
export function zipBlob(files) {
  const encoder = new TextEncoder();
  const seen = new Map();
  const local = [];
  const central = [];
  let offset = 0;
  const now = new Date();
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  for (const file of files) {
    const times = (seen.get(file.name.toLowerCase()) ?? 0) + 1;
    seen.set(file.name.toLowerCase(), times);
    const name = encoder.encode(times > 1 ? file.name.replace(/(\.[^.]*)?$/, ` (${times})$1`) : file.name);
    // Campos comunes a los dos encabezados: versión, bit 11 (nombre en UTF-8), método 0, fecha, CRC y tamaños.
    const common = [[20, 2], [0x0800, 2], [0, 2], [time, 2], [date, 2], [crc32(file.bytes), 4], [file.bytes.length, 4], [file.bytes.length, 4], [name.length, 2], [0, 2]];
    const head = record([[0x04034b50, 4], ...common]);
    local.push(head, name, file.bytes);
    central.push(record([[0x02014b50, 4], [20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]]), name);
    offset += head.length + name.length + file.bytes.length;
  }
  const size = central.reduce((n, p) => n + p.length, 0);
  const end = record([[0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [offset, 4], [0, 2]]);
  return new Blob([...local, ...central, end], { type: 'application/zip' });
}
