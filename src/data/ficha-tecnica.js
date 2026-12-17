// PDF de la ficha técnica, armado en el navegador con lo que ya muestra la ficha
// (categoría, SKU, descripción, foto y grupos de especificaciones).
// El modelo es la ficha de Coresa: «Ficha Técnica» con el logo, categoría y código,
// la descripción en texto, la foto al costado y tablas con barra azul.
// Los trazos del logo son los de src/components/logo/logo-lg.svg.
// Helvetica porque el PDF no puede incrustar Futura BT (fuente con licencia).

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const M = 40;
const BOTTOM = 64;

const BLUE = [0, 102 / 255, 179 / 255]; // #0066B3, el azul del logo
const RED = [237 / 255, 28 / 255, 36 / 255]; // #ED1C24, el punto de la i
const INK = [0.12, 0.14, 0.16];
const LABEL = [0.28, 0.31, 0.34];
const BAR = [58 / 255, 110 / 255, 165 / 255]; // #3a6ea5, la barra de las tablas
const LINK = [26 / 255, 92 / 255, 173 / 255]; // #1a5cad
const ZEBRA = [0.91, 0.92, 0.93];
const WHITE = [1, 1, 1];

const LOGO = [
  { fill: BLUE, d: 'M23.2465 22.4066C23.2465 23.8117 22.0772 24.9649 20.6525 24.9649L10.298 24.9404C8.86877 24.9404 7.70094 23.7902 7.70094 22.3789V8.69327C7.70094 7.28816 8.86877 6.13489 10.298 6.13489L20.6525 6.16253C22.0772 6.16253 23.2465 7.30966 23.2465 8.71477V10.3364C23.2465 11.0274 23.783 11.5926 24.4663 11.5926L29.6986 11.568C30.3758 11.568 30.9306 11.0029 30.9306 10.3149V7.98227C30.9306 3.59033 27.2483 0 22.7497 0H8.17939C3.6808 0 0 3.59187 0 7.98227V23.0177C0 27.4097 3.67774 31 8.17939 31H22.7497C27.2514 31 30.9306 27.4081 30.9306 23.0177V19.3276C30.9306 18.6396 30.3773 18.0745 29.6986 18.0745L24.4663 18.0991C23.7892 18.0991 23.2465 18.6627 23.2465 19.3491V22.4066Z' },
  { fill: BLUE, d: 'M91.0892 0.176596H96.4453C97.0475 0.176596 97.5917 0.669538 97.5917 1.32679V29.6625C97.5917 30.3259 97.046 30.8188 96.4453 30.8188H94.4291C91.7678 30.8434 91.0341 30.8557 89.4475 29.3799L74.7411 11.3868V29.6625C74.7411 30.3259 74.1893 30.8188 73.5901 30.8188H68.234C67.6286 30.8188 67.0829 30.3259 67.0829 29.6625V1.32679C67.0829 0.724821 67.6286 0.176596 68.234 0.176596H69.9719C72.7937 0.176596 74.1067 0.164311 76.1214 2.59216L89.9137 19.4504V1.32679C89.9137 0.724821 90.4854 0.176596 91.0892 0.176596Z' },
  { fill: BLUE, d: 'M34.4643 0.176595H39.8235C40.4258 0.176595 40.9715 0.724819 40.9715 1.32679V11.6571H62.5121C63.55 11.6571 63.7717 11.9304 63.7717 12.9194V29.6655C63.7717 30.2736 63.2259 30.8249 62.6222 30.8249H57.2645C56.6623 30.8249 56.1196 30.2721 56.1196 29.6655V17.8058H40.9715V29.6655C40.9715 30.3289 40.4258 30.8249 39.8235 30.8249H34.4643C33.8055 30.8249 33.3164 30.2721 33.3164 29.6655V1.32679C33.3164 0.724819 33.8636 0.176595 34.4643 0.176595Z' },
  { fill: RED, d: 'M57.2677 0H62.6223C62.9601 0 63.2857 0.139743 63.5196 0.377768C63.7443 0.603508 63.8864 0.916779 63.8864 1.27151V6.64933C63.8864 6.9841 63.7366 7.30044 63.5058 7.54C63.2765 7.77342 62.9571 7.92084 62.6223 7.92084H57.2677C56.9131 7.92084 56.6013 7.77803 56.3781 7.55536C56.1427 7.32041 56.0021 6.99024 56.0021 6.64933V1.27151C56.0021 0.918314 56.1488 0.605043 56.372 0.377768C56.6059 0.138208 56.9238 0 57.2677 0Z' },
  { fill: BLUE, d: 'M129.47 0.176595C130.124 0.176595 130.618 0.724819 130.618 1.32679V5.17511C130.618 5.78015 130.124 6.32531 129.47 6.32531H119.19V29.6655C119.19 30.2736 118.7 30.8249 118.042 30.8249H112.685C112.081 30.8249 111.593 30.2721 111.593 29.6655V6.32684H101.257C100.656 6.32684 100.108 5.83083 100.108 5.17665V1.32679C100.108 0.669536 100.656 0.176595 101.257 0.176595H129.47Z' },
];

// Anchos de Helvetica (unidades AFM / 1000) para 32–126. La negrita mide un poco más.
const WIDTHS = {
  32: 278, 33: 278, 34: 355, 35: 556, 36: 556, 37: 889, 38: 667, 39: 191, 40: 333, 41: 333, 42: 389, 43: 584,
  44: 278, 45: 333, 46: 278, 47: 278, 48: 556, 49: 556, 50: 556, 51: 556, 52: 556, 53: 556, 54: 556, 55: 556,
  56: 556, 57: 556, 58: 278, 59: 278, 60: 584, 61: 584, 62: 584, 63: 556, 64: 1015, 65: 667, 66: 667, 67: 722,
  68: 722, 69: 667, 70: 611, 71: 778, 72: 722, 73: 278, 74: 500, 75: 667, 76: 556, 77: 833, 78: 722, 79: 778,
  80: 667, 81: 778, 82: 722, 83: 667, 84: 611, 85: 722, 86: 667, 87: 944, 88: 667, 89: 667, 90: 611, 91: 278,
  92: 278, 93: 278, 94: 469, 95: 556, 96: 333, 97: 556, 98: 556, 99: 500, 100: 556, 101: 556, 102: 278, 103: 556,
  104: 556, 105: 222, 106: 222, 107: 500, 108: 222, 109: 833, 110: 556, 111: 556, 112: 556, 113: 556, 114: 333,
  115: 500, 116: 278, 117: 556, 118: 500, 119: 722, 120: 500, 121: 500, 122: 500, 123: 334, 124: 260, 125: 334, 126: 584,
};

