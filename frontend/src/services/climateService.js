/**
 * Servicio de datos climáticos
 * 
 * Maneja todas las operaciones relacionadas con la homogenización
 * de datos climaticos a través del API.
 */

import api from '../config/api';

/**
 * Envía datos climaticos para homogenización
 * @param {Object} payload - { nombreEstacion?: string, datos: Array }
 * @returns {Promise<Object>} - Datos originales y procesados
 */
export const homogenizarDatos = async (payload) => {
  const response = await api.post('/homogenize', payload);
  return response.data;
};

/**
 * Obtiene el historial de homogenizaciones
 * @param {number} page - Número de página (default 1)
 * @param {number} limit - Registros por página (default 10)
 * @returns {Promise<Object>} - Historial paginado
 */
export const obtenerHistorial = async (page = 1, limit = 10) => {
  const response = await api.get('/history', {
    params: { page, limit },
  });
  return response.data;
};

/**
 * Obtiene un registro específico del historial
 * @param {string} id - ID del registro
 * @returns {Promise<Object>} - Registro completo con datos
 */
export const obtenerRegistroPorId = async (id) => {
  const response = await api.get(`/history/${id}`);
  return response.data;
};

/**
 * Elimina un registro del historial
 * @param {string} id - ID del registro a eliminar
 * @returns {Promise<Object>} - Confirmación de eliminación
 */
export const eliminarRegistro = async (id) => {
  const response = await api.delete(`/history/${id}`);
  return response.data;
};

/**
 * Verifica la conexión con el servidor
 * @returns {Promise<Object>} - Estado del servidor
 */
export const verificarConexion = async () => {
  const response = await api.get('/');
  return response.data;
};

export default {
  homogenizarDatos,
  obtenerHistorial,
  obtenerRegistroPorId,
  eliminarRegistro,
  verificarConexion,
};
