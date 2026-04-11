// Configuración del entorno


import dotenv from 'dotenv';
dotenv.config();

const config = {
  // Configuración del servidor
  server: {
    port: parseInt(process.env.PORT, 10) || 5000,
    env: process.env.NODE_ENV || 'development',
    isDevelopment: process.env.NODE_ENV === 'development',
    isProduction: process.env.NODE_ENV === 'production',
  },

  // Configuración de MongoDB
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/climate_homogenization',
  },

  // Configuración de seguridad
  security: {
    corsOrigin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  },

  // Configuración de rate limiting
  rateLimit: {
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) * 60 * 1000 || 15 * 60 * 1000,
  },
};


export default config;
