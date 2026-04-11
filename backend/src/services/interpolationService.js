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

/**
 * Calcula la diferencia en milisegundos entre dos fechas
 * @param {Date} fecha1 
 * @param {Date} fecha2 
 * @returns {number}
 */
function diferenciaMs(fecha1, fecha2) {
  return Math.abs(fecha1.getTime() - fecha2.getTime());
}

/**
 * Realiza interpolación lineal entre dos valores
 * @param {number} v1 - Valor anterior
 * @param {number} v2 - Valor siguiente
 * @param {Date} t1 - Tiempo del valor anterior
 * @param {Date} t2 - Tiempo del valor siguiente
 * @param {Date} t - Tiempo objetivo
 * @returns {number} - Valor interpolado
 */
function interpolarLineal(v1, v2, t1, t2, t) {
  const t1Ms = t1.getTime();
  const t2Ms = t2.getTime();
  const tMs = t.getTime();
  
  if (t2Ms === t1Ms) return v1;
  
  const resultado = v1 + (v2 - v1) * (tMs - t1Ms) / (t2Ms - t1Ms);
  
  // Redondear a 2 decimales
  return Math.round(resultado * 100) / 100;
}

/**
 * Verifica si un valor es numérico válido
 * @param {any} valor 
 * @returns {boolean}
 */
function esValorNumerico(valor) {
  if (valor === 'ND' || valor === undefined || valor === null) return false;
  return typeof valor === 'number' && !isNaN(valor);
}

/**
 * Encuentra el dato anterior mas cercano dentro del intervalo
 * @param {Array} datos - Datos originales ordenados por fecha
 * @param {Date} fechaObjetivo - Fecha cincominutal objetivo
 * @param {string} variable - Nombre de la variable
 * @returns {Object|null} - { dato, diferencia } o null
 */
function buscarDatoAnterior(datos, fechaObjetivo, variable) {
  const limiteInferior = new Date(fechaObjetivo.getTime() - CINCO_MINUTOS_MS);
  
  // Buscar el dato mas cercano que este antes o igual a la fecha objetivo
  // y dentro del intervalo de 5 minutos anterior
  for (let i = datos.length - 1; i >= 0; i--) {
    const dato = datos[i];
    const fechaDato = new Date(dato.fecha);
    
    if (fechaDato > fechaObjetivo) continue;
    if (fechaDato < limiteInferior) break;
    
    // valor valido para la variable
    if (esValorNumerico(dato[variable])) {
      return {
        dato,
        diferencia: diferenciaMs(fechaDato, fechaObjetivo),
        valor: dato[variable],
        fecha: fechaDato,
      };
    }
  }
  
  return null;
}

/**
 * Encuentra el dato siguiente mas cercano dentro del intervalo
 * @param {Array} datos - Datos originales ordenados por fecha
 * @param {Date} fechaObjetivo - Fecha cincominutal objetivo
 * @param {string} variable - Nombre de la variable a buscar
 * @returns {Object|null} - { dato, diferencia } o null
 */
function buscarDatoSiguiente(datos, fechaObjetivo, variable) {
  const limiteSuperior = new Date(fechaObjetivo.getTime() + CINCO_MINUTOS_MS);
  
  // Buscar el dato mas cercano que este despues de la fecha objetivo
  // y dentro del intervalo de 5 minutos siguiente
  for (let i = 0; i < datos.length; i++) {
    const dato = datos[i];
    const fechaDato = new Date(dato.fecha);
    
    if (fechaDato < fechaObjetivo) continue;
    if (fechaDato > limiteSuperior) break;
    
    // valor valido para la variable
    if (esValorNumerico(dato[variable])) {
      return {
        dato,
        diferencia: diferenciaMs(fechaDato, fechaObjetivo),
        valor: dato[variable],
        fecha: fechaDato,
      };
    }
  }
  
  return null;
}

/**
 * Determina el valor para una variable en un timestamp cincominutal
 * Aplica las reglas de interpolación definidas
 * @param {Array} datos - Datos originales
 * @param {Date} fechaObjetivo - Fecha cincominutal
 * @param {string} variable - Nombre de la variable
 * @returns {Object} - { valor, metodo }
 */