const FOLD = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U', Ü: 'U', Ñ: 'N', á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u', ñ: 'n', '\u00BF': '?', '\u00A1': '!' };

const WIN = {
  '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, '‰': 0x89, 'Š': 0x8A, '‹': 0x8B, 'Œ': 0x8C,
  'Ž': 0x8E, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98, '™': 0x99,
  'š': 0x9A, '›': 0x9B, 'œ': 0x9C, 'ž': 0x9E, 'Ÿ': 0x9F,
};

const fmt = (v) => (Math.round(v * 100) / 100).toString();
const rgb = (c) => c.map(fmt).join(' ');

function textWidth(str, size, bold) {
  let units = 0;
  for (const ch of glyphs(str)) {
    const base = FOLD[ch] ?? ch.normalize('NFD').replace(/\p{M}/gu, '');
    const code = (base || ch).codePointAt(0);
    units += WIDTHS[code] ?? 520;
  }
  return (units / 1000) * size * (bold ? 1.08 : 1);
}

function wrap(text, size, bold, maxW) {
  const words = glyphs(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  const push = (s) => { if (s) lines.push(s); };
  for (const word of words) {
    if (textWidth(word, size, bold) > maxW) {
      push(line);
      line = '';
      const bits = word.split(/(?<=[/\-?&=])/);
      for (const bit of bits) {
        if (textWidth(bit, size, bold) > maxW) {
          for (const ch of bit) {
            if (line && textWidth(line + ch, size, bold) > maxW) {
              push(line);
              line = ch;
            } else line += ch;
          }
          continue;
        }
        if (line && textWidth(line + bit, size, bold) > maxW) {
          push(line);
          line = bit;
        } else line += bit;
      }
      continue;
    }
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, size, bold) > maxW) {
      push(line);
      line = word;
    } else line = next;
  }
  push(line);
  return lines.length ? lines : [''];
}

function glyphs(str) {
  return String(str ?? '').replaceAll('\u2264', '<=').replaceAll('\u2265', '>=');
}

function pdfLiteral(str) {
  let s = '(';
  for (const ch of glyphs(str)) {
    let b = WIN[ch];
    if (b == null) {
      const c = ch.codePointAt(0);
      b = c >= 32 && c <= 255 && !(c >= 0x7F && c <= 0x9F) ? c : 0x3F;
    }
    if (b === 0x28 || b === 0x29 || b === 0x5C) s += `\\${String.fromCharCode(b)}`;
    else if (b < 32 || b > 126) s += `\\${b.toString(8).padStart(3, '0')}`;
    else s += String.fromCharCode(b);
  }
  return `${s})`;
}

function svgOps(d, map) {
  const tokens = d.match(/[MLHVCSQTAZ]|-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) ?? [];
  const isCmd = (t) => /[MLHVCSQTAZ]/.test(t);
  let i = 0;
  let cmd = '';
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  const ops = [];
  const num = () => parseFloat(tokens[i++]);
  const pt = (px, py) => {
    const [a, b] = map(px, py);
    return `${fmt(a)} ${fmt(b)}`;
  };
  while (i < tokens.length) {
    if (isCmd(tokens[i])) cmd = tokens[i++];
    if (cmd === 'Z' || cmd === 'z') {
      ops.push('h');
      x = sx;
      y = sy;
      continue;
    }
    if (i >= tokens.length || isCmd(tokens[i])) continue;
    const rel = cmd === cmd.toLowerCase();
    const absX = (v) => (rel ? x + v : v);
    const absY = (v) => (rel ? y + v : v);
    const up = cmd.toUpperCase();
    if (up === 'M' || up === 'L') {
      x = absX(num());
      y = absY(num());
      if (up === 'M') {
        sx = x;
        sy = y;
        ops.push(`${pt(x, y)} m`);
        cmd = rel ? 'l' : 'L';
      } else ops.push(`${pt(x, y)} l`);
    } else if (up === 'H') {
      x = absX(num());
      ops.push(`${pt(x, y)} l`);
    } else if (up === 'V') {
      y = absY(num());
      ops.push(`${pt(x, y)} l`);
    } else if (up === 'C') {
      const x1 = absX(num());
      const y1 = absY(num());
      const x2 = absX(num());
      const y2 = absY(num());
      x = absX(num());
      y = absY(num());
      ops.push(`${pt(x1, y1)} ${pt(x2, y2)} ${pt(x, y)} c`);
    } else {
      break;
    }
  }
  return ops.join(' ');
}

function paintLogo(page, right, top, height) {
  const scale = height / 31;
  const width = 130.618 * scale;
  const x0 = right - width;
  const map = (sx, sy) => [x0 + sx * scale, PAGE_H - top - sy * scale];
  for (const part of LOGO) page.raw(`${rgb(part.fill)} rg ${svgOps(part.d, map)} f*`);
  return width;
}

function Page() {
  this.ops = [];
  this.annots = [];
}
Page.prototype.raw = function raw(s) { this.ops.push(s); };
Page.prototype.fill = function fill(x, y, w, h, color) {
  this.ops.push(`${rgb(color)} rg ${fmt(x)} ${fmt(PAGE_H - y - h)} ${fmt(w)} ${fmt(h)} re f`);
};
Page.prototype.stroke = function stroke(x, y, w, h, color, width) {
  this.ops.push(`${rgb(color)} RG ${fmt(width)} w ${fmt(x)} ${fmt(PAGE_H - y - h)} ${fmt(w)} ${fmt(h)} re S`);
};
Page.prototype.rule = function rule(x1, x2, y, color, width) {
  const pdfY = PAGE_H - y;
  this.ops.push(`${rgb(color)} RG ${fmt(width)} w ${fmt(x1)} ${fmt(pdfY)} m ${fmt(x2)} ${fmt(pdfY)} l S`);
};
Page.prototype.text = function text(str, x, baseline, size, font, color, spacing = 0) {
  const track = spacing ? `${fmt(spacing)} Tc ` : '0 Tc ';
  this.ops.push(`BT /${font} ${fmt(size)} Tf ${track}${rgb(color)} rg 1 0 0 1 ${fmt(x)} ${fmt(PAGE_H - baseline)} Tm ${pdfLiteral(str)} Tj ET`);
};
Page.prototype.image = function image(x, y, w, h) {
  this.ops.push(`q ${fmt(w)} 0 0 ${fmt(h)} ${fmt(x)} ${fmt(PAGE_H - y - h)} cm /Im0 Do Q`);
};

