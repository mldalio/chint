// Textos de ayuda (tooltip) de cada característica de la pestaña Especificaciones.
// BORRADOR PROVISORIO (decisión 2026-12-01 en docs/decisiones.md): la base no tiene un campo con la explicación de
// cada característica. Estos textos los redactó Claude para que el equipo los revise y corrija; se borran cuando
// exista el campo. Una característica sin texto no muestra el ícono de info.
// Claves: las mismas de SPEC_GROUPS (grupos-especificaciones.js), campos de especificaciones en Typesense.
export const SPEC_HELP = {
  // Generales
  SKU: 'Código del producto. Sirve para pedirlo o buscarlo en el catálogo.',
  corriente: 'Corriente nominal (In): la corriente que el equipo conduce en forma permanente sin superar sus límites.',
  polos: 'Cantidad de conductores que el equipo conecta o protege a la vez (fases y, si corresponde, neutro).',
  contactos_auxiliares: 'Contactos de señalización o mando que trae el equipo: NA (normalmente abierto) y NC (normalmente cerrado).',
  potencia: 'Potencia nominal del equipo o de la carga que puede manejar.',
  potencia_hp: 'Potencia nominal del motor expresada en caballos de fuerza (HP).',
  cat_empleo: 'Tipo de carga y servicio para el que está ensayado el equipo según IEC 60947 (por ejemplo AC-3: motores de jaula; AC-1: cargas resistivas).',
  categoria: 'Categoría de uso del equipo según su norma.',
  tipo_proteccion: 'Tipo de protección o curva de disparo. En termomagnéticas, la curva (B, C, D) indica a cuántas veces la corriente nominal dispara la protección magnética.',
  clase_disparo: 'Tiempo máximo de disparo del relé térmico ante una sobrecarga al arrancar (clase 10: hasta 10 s a 7,2 veces la corriente de ajuste).',
  sensibilidad_fuga: 'Corriente de fuga a tierra a la que dispara la protección diferencial. 30 mA protege a las personas; valores mayores protegen instalaciones.',
  activacion: 'Qué hace que el contacto o el dispositivo cambie de estado (posición, falla u otra señal).',
  pantalla: 'Tipo de pantalla del equipo para ver mediciones, parámetros y alarmas.',
  comunicacion: 'Puerto o protocolo para conectar el equipo a un sistema de control o supervisión (por ejemplo RS485 Modbus).',
  entradas_salidas: 'Entradas y salidas de control del equipo (digitales, analógicas y a relé).',

  // Eléctricas
  tension: 'Tensión nominal de trabajo (Ue) o de alimentación del equipo.',
  tension_aislamiento: 'Tensión nominal de aislamiento (Ui): la tensión máxima para la que está diseñado el aislamiento del equipo.',
  tension_impulse_withstand: 'Tensión de impulso que el equipo soporta sin dañarse (Uimp), por ejemplo ante sobretensiones de origen atmosférico.',
  frecuencia_principal: 'Frecuencia de la red de alimentación con la que funciona el equipo.',
  frecuencia_salida: 'Rango de frecuencia que el equipo entrega al motor para regular su velocidad.',
  vida_electrica: 'Cantidad de maniobras que el equipo hace con carga antes de necesitar mantenimiento o reemplazo.',
  ciclos_electricos: 'Cantidad de maniobras que el equipo hace con carga antes de necesitar mantenimiento o reemplazo.',
  corr_cortocircuito: 'Poder de corte: la corriente de cortocircuito máxima que el equipo puede interrumpir sin dañarse.',
  corriente_admisible_corta_duracion: 'Corriente que el equipo soporta durante un tiempo corto (por ejemplo 1 s) sin dañarse (Icw).',
  corriente_limite: 'Límite de corriente que aplica el equipo durante el arranque del motor.',
  tension_arranque_out: 'Tensión inicial que el equipo aplica al motor al comenzar el arranque.',
  par_arranque: 'Par (torque) que el equipo puede entregar al motor a baja velocidad, respecto del par nominal.',
  modulo_frenado: 'Si el equipo trae incorporada la unidad de frenado dinámico o si se agrega por separado.',
  precision_medicion: 'Clase de precisión de la medición: el error máximo, en porcentaje.',
  tiempo_transferencia: 'Tiempo que tarda el equipo en pasar la carga de una fuente de alimentación a la otra.',
  modo_conexion: 'Por dónde se conecta la alimentación al equipo (superior, inferior o indistinta).',

  // Mecánicas e instalación
  tipo_montaje: 'Cómo y dónde se fija el equipo (riel DIN, panel, lateral u otro).',
  DIMENSIONS: 'Medidas exteriores del equipo: ancho × alto × profundidad.',
  WEIGHT: 'Peso del equipo sin embalaje.',
  dimensiones: 'Medidas exteriores del equipo.',
  ip: 'Grado de protección IP: el primer número indica la protección contra sólidos y el segundo, contra el agua.',
  clase_proteccion: 'Clase o tipo de protección del equipo según su norma.',
  vida_mecanica: 'Cantidad de maniobras sin carga que el equipo soporta antes de desgastarse.',
  ciclos_mecanicos: 'Cantidad de maniobras sin carga que el equipo soporta antes de desgastarse.',
  vida_util: 'Tiempo de funcionamiento estimado del equipo.',
  temperatura: 'Rango de temperatura ambiente en el que el equipo funciona correctamente.',
  humedad_relativa: 'Humedad ambiente máxima admitida para el funcionamiento del equipo.',
  altitud: 'Altura máxima sobre el nivel del mar a la que el equipo funciona sin reducir sus valores nominales.',
  nivel_contaminacion: 'Grado de contaminación del ambiente (polvo, humedad) para el que está preparado el equipo. El grado 3 es el habitual en la industria.',
  categoria_instalacion: 'Categoría de sobretensión o de instalación: indica en qué punto de la instalación se puede usar el equipo.',
  seccion_cable: 'Rango de sección de cable que admiten los bornes del equipo.',
  refrigeracion: 'Cómo se disipa el calor del equipo (natural o con ventilador).',

  // Normas y certificaciones
  norma: 'Norma técnica que cumple el equipo.',
  certificados: 'Certificaciones y marcas de conformidad que tiene el equipo.',
};
