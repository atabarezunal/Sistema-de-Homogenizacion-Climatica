/**
 * Modelo HomogenizationHistory - Historial de Homogenizaciones
 * 
 * Almacena el historial de todas las operaciones de homogenización realizadas.
 * Guarda originales y procesados (cincominutales).
 */

import mongoose from 'mongoose';

const HomogenizationHistorySchema = new mongoose.Schema({
  // Nombre de la estación meteorologica
  nombreEstacion: {
    type: String,
    default: 'Estación sin nombre',
  },

  // Fecha y hora en que se realizo la homogenización
  fechaProcesamiento: {
    type: Date,
    default: Date.now,
  },

  // Datos originales (no cincominutales) recibidos
  datosOriginales: [{
    fecha: Date,
    temp: mongoose.Schema.Types.Mixed,
    vel_viento: mongoose.Schema.Types.Mixed,
    dir_viento: mongoose.Schema.Types.Mixed,
    dir_rosa: String,
    presion: mongoose.Schema.Types.Mixed,
    humedad: mongoose.Schema.Types.Mixed,
    ppt_cincom: mongoose.Schema.Types.Mixed,
    rad_solar: mongoose.Schema.Types.Mixed,
    evt_cincom: mongoose.Schema.Types.Mixed,
  }],

  // Datos procesados (cincominutales) generados
  datosProcesados: [{
    fecha: Date,
    temp: mongoose.Schema.Types.Mixed,
    vel_viento: mongoose.Schema.Types.Mixed,
    dir_viento: mongoose.Schema.Types.Mixed,
    dir_rosa: String,
    presion: mongoose.Schema.Types.Mixed,
    humedad: mongoose.Schema.Types.Mixed,
    ppt_cincom: mongoose.Schema.Types.Mixed,
    rad_solar: mongoose.Schema.Types.Mixed,
    evt_cincom: mongoose.Schema.Types.Mixed,
    // Metadatos de interpolación para debugging
    metodoAplicado: {
      type: String,
      enum: ['interpolacion', 'dato_anterior', 'dato_siguiente', 'nd', 'original'],
    },
  }],

  // Estadisticas del procesamiento
  estadisticas: {
    totalRegistrosOriginales: Number,
    totalRegistrosProcesados: Number,
    registrosInterpolados: Number,
    registrosND: Number,
    tiempoProcesamiento: Number,
  },

  // Estado del procesamiento
  estado: {
    type: String,
    enum: ['completado', 'error', 'en_proceso'],
    default: 'completado',
  },

  // Mensaje de error
  mensajeError: {
    type: String,
    default: null,
  },
}, {
  // timestamps (createdAt, updatedAt)
  timestamps: true,
});

// indices para mejorar el rendimiento de las consultas
HomogenizationHistorySchema.index({ fechaProcesamiento: -1 });
HomogenizationHistorySchema.index({ nombreEstacion: 1 });
HomogenizationHistorySchema.index({ estado: 1 });

/**
 * Método estático para obtener el historial paginado
 * @param {number} page
 * @param {number} limit 
 * @returns {Promise<Object>} 
 */
HomogenizationHistorySchema.statics.getHistorialPaginado = async function(page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  
  const [registros, total] = await Promise.all([
    this.find()
      .sort({ fechaProcesamiento: -1 })
      .skip(skip)
      .limit(limit)
      .select('-datosOriginales -datosProcesados'), 
    this.countDocuments(),
  ]);

  return {
    registros,
    paginacion: {
      paginaActual: page,
      totalPaginas: Math.ceil(total / limit),
      totalRegistros: total,
      registrosPorPagina: limit,
    },
  };
};

/**
 * Método para obtener un resumen del registro
 */
HomogenizationHistorySchema.methods.toResumen = function() {
  return {
    id: this._id,
    nombreEstacion: this.nombreEstacion,
    fechaProcesamiento: this.fechaProcesamiento,
    estadisticas: this.estadisticas,
    estado: this.estado,
  };
};

const HomogenizationHistory = mongoose.model('HomogenizationHistory', HomogenizationHistorySchema);

export default HomogenizationHistory;