const contentW = PAGE_W - M * 2;

function header(page, sheet, first) {
  const top = 30;
  const logoH = 22;
  const logoW = paintLogo(page, PAGE_W - M, top - 2, logoH);
  page.text('Ficha Técnica', M, top + 15, 10, 'F2', BLUE);
  const ruleY = top + 18;
  page.rule(M, PAGE_W - M - logoW - 14, ruleY, BLUE, 0.6);
  let y = ruleY + 20;
  if (!first && sheet.sku) {
    page.text(sheet.sku, M, y + 9, 9, 'F2', BLUE);
    y += 16;
  }
  return y;
}

function paintIdentity(page, sheet, image, y) {
  const category = sheet.category || sheet.eyebrow;
  const hasImage = Boolean(image?.width && image?.height);
  const photoW = 190;
  const gap = 18;
  const leftW = hasImage ? contentW - photoW - gap : contentW;
  const catSize = 12;
  const titleSize = 26;
  const descSize = 10;
  const catLines = category ? wrap(category, catSize, true, leftW) : [];
  const titleLines = wrap(sheet.sku || '', titleSize, true, leftW);
  const descLines = sheet.description ? wrap(sheet.description, descSize, false, leftW) : [];

  const lines = [];
  let rel = 0;
  catLines.forEach((line) => {
    lines.push({ line, size: catSize, font: 'F2', color: BLUE, base: rel + 10 });
    rel += 14;
  });
  if (catLines.length) rel += 2;
  titleLines.forEach((line) => {
    lines.push({ line, size: titleSize, font: 'F2', color: BLUE, base: rel + 22 });
    rel += 28;
  });
  if (descLines.length) rel += 18;
  descLines.forEach((line) => {
    lines.push({ line, size: descSize, font: 'F1', color: INK, base: rel + 9 });
    rel += 13;
  });
  const textH = rel;

  let dw = 0;
  let dh = 0;
  if (hasImage) {
    const scale = Math.min(photoW / image.width, 210 / image.height);
    dw = image.width * scale;
    dh = image.height * scale;
  }
  const textShift = hasImage ? Math.max(0, (dh - textH) / 2) : 0;
  const imageShift = hasImage ? Math.max(0, (textH - dh) / 2) : 0;
  lines.forEach((item) => {
    page.text(item.line, M, y + textShift + item.base, item.size, item.font, item.color);
  });
  if (hasImage) {
    const boxX = PAGE_W - M - photoW;
    page.image(boxX + (photoW - dw) / 2, y + imageShift, dw, dh);
  }
  return y + Math.max(textH, dh) + 22;
}

function linkCaption(label) {
  const name = String(label ?? '').trim();
  if (!name) return 'Ver';
  return `Ver ${name.charAt(0).toLowerCase()}${name.slice(1)}`;
}

