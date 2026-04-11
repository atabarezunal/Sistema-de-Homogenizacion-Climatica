/**
 * Middleware de Validación
 * 
 * Procesa los resultados de las validaciones de express-validator
 */

import { validationResult } from 'express-validator';

export const validarResultados = (req, res, next) => {
  const errores = validationResult(req);

  if (!errores.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Errores de validación',
      detalles: errores.array().map(err => ({
        campo: err.path,
        mensaje: err.msg,
        valor: err.value,
      })),
    });
  }

  next();
};

export default {
  validarResultados,
};
