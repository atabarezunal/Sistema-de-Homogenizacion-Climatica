/**
 * Punto de entrada principal del servidor
 * 
 * Sistema de Homogenización Climática - Backend API
 * 
 * Este servidor proporciona endpoints para:
 * - POST /api/homogenize: Procesar datos climáticos con interpolación lineal
 * - GET /api/history: Obtener historial de homogenizaciones
 * - GET /api/history/:id: Obtener un registro específico
 * - DELETE /api/history/:id: Eliminar un registro
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import config from './config/environment.js';
import connectDB from './config/database.js';
import homogenizationRoutes from './routes/homogenizationRoutes.js';
import { notFound, errorHandler } from './middlewares/errorMiddleware.js';

// Inicializar Express
const app = express();

// ==========================================
// MIDDLEWARES DE SEGURIDAD
// ==========================================

// Helmet: Añade headers de seguridad HTTP
app.use(helmet());

// CORS: Configurar origenes permitidos
app.use(cors({
  origin: config.security.corsOrigin,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// Rate Limiting: Prevenir ataques de fuerza bruta
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    success: false,
    error: 'Demasiadas solicitudes, por favor intente más tarde',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// ==========================================
// MIDDLEWARES DE PARSEO Y LOGGING
// ==========================================

// Parsear JSON (con limite para evitar ataques)
app.use(express.json({ limit: '10mb' }));

// Parsear URL-encoded
app.use(express.urlencoded({ extended: true }));

// Morgan: Logging de peticiones HTTP
if (config.server.isDevelopment) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ==========================================
// RUTAS
// ==========================================

// Ruta de salud del servidor
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Servidor funcionando correctamente',
    timestamp: new Date().toISOString(),
    environment: config.server.env,
  });
});

// Ruta de información de la API
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    nombre: 'Sistema de Homogenización Climática API',
    version: '1.0.0',
    descripcion: 'API para homogenización de datos climáticos mediante interpolación lineal',
    endpoints: {
      'POST /api/homogenize': 'Procesa datos climáticos y aplica interpolación',
      'GET /api/history': 'Obtiene historial de homogenizaciones (paginado)',
      'GET /api/history/:id': 'Obtiene un registro específico',
      'DELETE /api/history/:id': 'Elimina un registro del historial',
    },
    documentacion: {
      reglas: {
        1: 'Si ambos datos (anterior y siguiente) están a menos de 5 min: Interpolación lineal',
        2: 'Si solo el dato anterior está a menos de 2.5 min: Usar dato anterior',
        3: 'Si solo el dato siguiente está a menos de 2.5 min: Usar dato siguiente',
        4: 'En otro caso: Colocar ND (No Disponible)',
      },
      formula: 'f(t) = v1 + (v2 - v1) * (t - t1) / (t2 - t1)',
    },
  });
});

// Rutas de la API de homogenización
app.use('/api', homogenizationRoutes);

// ==========================================
// MANEJO DE ERRORES
// ==========================================

// Ruta no encontrada
app.use(notFound);

// Manejador global de errores
app.use(errorHandler);

// ==========================================
// INICIAR SERVIDOR
// ==========================================

const iniciarServidor = async () => {
  try {
    // Conectar a MongoDB
    await connectDB();

    // Iniciar el servidor
    app.listen(config.server.port, () => {
      console.log('==========================================');
      console.log('  Sistema de Homogenización Climática');
      console.log('==========================================');
      console.log(`  Entorno: ${config.server.env}`);
      console.log(`  Puerto: ${config.server.port}`);
      console.log(`  URL: http://localhost:${config.server.port}`);
      console.log('==========================================');
      console.log('  Endpoints disponibles:');
      console.log('  - GET  /health');
      console.log('  - GET  /api');
      console.log('  - POST /api/homogenize');
      console.log('  - GET  /api/history');
      console.log('  - GET  /api/history/:id');
      console.log('  - DELETE /api/history/:id');
      console.log('==========================================');
    });

  } catch (error) {
    console.error('Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

// Ejecutar
iniciarServidor();

export default app;