function calcularValorVariable(datos, fechaObjetivo, variable) {
  const datoAnterior = buscarDatoAnterior(datos, fechaObjetivo, variable);
  const datoSiguiente = buscarDatoSiguiente(datos, fechaObjetivo, variable);
  
  // Caso 1: Ambos datos disponibles y dentro de 5 minutos = Interpolación
  if (datoAnterior && datoSiguiente && 
      datoAnterior.diferencia < CINCO_MINUTOS_MS && 
      datoSiguiente.diferencia < CINCO_MINUTOS_MS) {
    
    // Si ambos son el mismo dato
    if (datoAnterior.fecha.getTime() === datoSiguiente.fecha.getTime()) {
      return { valor: datoAnterior.valor, metodo: 'original' };
    }
    
    const valorInterpolado = interpolarLineal(
      datoAnterior.valor,
      datoSiguiente.valor,
      datoAnterior.fecha,
      datoSiguiente.fecha,
      fechaObjetivo
    );
    
    return { valor: valorInterpolado, metodo: 'interpolacion' };
  }
  
  // Caso 2: Solo dato anterior disponible y cercano (< 2.5 min)
  if (datoAnterior && datoAnterior.diferencia < DOS_Y_MEDIO_MINUTOS_MS) {
    return { valor: datoAnterior.valor, metodo: 'dato_anterior' };
  }
  
  // Caso 3: Solo dato siguiente disponible y cercano (< 2.5 min)
  if (datoSiguiente && datoSiguiente.diferencia < DOS_Y_MEDIO_MINUTOS_MS) {
    return { valor: datoSiguiente.valor, metodo: 'dato_siguiente' };
  }
  
  // Caso 4: No hay datos suficientemente cercanos -> ND
  return { valor: 'ND', metodo: 'nd' };
}

/**
 * Obtiene la direccion rosa de los vientos basada en el angulo
 * @param {number} angulo - angulo en grados
 * @returns {string} - Dirección (N, NE, E, SE, S, SW, W, NW)
 */
function obtenerDireccionRosa(angulo) {
  if (angulo === 'ND' || angulo === undefined || angulo === null) return 'ND';
  
  // Normalizar ángulo a 0-360
  angulo = ((angulo % 360) + 360) % 360;
  
  const direcciones = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const indice = Math.round(angulo / 45) % 8;
  
  return direcciones[indice];
}

/**
 * Funcion principal de homogenizacion
 * Convierte datos con timestamps irregulares a intervalos de 5 minutos
 * @param {Array} datosOriginales - Array de registros climáticos
 * @returns {Object} - { datosProcesados, estadisticas }
 */
export function homogenizarDatos(datosOriginales) {
  const tiempoInicio = Date.now();
  
  // Validar entrada
  if (!Array.isArray(datosOriginales) || datosOriginales.length === 0) {
    throw new Error('Los datos originales deben ser un array no vacío');
  }
  
  // Parsear fechas y ordenar por fecha
  const datosParseados = datosOriginales.map(dato => ({
    ...dato,
    fecha: parsearFecha(dato.fecha),
  })).sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
  
  // Obtener rango de fechas
  const fechaInicio = datosParseados[0].fecha;
  const fechaFin = datosParseados[datosParseados.length - 1].fecha;
  
  // Generar timestamps cincominutales
  const timestampsCincominutales = generarTimestampsCincominutales(fechaInicio, fechaFin);
  
  // Estadisticas
  let registrosInterpolados = 0;
  let registrosND = 0;
  
  // Procesar cada timestamp cincominutal
  const datosProcesados = timestampsCincominutales.map(fechaObjetivo => {
    const registro = { fecha: fechaObjetivo };
    let metodoUsado = 'nd';
    
    // Procesar cada variable numerica
    for (const variable of VARIABLES_NUMERICAS) {
      const resultado = calcularValorVariable(datosParseados, fechaObjetivo, variable);
      registro[variable] = resultado.valor;
      
      // Actualizar el metodo usado
      if (resultado.metodo === 'interpolacion') {
        metodoUsado = 'interpolacion';
      } else if (resultado.metodo !== 'nd' && metodoUsado === 'nd') {
        metodoUsado = resultado.metodo;
      }
      
      if (resultado.metodo === 'nd') {
        registrosND++;
      } else if (resultado.metodo === 'interpolacion') {
        registrosInterpolados++;
      }
    }
    
    // Calcular direccion rosa basada en la direccion del viento interpolada
    registro.dir_rosa = obtenerDireccionRosa(registro.dir_viento);
    registro.metodoAplicado = metodoUsado;
    
    return registro;
  });

  const tiempoFin = Date.now();

  return {
    datosProcesados,
    estadisticas: {
      totalRegistrosOriginales: datosOriginales.length,
      totalRegistrosProcesados: datosProcesados.length,
      registrosInterpolados: Math.floor(registrosInterpolados / VARIABLES_NUMERICAS.length),
      registrosND: Math.floor(registrosND / VARIABLES_NUMERICAS.length),
      tiempoProcesamiento: tiempoFin - tiempoInicio,
    },
  };
}

export default {
  homogenizarDatos,
  parsearFecha,
  redondearACincoMinutos,
  interpolarLineal,
};
