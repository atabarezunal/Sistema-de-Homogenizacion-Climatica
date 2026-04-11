/**
 * Servicio de Interpolación - Homogenización de Datos Climáticos
 * 
 * Este servicio implementa el algoritmo de interpolación lineal para convertir
 * datos climáticos con timestamps irregulares a intervalos de 5 minutos.
 * 
 * REGLAS DE INTERPOLACIÓN:
 * ========================
 * | Dato Anterior | Dato Siguiente |        Acción              |
 * |---------------|----------------|----------------------------|
 * | < 5 min       | < 5 min        | Interpolación lineal       |
 * | < 2.5 min     | > 5 min        | Tomar dato anterior        |
 * | > 5 min       | < 2.5 min      | Tomar dato siguiente       |
 * | > 2.5 min     | > 5 min        | Colocar ND                 |
 * | > 5 min       | > 2.5 min      | Colocar ND                 |
 * 
 * FÓRMULA DE INTERPOLACIÓN LINEAL:
 * f(t) = v1 + (v2 - v1) * (t - t1) / (t2 - t1)
 */

// Constantes de tiempo en milisegundos
const CINCO_MINUTOS_MS = 5 * 60 * 1000;       
const DOS_Y_MEDIO_MINUTOS_MS = 2.5 * 60 * 1000;

// Variables numéricas que pueden interpolarse
const VARIABLES_NUMERICAS = [
  'temp',
  'vel_viento',
  'dir_viento',
  'presion',
  'humedad',
  'ppt_cincom',
  'rad_solar',
  'evt_cincom',
];

/**
 * Parsea una fecha desde diferentes formatos
 * @param {string|Date} fechaStr
 * @returns {Date} 
 */
export function parsearFecha(fechaStr) {
  if (fechaStr instanceof Date) return fechaStr;
  
  // Intentar parsear formato "DD/MM/YYYY HH:mm:ss"
  const matchDMY = fechaStr.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})/);
  if (matchDMY) {
    const [, dia, mes, anio, hora, minuto, segundo] = matchDMY;
    return new Date(anio, mes - 1, dia, hora, minuto, segundo);
  }
  
  // Intentar parsear formato ISO o estándar
  return new Date(fechaStr);
}

/**
 * Redondea una fecha al intervalo de 5 minutos más cercano (hacia abajo)
 * @param {Date} fecha - Fecha a redondear
 * @returns {Date} - Fecha redondeada
 */
function redondearACincoMinutos(fecha) {
  const minutos = fecha.getMinutes();
  const minutosRedondeados = Math.floor(minutos / 5) * 5;
  
  const fechaRedondeada = new Date(fecha);
  fechaRedondeada.setMinutes(minutosRedondeados);
  fechaRedondeada.setSeconds(0);
  fechaRedondeada.setMilliseconds(0);
  
  return fechaRedondeada;
}

/**
 * Genera todos los timestamps cincominutales entre dos fechas
 * @param {Date} fechaInicio - Fecha de inicio
 * @param {Date} fechaFin - Fecha de fin
 * @returns {Date[]} - Array de fechas cincominutales
 */
function generarTimestampsCincominutales(fechaInicio, fechaFin) {
  const timestamps = [];
  const inicio = redondearACincoMinutos(fechaInicio);
  const fin = redondearACincoMinutos(fechaFin);
  
  // Añadir 5 minutos al inicio si está antes de la fecha de inicio
  let current = new Date(inicio);
  if (current < fechaInicio) {
    current = new Date(current.getTime() + CINCO_MINUTOS_MS);
  }
  
  while (current <= fin) {
    timestamps.push(new Date(current));
    current = new Date(current.getTime() + CINCO_MINUTOS_MS);
  }
  
  return timestamps;
}