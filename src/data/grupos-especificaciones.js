// Grupos de la pestaña Especificaciones (PROVISORIO, decisión 2026-12-01 en docs/decisiones.md).
// Los títulos y el orden son los de Figma (ficha 06, frame 534:11507). La base no tiene un campo que diga a qué grupo
// va cada característica: esta asignación de columnas se hizo analizando el CSV y se borra cuando exista el campo.
// Las filas «SKU», «Dimensiones (an × al × pr)» y «Peso» usan las etiquetas de Figma (no son columnas U_).
export const SPEC_GROUPS = [
  {
    title: 'Generales',
    keys: [
      'SKU', 'U_Corriente', 'U_Polos', 'U_Contactos_Auxiliares', 'U_Potencia', 'U_Potencia_HP', 'U_Cat_Empleo', 'U_Categoria',
      'U_Tipo_proteccion', 'U_Clase_disparo', 'U_Sensibilidad_fuga', 'U_activacion', 'U_Pantalla', 'U_Comunicacion',
      'U_Entradas_Salidas',
    ],
  },
  {
    title: 'Eléctricas',
    keys: [
      'U_Tension', 'U_Tension_asilamiento', 'U_Tension_impulse_withstand', 'U_Frecuencia_principal', 'U_Frecuencia_salida',
      'U_vida_electrica', 'U_Ciclos_Electricos', 'U_Corr_Cortocircuito', 'U_Corriente_admisible_corta_duracion',
      'U_Corriente_limite', 'U_Tension_arranque_out', 'U_Par_arranque', 'U_Modulo_frenado', 'U_Presicion_medicion',
      'U_Tiempo_transferencia', 'U_Modo_conexion',
    ],
  },
  {
    title: 'Mecánicas e instalación',
    keys: [
      'U_Tipo_Montaje', 'DIMENSIONS', 'WEIGHT', 'U_Dimensiones', 'U_Proteccion_IP', 'U_Clase_proteccion', 'U_Vida_mecanica',
      'U_Ciclos_Mecanicos', 'U_Vida_util', 'U_Temperatura', 'U_Humedad_relativa', 'U_Altitud', 'U_Nivel_contaminacion',
      'U_Categoria_instalacion', 'U_Seccion_cable', 'U_Refrigeracion',
    ],
  },
  { title: 'Normas y certificaciones', keys: ['U_Norma', 'U_Certificados'] },
];

/** Etiquetas de las filas que no son columnas U_ (textos de Figma). */
export const SPEC_LABELS = { SKU: 'SKU', DIMENSIONS: 'Dimensiones (an × al × pr)', WEIGHT: 'Peso' };
