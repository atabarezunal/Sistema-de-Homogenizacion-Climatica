import { Router } from 'express';
import { body, query, param } from 'express-validator';
import { validarResultados } from '../middlewares/validationMiddleware.js';
import * as controller from '../controllers/homogenizationController.js';

const router = Router();

router.post('/homogenize', [
    body('datos').isArray({ min: 1 }).withMessage('Array de datos requerido'),
    body('datos.*.fecha').notEmpty().withMessage('Fecha requerida en cada registro'),
    validarResultados
], controller.homogenizar);

router.get('/history', [
    query('page').optional().isInt({ min: 1 }),
    validarResultados
], controller.obtenerHistorial);

router.get('/history/:id', [
    param('id').isMongoId().withMessage('ID inválido'),
    validarResultados
], controller.obtenerRegistroPorId);

router.delete('/history/:id', [
    param('id').isMongoId().withMessage('ID inválido'),
    validarResultados
], controller.eliminarRegistro);

export default router;