const CORESA_MARK = "M16.2508 13.4731C12.5684 13.4731 9.89131 16.2311 9.89131 19.5984V19.6323C9.89131 19.9201 9.91716 20.2009 9.95494 20.478C9.95494 20.4966 9.95352 20.5096 9.95607 20.5358C10.0208 21.2231 9.44162 21.8245 9.18937 22.07C9.18937 22.0692 9.1888 22.0686 9.18852 22.0681C8.31159 22.8346 7.49376 23.3212 6.2055 23.3212C4.15935 23.3212 2.7444 21.6291 2.7444 19.5987V19.5649C2.7444 17.5345 4.19372 15.8762 6.2055 15.8762C7.30428 15.8762 8.1866 16.3087 9.03796 17.0242L10.268 14.8641C9.27147 14.0623 8.09087 13.4734 6.22255 13.4734C2.5572 13.4731 0 16.2311 0 19.5984V19.6323C0 23.0334 2.60833 25.7238 6.12085 25.7238C9.14761 25.7238 10.8688 23.7579 11.1418 23.3319C12.2633 24.7841 14.0589 25.7238 16.217 25.7238C19.8996 25.7238 22.4955 22.9654 22.4955 19.5984V19.5646C22.4955 16.1976 19.9337 13.4731 16.2508 13.4731ZM19.8315 19.6323C19.8315 21.6627 18.3654 23.3209 16.2508 23.3209C14.1362 23.3209 12.6363 21.6288 12.6363 19.5984V19.5646C12.6363 17.5342 14.1026 15.8759 16.217 15.8759C18.3313 15.8759 19.8315 17.568 19.8315 19.5984V19.6323ZM60.2211 16.5652C60.9173 16.5897 61.4863 16.0445 61.4644 15.3538C61.4454 14.7499 60.9591 14.252 60.3512 14.2112C59.6515 14.1641 59.0697 14.7062 59.0683 15.3902C59.0672 16.0228 59.5842 16.5427 60.2211 16.5652ZM60.3165 14.4398C60.7733 14.4626 61.1562 14.8105 61.2184 15.2608C61.2983 15.839 60.8415 16.3456 60.2668 16.3456C59.7364 16.3456 59.3061 15.9137 59.3061 15.3924C59.3061 14.8711 59.7637 14.4122 60.3168 14.4401M60.035 15.4993H60.2125L60.5361 16.0716H60.8378L60.4662 15.4728C60.6602 15.4299 60.7838 15.3019 60.7838 15.1037C60.7838 14.8097 60.5304 14.7025 60.2719 14.7025H59.787V16.0716H60.0347V15.4993H60.035ZM60.035 14.9109H60.2611C60.3907 14.9109 60.5361 14.9484 60.5361 15.0981C60.5361 15.2639 60.3745 15.3016 60.2344 15.3016H60.035V14.9112V14.9109ZM23.6485 6.79855C24.0147 6.46108 24.3936 6.14477 24.7822 5.8479L24.9285 5.73795C24.9777 5.7013 25.0254 5.66352 25.0757 5.62969C25.1748 5.55978 25.2742 5.48986 25.3731 5.42022C25.4739 5.35369 25.5748 5.28716 25.6754 5.22062L25.7506 5.171L25.8273 5.12392L25.9807 5.03032C26.3906 4.78251 26.8094 4.55838 27.2357 4.36273C27.517 4.23558 27.8013 4.12084 28.088 4.01822C27.8868 4.37739 27.7127 4.73741 27.5525 5.09855C27.3622 5.52876 27.1926 5.96039 27.0372 6.39427C26.7261 7.26175 26.4679 8.13768 26.2372 9.02179C26.006 9.90534 25.8043 10.7973 25.6225 11.6967C25.6001 11.8089 25.5776 11.9208 25.5558 12.0333H28.47C28.6251 11.2493 28.7959 10.476 28.9879 9.72068C29.1984 8.89831 29.4322 8.09483 29.7026 7.33053C29.8378 6.94853 29.9819 6.57611 30.1378 6.22145C30.2938 5.86735 30.4608 5.52848 30.64 5.22485C30.7295 5.07318 30.8216 4.92996 30.9147 4.80027C31.0079 4.672 31.1025 4.55528 31.192 4.46253C31.2809 4.36809 31.365 4.29986 31.4266 4.25842C31.457 4.23868 31.4815 4.22628 31.4968 4.21923C31.5002 4.21754 31.503 4.21641 31.5056 4.21557C31.5101 4.21726 31.5155 4.21951 31.5226 4.22261C31.5405 4.23107 31.5672 4.24686 31.5991 4.26885C31.6624 4.31198 31.7465 4.38472 31.8331 4.47747C31.9203 4.56938 32.0112 4.68328 32.1007 4.80648C32.2791 5.05626 32.4501 5.34918 32.6075 5.65845C32.7646 5.96856 32.9103 6.29588 33.0447 6.63024C33.3131 7.30037 33.5412 7.99672 33.7438 8.69363C33.946 9.39111 34.1213 10.0911 34.2776 10.7844C34.3719 11.2033 34.4594 11.62 34.5415 12.0333H37.4552C37.1952 10.7054 36.8819 9.32937 36.4663 7.9096C36.2408 7.14728 35.9848 6.37312 35.6658 5.58628C35.5047 5.19299 35.3295 4.79548 35.1249 4.39487C35.0607 4.26913 34.9931 4.14283 34.9227 4.01681C34.9718 4.03429 35.0207 4.05205 35.0695 4.07009C35.1704 4.10984 35.2715 4.14931 35.3721 4.18878C35.4721 4.22966 35.5709 4.27477 35.6701 4.31734C35.7698 4.35822 35.8669 4.40643 35.9644 4.45294C36.0615 4.50003 36.1598 4.54429 36.2544 4.59644C36.3498 4.64663 36.4456 4.69624 36.5407 4.74643C36.6345 4.79971 36.7282 4.85271 36.8217 4.90571L36.8916 4.94546L36.9606 4.98775C37.0066 5.01566 37.0521 5.04386 37.0981 5.07205C37.1438 5.09968 37.1896 5.12787 37.2353 5.15578C37.2813 5.18341 37.3253 5.21442 37.3702 5.24346C37.46 5.30266 37.5492 5.36158 37.6387 5.42022C37.7262 5.48196 37.8137 5.54371 37.9011 5.60516C37.9892 5.66521 38.0733 5.73175 38.1591 5.79546C38.244 5.86002 38.3307 5.92176 38.4133 5.98971C38.4963 6.05624 38.5795 6.12278 38.6622 6.18903C38.7445 6.25613 38.8247 6.32632 38.9056 6.39455L39.0269 6.49689C39.067 6.53185 39.1056 6.56765 39.1454 6.60289C39.2241 6.67365 39.3025 6.74413 39.3809 6.81462C39.4573 6.88763 39.5337 6.96037 39.6098 7.03282L39.724 7.14136L39.8354 7.25357C39.9092 7.328 39.9831 7.40243 40.0567 7.47657C40.1285 7.55297 40.2004 7.62881 40.2717 7.70493C40.8438 8.31275 41.3631 8.95582 41.842 9.61073C42.4213 10.4027 42.9354 11.216 43.3956 12.0333H46.6621C45.9744 10.6725 45.1574 9.28736 44.1564 7.93526C43.6115 7.20057 43.017 6.47292 42.3534 5.77573C42.2701 5.68861 42.1869 5.6015 42.1037 5.51382C42.0176 5.4284 41.9315 5.34269 41.8452 5.25643C41.8017 5.21357 41.7588 5.17072 41.7153 5.12759C41.6707 5.08558 41.6262 5.04357 41.5816 5.00129C41.4924 4.91727 41.4029 4.83326 41.3128 4.7484C41.2216 4.66692 41.1296 4.58517 41.0381 4.50313C41.0589 4.51102 41.0799 4.51891 41.1003 4.52653C42.1122 4.90769 43.0868 5.33649 44.0123 5.81773C44.9381 6.29757 45.8193 6.81969 46.6528 7.37536C47.4871 7.9299 48.2697 8.52279 49.004 9.13738C49.7383 9.75225 50.4235 10.3905 51.059 11.0435C51.3766 11.3702 51.6819 11.7001 51.9751 12.033H55.714C54.9516 11.0212 54.0943 10.0167 53.1361 9.04237C52.4299 8.32403 51.6691 7.62232 50.8542 6.94712C50.0392 6.27219 49.1708 5.6218 48.2464 5.01369C47.3226 4.40417 46.3463 3.83215 45.3205 3.30749L45.2245 3.25759L45.1276 3.20966C45.0628 3.17809 44.9978 3.14595 44.933 3.11437C44.8029 3.05066 44.6725 2.98723 44.5421 2.92323C44.41 2.86233 44.2774 2.80144 44.145 2.74026C44.0788 2.70981 44.0123 2.67908 43.9459 2.64864C43.8794 2.61762 43.8115 2.59 43.7445 2.56039C43.6098 2.50204 43.4746 2.44368 43.3394 2.3856L43.238 2.34162L43.1354 2.29962C43.067 2.27227 42.9985 2.24436 42.9297 2.21673C42.7923 2.16147 42.6553 2.10481 42.5167 2.05096C42.3775 1.99852 42.238 1.94637 42.0983 1.89365C42.0281 1.86771 41.9582 1.84121 41.8883 1.81499C41.8179 1.78905 41.7469 1.76509 41.6761 1.74028C41.5347 1.69094 41.3926 1.64189 41.2503 1.59227C41.1796 1.5669 41.1077 1.54406 41.0359 1.52123C40.964 1.49811 40.8918 1.47471 40.82 1.45187C40.7478 1.42876 40.6759 1.40564 40.6038 1.38252C40.5313 1.35968 40.4595 1.33544 40.3865 1.31486C40.2407 1.27201 40.0947 1.22915 39.9484 1.1863C39.8754 1.16516 39.8024 1.1426 39.7289 1.1223C39.655 1.10257 39.5811 1.08284 39.5073 1.06282C39.3593 1.02335 39.211 0.983881 39.0627 0.944129C38.9136 0.906634 38.7639 0.871675 38.6139 0.835025C38.3148 0.760033 38.0111 0.698292 37.7071 0.63204C37.5557 0.597928 37.4023 0.571427 37.2492 0.541825C37.0958 0.513351 36.9427 0.482621 36.7884 0.455838C36.6339 0.430465 36.4794 0.40481 36.324 0.379719C36.2464 0.367033 36.1689 0.354346 36.0913 0.341378C36.0135 0.330665 35.9354 0.319951 35.8573 0.308956C35.7013 0.28753 35.5448 0.26554 35.388 0.244114C35.2309 0.224098 35.0735 0.207746 34.9156 0.189421C34.6005 0.150516 34.2827 0.125988 33.9645 0.097796C33.8054 0.0822902 33.6458 0.0752422 33.4856 0.0642472C33.3256 0.0549437 33.1651 0.0433848 33.0046 0.0357729C32.8441 0.0298525 32.6828 0.0239321 32.5217 0.0180118C32.4413 0.0149106 32.3606 0.0120914 32.28 0.00899022C32.1993 0.00814445 32.1183 0.00701675 32.0377 0.00617098C31.876 0.00419752 31.7138 0.00222406 31.5516 0.000250598C31.5474 0.000250598 31.4886 -0.000313248 31.4735 0.000250598L31.4156 0.00109637L31.2991 0.00250598C31.2215 0.00335175 31.144 0.00419752 31.0664 0.00532522C30.9889 0.00617098 30.911 0.00701675 30.8335 0.00814445L30.775 0.00870829C30.7562 0.00870829 30.7355 0.00927214 30.7145 0.0101179L30.5892 0.0146287C30.4222 0.020831 30.2548 0.0270333 30.0875 0.0332356L29.962 0.0377464L29.839 0.0453583C29.7572 0.0504329 29.6751 0.0555075 29.5932 0.0605822C29.5111 0.0656568 29.4293 0.0707314 29.3472 0.075806C29.2651 0.0811625 29.183 0.0856733 29.101 0.0935672C28.7726 0.123169 28.443 0.147414 28.1138 0.188011C27.9493 0.2069 27.784 0.223816 27.6192 0.245242C27.4545 0.268078 27.2894 0.290913 27.1244 0.313749C27.042 0.32559 26.9591 0.335457 26.877 0.34899C26.7946 0.362522 26.7122 0.376054 26.6295 0.389586C26.4648 0.416933 26.2992 0.44287 26.1341 0.471908C25.9697 0.503483 25.8046 0.534495 25.6396 0.565788C25.5572 0.581858 25.4742 0.595672 25.3921 0.613997C25.3098 0.631758 25.2277 0.649238 25.1453 0.667281C24.4854 0.80345 23.8292 0.972322 23.1733 1.15444C23.0102 1.20237 22.8466 1.2503 22.683 1.29851L22.5602 1.33431L22.4381 1.3735C22.3569 1.39944 22.2756 1.42565 22.1941 1.45159C21.8674 1.55252 21.5453 1.66839 21.2206 1.78088C21.1393 1.80822 21.0595 1.84036 20.9788 1.86996L20.7377 1.96046L20.4959 2.05124C20.4155 2.08169 20.3363 2.11524 20.2562 2.1471C20.0965 2.21166 19.9366 2.2765 19.7761 2.34134C19.6176 2.40985 19.4591 2.47835 19.3 2.54714C16.7632 3.65764 14.3396 5.13915 12.1488 6.95558C10.3575 8.43934 8.72122 10.1455 7.2986 12.033H11.0378C11.9548 10.9922 12.9468 10.0257 13.9995 9.14471C15.9738 7.49151 18.1603 6.13913 20.4516 5.12279C20.5953 5.05993 20.7388 4.99734 20.882 4.93475C21.0268 4.87583 21.1714 4.81691 21.316 4.75799C21.3885 4.72895 21.46 4.69822 21.5328 4.67031L21.7515 4.5877L21.9697 4.50482C21.9697 4.50482 21.9719 4.50397 21.9731 4.50369C21.8884 4.57812 21.8041 4.65339 21.7208 4.72951C21.2922 5.12364 20.8797 5.53525 20.4837 5.9618C20.088 6.38919 19.7124 6.83407 19.3494 7.28966C19.2599 7.4044 19.1704 7.51914 19.0807 7.63417C18.9926 7.75032 18.9068 7.8676 18.8196 7.98431C18.7764 8.04324 18.7321 8.10103 18.6901 8.16052L18.5637 8.33897L18.4375 8.51743L18.3745 8.6068L18.3131 8.69702C18.2319 8.81796 18.1503 8.93862 18.0688 9.05957C17.9881 9.18108 17.9106 9.304 17.8316 9.42663L17.7132 9.61101L17.599 9.79736C17.5231 9.92197 17.4453 10.0452 17.3711 10.1709C17.2976 10.2969 17.224 10.423 17.1504 10.5487L17.095 10.6431L17.0416 10.7387L16.9348 10.9298C16.7905 11.1841 16.6564 11.4432 16.5187 11.7012C16.4624 11.812 16.4062 11.9225 16.3502 12.0333H19.615L19.6571 11.9608C19.7227 11.8467 19.7886 11.7328 19.8542 11.6186C19.9201 11.5047 19.9897 11.3936 20.057 11.2808L20.1587 11.1125L20.2638 10.947C20.3343 10.8368 20.403 10.7257 20.4746 10.6163C20.5468 10.5081 20.6189 10.3996 20.6911 10.2913L20.745 10.2101L20.801 10.1303L20.9126 9.97075L21.024 9.81146C21.0609 9.75817 21.1001 9.70715 21.1382 9.65471C21.2149 9.5504 21.2902 9.4458 21.3674 9.3429C21.4458 9.24085 21.5242 9.13879 21.6026 9.0373C21.9202 8.63387 22.2472 8.24171 22.5889 7.86816C22.9312 7.49546 23.2846 7.13798 23.6494 6.79883M31.4968 4.21246C31.4968 4.21246 31.4982 4.21303 31.4988 4.21303C31.4982 4.21303 31.4976 4.21303 31.4971 4.21303C31.4894 4.21359 31.4817 4.21359 31.4744 4.21303C31.4579 4.21303 31.4886 4.21218 31.4968 4.2119M57.4145 14.6166C57.1349 13.9819 56.5029 13.5715 55.8049 13.5715H46.6056C43.7962 13.5715 42.4252 14.7175 42.4252 16.5573C42.4252 17.9263 43.1811 18.9768 44.4186 19.6912L46.5369 20.8798C47.6399 21.5378 47.8035 21.7503 47.8035 22.266C47.8035 22.9773 47.0922 23.2025 45.7133 23.2025H36.8046V20.7151H41.4611V18.3969H36.8046V15.994H42.0131V13.6758H34.196V23.2025H32.6595C32.2635 23.2025 31.8928 23.0086 31.6689 22.6844L30.7085 21.2905C32.226 20.732 33.2663 19.5308 33.2663 17.6185V17.5849C33.2663 16.4677 32.9081 15.5373 32.2433 14.8776C31.459 14.0992 30.2827 13.6761 28.7649 13.6761H23.3088V25.5969H25.9347V21.7303H27.9979L29.4986 23.9544C30.1588 24.9333 31.2678 25.5208 32.4547 25.5208H46.3877C48.9918 25.5208 50.4715 24.1554 50.4715 22.4233C50.4715 21.0484 49.765 19.9909 48.3171 19.1197L46.1127 17.8776C45.3716 17.4333 45.0767 17.0569 45.0767 16.6303C45.0767 16.0453 45.5423 15.7944 46.2554 15.7944H53.6946L49.8477 25.5932L52.5532 25.5972L53.5133 22.9426H58.3385L59.4828 25.5972H62.2524L57.4153 14.6168L57.4145 14.6166ZM30.6057 17.7538C30.6057 18.7521 29.8725 19.429 28.5936 19.429H25.9339V16.0276H28.5425C29.8214 16.0276 30.6057 16.6033 30.6057 17.72V17.7535V17.7538ZM54.3445 20.6432L55.6146 17.0941L55.7331 16.7397L55.8839 17.0941L57.3741 20.6432H54.3448H54.3445Z";

