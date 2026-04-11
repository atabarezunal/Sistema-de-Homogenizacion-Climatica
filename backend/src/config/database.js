//Configuración de conexión a MongoDB

import mongoose from 'mongoose';

/**
 * Conecta a la base de datos MongoDB
 * @returns {Promise<void>}
 */ 
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;
    if (!mongoURI) {
      throw new Error('MONGODB_URI no está definida en las variables de entorno');
    }

    const options = {
      autoIndex: true,
    };

    const conn = await mongoose.connect(mongoURI, options);

    console.log(`[MongoDB] Conectado exitosamente: ${conn.connection.host}`);

    mongoose.connection.on('error', (err) => {
      console.error(`[MongoDB] Error de conexión: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[MongoDB] Desconectado de la base de datos');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('[MongoDB] Reconectado a la base de datos');
    });

    process.on('SIGINT', async () => {
      await mongoose.close();
      console.log('[MongoDB] Conexión cerrada por terminación de la aplicación');
      process.exit(0);
    });

  } catch (error) {
    console.error(`[MongoDB] Error al conectar: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
