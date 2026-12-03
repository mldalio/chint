// Grupos de la pestaña Especificaciones (PROVISORIO, decisión 2026-12-01 en docs/decisiones.md).
// Los títulos y el orden son los de Figma (ficha 06, frame 534:11507). La base no tiene un campo que diga a qué grupo
// va cada característica: esta asignación se hizo analizando el CSV y se borra cuando exista el campo.
// Claves = campo de especificaciones en Typesense (la etiqueta visible es su nombre). Las filas «SKU»,
// «Dimensiones (an × al × pr)» y «Peso» usan las etiquetas de Figma (no son campos de especificaciones).
// Un campo que no está acá se muestra al final de «Generales» (src/data/productos.js).
export const SPEC_GROUPS = [
  {
    title: 'Generales',
    keys: [
      'SKU', 'corriente', 'polos', 'contactos_auxiliares', 'potencia', 'potencia_hp', 'cat_empleo', 'categoria',
      'tipo_proteccion', 'clase_disparo', 'sensibilidad_fuga', 'activacion', 'pantalla', 'comunicacion',
      'entradas_salidas',
    ],
  },
  {
    title: 'Eléctricas',
    keys: [
      'tension', 'tension_aislamiento', 'tension_impulse_withstand', 'frecuencia_principal', 'frecuencia_salida',
      'vida_electrica', 'ciclos_electricos', 'corr_cortocircuito', 'corriente_admisible_corta_duracion',
      'corriente_limite', 'tension_arranque_out', 'par_arranque', 'modulo_frenado', 'precision_medicion',
      'tiempo_transferencia', 'modo_conexion',
    ],
  },
  {
    title: 'Mecánicas e instalación',
    keys: [
      'tipo_montaje', 'DIMENSIONS', 'WEIGHT', 'dimensiones', 'ip', 'clase_proteccion', 'vida_mecanica',
      'ciclos_mecanicos', 'vida_util', 'temperatura', 'humedad_relativa', 'altitud', 'nivel_contaminacion',
      'categoria_instalacion', 'seccion_cable', 'refrigeracion',
    ],
  },
  { title: 'Normas y certificaciones', keys: ['norma', 'certificados', 'certificado'] },
];

/** Etiquetas de las filas que no son campos de especificaciones (textos de Figma). */
export const SPEC_LABELS = { SKU: 'SKU', DIMENSIONS: 'Dimensiones (an × al × pr)', WEIGHT: 'Peso' };
