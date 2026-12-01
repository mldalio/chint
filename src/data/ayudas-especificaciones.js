// Textos de ayuda (tooltip) de cada característica de la pestaña Especificaciones.
// BORRADOR PROVISORIO (decisión 2026-12-01 en docs/decisiones.md): la base no tiene un campo con la explicación de
// cada característica. Estos textos los redactó Claude para que el equipo los revise y corrija; se borran cuando
// exista el campo. Una característica sin texto no muestra el ícono de info.
// Claves: las mismas de SPEC_GROUPS (grupos-especificaciones.js).
export const SPEC_HELP = {
  // Generales
  SKU: 'Código del producto. Sirve para pedirlo o buscarlo en el catálogo.',
  U_Corriente: 'Corriente nominal (In): la corriente que el equipo conduce en forma permanente sin superar sus límites.',
  U_Polos: 'Cantidad de conductores que el equipo conecta o protege a la vez (fases y, si corresponde, neutro).',
  U_Contactos_Auxiliares: 'Contactos de señalización o mando que trae el equipo: NA (normalmente abierto) y NC (normalmente cerrado).',
  U_Potencia: 'Potencia nominal del equipo o de la carga que puede manejar.',
  U_Potencia_HP: 'Potencia nominal del motor expresada en caballos de fuerza (HP).',
  U_Cat_Empleo: 'Tipo de carga y servicio para el que está ensayado el equipo según IEC 60947 (por ejemplo AC-3: motores de jaula; AC-1: cargas resistivas).',
  U_Categoria: 'Categoría de uso del equipo según su norma.',
  U_Tipo_proteccion: 'Tipo de protección o curva de disparo. En termomagnéticas, la curva (B, C, D) indica a cuántas veces la corriente nominal dispara la protección magnética.',
  U_Clase_disparo: 'Tiempo máximo de disparo del relé térmico ante una sobrecarga al arrancar (clase 10: hasta 10 s a 7,2 veces la corriente de ajuste).',
  U_Sensibilidad_fuga: 'Corriente de fuga a tierra a la que dispara la protección diferencial. 30 mA protege a las personas; valores mayores protegen instalaciones.',
  U_activacion: 'Qué hace que el contacto o el dispositivo cambie de estado (posición, falla u otra señal).',
  U_Pantalla: 'Tipo de pantalla del equipo para ver mediciones, parámetros y alarmas.',
  U_Comunicacion: 'Puerto o protocolo para conectar el equipo a un sistema de control o supervisión (por ejemplo RS485 Modbus).',
  U_Entradas_Salidas: 'Entradas y salidas de control del equipo (digitales, analógicas y a relé).',

  // Eléctricas
  U_Tension: 'Tensión nominal de trabajo (Ue) o de alimentación del equipo.',
  U_Tension_asilamiento: 'Tensión nominal de aislamiento (Ui): la tensión máxima para la que está diseñado el aislamiento del equipo.',
  U_Tension_impulse_withstand: 'Tensión de impulso que el equipo soporta sin dañarse (Uimp), por ejemplo ante sobretensiones de origen atmosférico.',
  U_Frecuencia_principal: 'Frecuencia de la red de alimentación con la que funciona el equipo.',
  U_Frecuencia_salida: 'Rango de frecuencia que el equipo entrega al motor para regular su velocidad.',
  U_vida_electrica: 'Cantidad de maniobras que el equipo hace con carga antes de necesitar mantenimiento o reemplazo.',
  U_Ciclos_Electricos: 'Cantidad de maniobras que el equipo hace con carga antes de necesitar mantenimiento o reemplazo.',
  U_Corr_Cortocircuito: 'Poder de corte: la corriente de cortocircuito máxima que el equipo puede interrumpir sin dañarse.',
  U_Corriente_admisible_corta_duracion: 'Corriente que el equipo soporta durante un tiempo corto (por ejemplo 1 s) sin dañarse (Icw).',
  U_Corriente_limite: 'Límite de corriente que aplica el equipo durante el arranque del motor.',
  U_Tension_arranque_out: 'Tensión inicial que el equipo aplica al motor al comenzar el arranque.',
  U_Par_arranque: 'Par (torque) que el equipo puede entregar al motor a baja velocidad, respecto del par nominal.',
  U_Modulo_frenado: 'Si el equipo trae incorporada la unidad de frenado dinámico o si se agrega por separado.',
  U_Presicion_medicion: 'Clase de precisión de la medición: el error máximo, en porcentaje.',
  U_Tiempo_transferencia: 'Tiempo que tarda el equipo en pasar la carga de una fuente de alimentación a la otra.',
  U_Modo_conexion: 'Por dónde se conecta la alimentación al equipo (superior, inferior o indistinta).',

  // Mecánicas e instalación
  U_Tipo_Montaje: 'Cómo y dónde se fija el equipo (riel DIN, panel, lateral u otro).',
  DIMENSIONS: 'Medidas exteriores del equipo: ancho × alto × profundidad.',
  WEIGHT: 'Peso del equipo sin embalaje.',
  U_Dimensiones: 'Medidas exteriores del equipo.',
  U_Proteccion_IP: 'Grado de protección IP: el primer número indica la protección contra sólidos y el segundo, contra el agua.',
  U_Clase_proteccion: 'Clase o tipo de protección del equipo según su norma.',
  U_Vida_mecanica: 'Cantidad de maniobras sin carga que el equipo soporta antes de desgastarse.',
  U_Ciclos_Mecanicos: 'Cantidad de maniobras sin carga que el equipo soporta antes de desgastarse.',
  U_Vida_util: 'Tiempo de funcionamiento estimado del equipo.',
  U_Temperatura: 'Rango de temperatura ambiente en el que el equipo funciona correctamente.',
  U_Humedad_relativa: 'Humedad ambiente máxima admitida para el funcionamiento del equipo.',
  U_Altitud: 'Altura máxima sobre el nivel del mar a la que el equipo funciona sin reducir sus valores nominales.',
  U_Nivel_contaminacion: 'Grado de contaminación del ambiente (polvo, humedad) para el que está preparado el equipo. El grado 3 es el habitual en la industria.',
  U_Categoria_instalacion: 'Categoría de sobretensión o de instalación: indica en qué punto de la instalación se puede usar el equipo.',
  U_Seccion_cable: 'Rango de sección de cable que admiten los bornes del equipo.',
  U_Refrigeracion: 'Cómo se disipa el calor del equipo (natural o con ventilador).',

  // Normas y certificaciones
  U_Norma: 'Norma técnica que cumple el equipo.',
  U_Certificados: 'Certificaciones y marcas de conformidad que tiene el equipo.',
};