function paintFooter(page) {
  const height = 24;
  const scale = height / 26;
  const width = 63 * scale;
  const top = PAGE_H - 18 - height;
  const x0 = (PAGE_W - width) / 2;
  const map = (sx, sy) => [x0 + sx * scale, PAGE_H - top - sy * scale];
  page.raw(`0 0 0 rg ${svgOps(CORESA_MARK, map)} f*`);
}

function rowMetrics(row, labelW, valueW) {
  const label = wrap(row.label, 10, false, labelW);
  const value = wrap(row.value, 10, false, valueW);
  const lines = Math.max(label.length, value.length, 1);
  return { label, value, h: lines * 13 + 10 };
}

function paintBar(page, title, y) {
  page.fill(M, y, contentW, 22, BAR);
  page.text(title, M + 10, y + 15, 11, 'F2', WHITE);
  return y + 22;
}

function paintRow(page, row, y, index, labelW, valueW) {
  const { label, value, h } = rowMetrics(row, labelW, valueW);
  if (index % 2 === 1) page.fill(M, y, contentW, h, ZEBRA);
  const labelTop = y + 15 + Math.max(0, value.length - label.length) * 6.5;
  label.forEach((line, i) => page.text(line, M + 12, labelTop + i * 13, 10, 'F1', LABEL));
  const valueTop = y + 15 + Math.max(0, label.length - value.length) * 6.5;
  value.forEach((line, i) => {
    const x = M + contentW - 12 - textWidth(line, 10, false);
    page.text(line, x, valueTop + i * 13, 10, 'F1', INK);
  });
  return h;
}

