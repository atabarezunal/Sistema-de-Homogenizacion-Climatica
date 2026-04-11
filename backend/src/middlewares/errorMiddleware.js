/**
 * Middleware de Manejo de Errores
 * 
 * Centraliza el manejo de errores de la aplicación.
 */

/**
 * Middleware para manejar rutas no encontradas (404)
 */
export const notFound = (req, res, next) => {
  const error = new Error(`Ruta no encontrada: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Middleware global de manejo de errores
 */
export const errorHandler = (err, req, res, next) => {
  // Determinar el código de estado
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  // Log del error para debugging
  console.error(`[Error] ${err.message}`);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  // Respuesta al cliente
  res.status(statusCode).json({
    success: false,
    error: err.message,
    // Solo mostrar stack trace en desarrollo
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

/**
 * Wrapper para manejar errores async automaticamente
 * @param {Function} fn
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default {
  notFound,
  errorHandler,
  asyncHandler,
};
