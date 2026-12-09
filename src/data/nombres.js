// Nombre visible de categorías, familias, subfamilias y tipos de producto (decisión 2026-12-09).
// Parten del código de la base (o del nombre de nombres-familias.json) y pasan por:
//   1. sentenceCase: minúsculas con la primera letra en mayúscula (los códigos de la base vienen en mayúsculas);
//   2. stripParent: se saca lo que repite el nombre del nivel superior («Seccionador Riel DIN» dentro de «Riel DIN»
//      queda «Seccionador»).
// Los códigos no cambian: slugs, claves y URLs siguen saliendo del código original.
import names from './nombres-familias.json';
import { sentenceCase, stripParent } from './texto.js';

/** Categoría (macro_familia). */
export const macroName = (code) => sentenceCase(names.macro?.[code] ?? code);

/** Familia. Con la categoría, sin lo que repite de ella («Riel DIN - conmutadora» → «Conmutadora»). */
export const familyName = (code, macroCode) => {
  const name = sentenceCase(names.familia?.[code] ?? code);
  return macroCode ? stripParent(name, [macroName(macroCode)]) : name;
};

/** Subfamilia o tipo de producto (agrupar_como), sin lo que repite de su categoría y su familia. */
export const typeName = (text, macroCode, familyCode) => {
  if (!text) return null;
  const parents = [macroCode && macroName(macroCode), familyCode && familyName(familyCode, macroCode)];
  return stripParent(sentenceCase(text), parents);
};