/**
 * Bytes del PDF.
 * @param {{ sku: string, eyebrow?: string|null, description?: string|null, groups?: Array<{ title: string, rows: Array<{ label: string, value: string }> }> }} sheet
 * @param {{ data: Uint8Array, width: number, height: number, components?: number }|null} image JPEG de la foto
 */
export function buildFichaPdf(sheet, image = null) {
  const pages = [];
  let page = null;
  let y = 0;
  const open = (first) => {
    if (page) pages.push(page);
    page = new Page();
    page.hasImage = Boolean(first && image);
    y = header(page, sheet, first);
  };
  const room = (h) => y + h <= PAGE_H - BOTTOM;

  open(true);
  y = paintIdentity(page, sheet, image, y);

  const labelW = contentW * 0.46;
  const valueW = contentW - labelW - 28;
  const specs = (sheet.groups ?? [])
    .flatMap((g) => g.rows ?? [])
    .filter((r) => String(r.value ?? '').trim() && String(r.label).trim().toLowerCase() !== 'sku');
  const links = (sheet.links ?? []).filter((l) => l?.href);

  const paintTable = (title, rows, linked) => {
    if (!rows.length) return;
    const firstH = rowMetrics(rows[0], labelW, valueW).h;
    if (!room(22 + firstH)) open(false);
    y = paintBar(page, title, y);
    rows.forEach((row, index) => {
      const h = rowMetrics(row, labelW, valueW).h;
      if (!room(h)) {
        open(false);
        y = paintBar(page, title, y);
      }
      if (linked) y += paintLinkRow(page, row, y, index, labelW, valueW);
      else y += paintRow(page, row, y, index, labelW, valueW);
    });
    y += 16;
  };

  paintTable('Información Física', specs, false);
  paintTable('Links Útiles', links.map((l) => ({ label: l.label, value: linkCaption(l.label), href: l.href })), true);
  if (page) paintFooter(page);

  if (page) pages.push(page);
  return assemble(pages, image);
}

