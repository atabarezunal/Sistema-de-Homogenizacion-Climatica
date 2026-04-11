/**
 * Configuración del API
 * 
 * Centraliza la configuración de conexión con el backend.
 */

import axios from 'axios';

// URL base del API desde variables de entorno
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';


const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Interceptor para manejar errores globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log del error para debugging
    console.error('[API Error]', error.response?.data || error.message);
    
    // Transformar el error para un manejo mas fácil
    const customError = {
      message: error.response?.data?.error || error.message || 'Error de conexión',
      status: error.response?.status || 500,
      data: error.response?.data || null,
    };
    
    return Promise.reject(customError);
  }
);

// Interceptor para logging en desarrollo
if (import.meta.env.DEV) {
  api.interceptors.request.use(
    (config) => {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    },
    (error) => Promise.reject(error)
  );
}

export default api;
export { API_URL };