function paintLinkRow(page, row, y, index, labelW, valueW) {
  const { label, value, h } = rowMetrics(row, labelW, valueW);
  if (index % 2 === 1) page.fill(M, y, contentW, h, ZEBRA);
  const labelTop = y + 15 + Math.max(0, value.length - label.length) * 6.5;
  label.forEach((line, i) => page.text(line, M + 12, labelTop + i * 13, 10, 'F1', LABEL));
  const valueTop = y + 15 + Math.max(0, label.length - value.length) * 6.5;
  let minX = PAGE_W - M;
  let maxX = M;
  value.forEach((line, i) => {
    const w = textWidth(line, 10, false);
    const x = M + contentW - 12 - w;
    const base = valueTop + i * 13;
    page.text(line, x, base, 10, 'F1', LINK);
    page.rule(x, x + w, base + 1.6, LINK, 0.4);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x + w);
  });
  page.annots.push({ x: minX, y: y + 2, w: maxX - minX, h: h - 4, url: row.href || row.value });
  return h;
}

function assemble(pages, image) {
  let id = 1;
  const catalogId = id++;
  const pagesId = id++;
  const fontId = id++;
  const boldId = id++;
  const imageId = image ? id++ : null;
  const pageIds = pages.map(() => id++);
  const contentIds = pages.map(() => id++);
  const annotIds = pages.map((p) => (p.annots ?? []).map(() => id++));

  const objects = new Map();
  const set = (n, body) => objects.set(n, body);
  set(catalogId, `<< /Type /Catalog /Pages ${pagesId} 0 R /OpenAction << /S /GoTo /D [${pageIds[0]} 0 R /Fit] >> /ViewerPreferences << /FitWindow true >> >>`);
  set(pagesId, `<< /Type /Pages /Count ${pages.length} /Kids [${pageIds.map((n) => `${n} 0 R`).join(' ')}] >>`);
  set(fontId, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  set(boldId, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

  const streams = pages.map((p) => p.ops.join('\n'));
  pages.forEach((p, i) => {
    const xobj = p.hasImage && imageId ? ` /XObject << /Im0 ${imageId} 0 R >>` : '';
    const resources = `<< /Font << /F1 ${fontId} 0 R /F2 ${boldId} 0 R >>${xobj} >>`;
    const annots = annotIds[i].length ? ` /Annots [${annotIds[i].map((n) => `${n} 0 R`).join(' ')}]` : '';
    set(pageIds[i], `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${fmt(PAGE_W)} ${fmt(PAGE_H)}] /Resources ${resources} /Contents ${contentIds[i]} 0 R${annots} >>`);
    set(contentIds[i], streams[i]);
    p.annots.forEach((a, k) => {
      const y1 = PAGE_H - a.y - a.h;
      const uri = String(a.url).replace(/\\/g, '\\\\').replace(/[()]/g, (c) => `\\${c}`);
      set(annotIds[i][k], `<< /Type /Annot /Subtype /Link /Rect [${fmt(a.x)} ${fmt(y1)} ${fmt(a.x + a.w)} ${fmt(y1 + a.h)}] /Border [0 0 0] /A << /S /URI /URI (${uri}) /NewWindow true >> >>`);
    });
  });

  const chunks = [enc('%PDF-1.4\n')];
  const offsets = [0];
  let cursor = chunks[0].length;
  const pushObj = (n, bytes) => {
    offsets[n] = cursor;
    const head = enc(`${n} 0 obj\n`);
    const tail = enc('\nendobj\n');
    const part = concat([head, bytes, tail]);
    chunks.push(part);
    cursor += part.length;
  };

  for (let n = 1; n < id; n++) {
    if (n === imageId) {
      const cs = image.components === 1 ? 'DeviceGray' : image.components === 4 ? 'DeviceCMYK' : 'DeviceRGB';
      const head = enc(`${n} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /${cs} /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.data.length} >>\nstream\n`);
      const tail = enc('\nendstream\nendobj\n');
      offsets[n] = cursor;
      const part = concat([head, image.data, tail]);
      chunks.push(part);
      cursor += part.length;
      continue;
    }
    const body = objects.get(n);
    if (contentIds.includes(n)) {
      const bytes = enc(body);
      pushObj(n, enc(`<< /Length ${bytes.length} >>\nstream\n${body}\nendstream`));
    } else {
      pushObj(n, enc(body));
    }
  }

  const xrefAt = cursor;
  let xref = `xref\n0 ${id}\n0000000000 65535 f \n`;
  for (let n = 1; n < id; n++) xref += `${String(offsets[n]).padStart(10, '0')} 00000 n \n`;
  xref += `trailer << /Size ${id} /Root ${catalogId} 0 R >>\nstartxref\n${xrefAt}\n%%EOF`;
  chunks.push(enc(xref));
  return concat(chunks);
}

const enc = (s) => new TextEncoder().encode(s);
function concat(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

function fileName(sku) {
  const clean = String(sku || 'producto').replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim();
  return `Ficha técnica ${clean}.pdf`;
}

function jpegSize(bytes) {
  let i = 2;
  while (i < bytes.length - 8) {
    if (bytes[i] !== 0xFF) { i += 1; continue; }
    const marker = bytes[i + 1];
    if (marker === 0xD8 || marker === 0xD9) { i += 2; continue; }
    const len = (bytes[i + 2] << 8) | bytes[i + 3];
    if (marker >= 0xC0 && marker <= 0xC2) {
      return {
        height: (bytes[i + 5] << 8) | bytes[i + 6],
        width: (bytes[i + 7] << 8) | bytes[i + 8],
        components: bytes[i + 9],
      };
    }
    if (!len) break;
    i += 2 + len;
  }
  return null;
}

const IMAGE_HOSTS = new Set(['s3.coresagroup.com', 'imagescoresabucket.s3.amazonaws.com']);
// El mismo CloudFront que usa la ficha de Macroarq: S3 no manda CORS y el JPEG
// pinta de negro el fondo transparente. WebP conserva el alfa; el canvas lo apoya en blanco.
const PDF_IMAGE = 'https://d1zltvqju4u8ql.cloudfront.net/fit-in/900x900/filters:format(webp)/';

function pdfImageUrl(url) {
  if (!url) return null;
  try {
    const u = new URL(url, typeof location !== 'undefined' ? location.href : undefined);
    if (u.protocol === 'https:' && IMAGE_HOSTS.has(u.hostname)) return PDF_IMAGE + u.pathname.replace(/^\//, '') + u.search;
  } catch { /* sin foto por esta vía */ }
  return null;
}

function readableImageUrl(url) {
  if (!url || typeof window === 'undefined') return null;
  const host = window.location.hostname;
  if (host !== 'localhost' && host !== '127.0.0.1') return null;
  try {
    const u = new URL(url, window.location.href);
    if (u.protocol === 'https:' && IMAGE_HOSTS.has(u.hostname)) return `/chint-img/${u.hostname}${u.pathname}${u.search}`;
  } catch { /* sin foto por esta vía */ }
  return null;
}

async function fetchImage(src) {
  const res = await fetch(src);
  if (!res.ok) return null;
  const data = new Uint8Array(await res.arrayBuffer());
  if (data[0] === 0xFF && data[1] === 0xD8) {
    const info = jpegSize(data);
    return info?.width ? { data, ...info } : null;
  }
  if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') return null;
  const type = data[0] === 0x89 ? 'image/png' : data[0] === 0x52 ? 'image/webp' : '';
  const bmp = await createImageBitmap(new Blob([data], type ? { type } : undefined));
  const max = 900;
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bmp.width * scale));
  canvas.height = Math.max(1, Math.round(bmp.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
  if (!blob) return null;
  return { data: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height, components: 3 };
}

async function loadImage(url) {
  if (!url || typeof fetch !== 'function') return null;
  for (const src of [...new Set([pdfImageUrl(url), readableImageUrl(url)].filter(Boolean))]) {
    try {
      const image = await fetchImage(src);
      if (image) return image;
    } catch { /* la siguiente fuente */ }
  }
  return null;
}

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Misma hoja que el PDF: encabezado, recuadros, foto y tablas con barra azul. */
export function fichaHtml(sheet) {
  const logo = LOGO.map((part) => {
    const fill = part.fill === RED ? '#ED1C24' : '#0066B3';
    return `<path fill="${fill}" fill-rule="evenodd" d="${part.d}"/>`;
  }).join('');
  const specs = (sheet.groups ?? [])
    .flatMap((g) => g.rows ?? [])
    .filter((r) => String(r.value ?? '').trim() && r.label.trim().toLowerCase() !== 'sku');
  const specRows = specs.map((r) => `<tr><td>${esc(r.label)}</td><td>${esc(r.value)}</td></tr>`).join('');
  const links = (sheet.links ?? []).filter((l) => l?.href);
  const linkRows = links.map((l) => `<tr><td>${esc(l.label)}</td><td><a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(linkCaption(l.label))}</a></td></tr>`).join('');
  const photo = sheet.image ? `<div class="photo"><img src="${esc(sheet.image)}" alt=""></div>` : '';
  const category = sheet.category || sheet.eyebrow;
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Ficha Técnica — ${esc(sheet.sku)}</title>
<style>
  * { box-sizing: border-box; }
  html { color-scheme: light; background: #fff; }
  body { margin: 0; background: #fff; color: #3a3a3a; font-family: Arial, Helvetica, sans-serif; }
  .sheet { width: 210mm; max-width: 100%; margin: 0 auto; padding: 14mm 16mm 18mm; }
  header { display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 0.6px solid #0066B3; padding-bottom: 4px; }
  header p { margin: 0 0 1px; color: #0066B3; font-size: 13px; font-weight: 600; }
  .cat { margin: 0; color: #0066B3; font-size: 15px; font-weight: 700; }
  h1 { margin: 4px 0 0; color: #0066B3; font-size: 32px; font-weight: 700; line-height: 1.1; }
  .mid { display: grid; grid-template-columns: ${photo ? '1fr 190px' : '1fr'}; gap: 22px; align-items: center; margin-top: 18px; }
  .desc { margin: 18px 0 0; font-size: 13px; line-height: 1.4; color: #333; }
  .photo { display: flex; align-items: center; justify-content: center; }
  .photo img { max-width: 180px; max-height: 200px; object-fit: contain; }
  h2 { margin: 22px 0 0; background: #3a6ea5; color: #fff; font-size: 14px; font-weight: 700; padding: 7px 12px; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 8px 14px; font-size: 13px; color: #333; vertical-align: middle; }
  td:last-child { text-align: right; }
  tr:nth-child(even) td { background: #e8eaec; }
  a { color: #1a5cad; }
  footer { margin-top: 36px; text-align: center; }
  footer img { width: 63px; height: 26px; }
</style></head><body><div class="sheet">
<header><p>Ficha Técnica</p><svg xmlns="http://www.w3.org/2000/svg" width="92" height="22" viewBox="0 0 130.618 31" aria-label="CHINT">${logo}</svg></header>
<div class="mid"><div>
${category ? `<p class="cat">${esc(category)}</p>` : ''}
<h1>${esc(sheet.sku)}</h1>
${sheet.description ? `<p class="desc">${esc(sheet.description)}</p>` : ''}
</div>${photo}</div>
${specRows ? `<h2>Información Física</h2><table>${specRows}</table>` : ''}
${linkRows ? `<h2>Links Útiles</h2><table>${linkRows}</table>` : ''}
<footer><img src="https://cdn.prod.website-files.com/674eb5c4242fba76abefe2f3/69b9aefdcd76a4148f045172_coresa-negro.svg" alt="Coresa"></footer>
</div></body></html>`;
}

/** Abre el PDF en otra pestaña. La ventana se abre en el clic, antes de armar el archivo, para que el navegador no la bloquee. */
// `sheet` puede ser una promesa (Descargas, modo documento: los datos se piden en el mismo clic).
export function openFichaTecnica(sheet) {
  if (!sheet) return;
  const win = window.open('', '_blank');
  if (!win) return;
  const doc = win.document;
  doc.title = 'Ficha Técnica';
  doc.body.textContent = 'Generando la ficha…';
  let data;
  Promise.resolve(sheet).then((s) => {
    if (!s?.sku) throw new Error('Sin datos de la ficha');
    data = s;
    doc.title = `Ficha Técnica — ${s.sku}`;
    return loadImage(s.image);
  }).then((image) => {
    sheet = data;
    const bytes = buildFichaPdf(sheet, image);
    const url = URL.createObjectURL(new File([bytes], fileName(sheet.sku), { type: 'application/pdf' }));
    win.location.replace(url);
  }).catch(() => {
    doc.body.textContent = 'No se pudo generar la ficha.';
  });
}

/** El clic en la fila abre la ficha en otra pestaña. */
export function bindFichaDownload(host, sheet) {
  host.addEventListener('click', (e) => {
    e.preventDefault();
    openFichaTecnica(sheet);
  });
}
