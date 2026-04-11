/**
 * Modelo ClimateRecord - Registro Climático Individual
 * 
 * Representa un registro de datos climáticos de una estación meteorológica.
 * Incluye todas las variables medidas como temperatura, viento, presión, etc.
 */

import mongoose from 'mongoose';

const ClimateRecordSchema = new mongoose.Schema({
  // Fecha y hora del registro
  fecha: {
    type: Date,
    required: [true, 'La fecha es obligatoria'],
  },

  // Temperatura en grados Celsius
  temp: {
    type: mongoose.Schema.Types.Mixed,
    default: 'ND',
  },

  // Velocidad del viento en m/s o km/h
  vel_viento: {
    type: mongoose.Schema.Types.Mixed,
    default: 'ND',
  },

  // Dirección del viento en grados (0-360)
  dir_viento: {
    type: mongoose.Schema.Types.Mixed,
    default: 'ND',
  },

  // Dirección del viento en formato rosa de los vientos (N, NE, E, SE, S, SW, W, NW)
  dir_rosa: {
    type: String,
    default: 'ND',
  },

  // Presión atmosférica en hPa o mbar
  presion: {
    type: mongoose.Schema.Types.Mixed,
    default: 'ND',
  },

  // Humedad relativa en porcentaje (0-100)
  humedad: {
    type: mongoose.Schema.Types.Mixed,
    default: 'ND',
  },

  // Precipitación acumulada en 5 minutos (mm)
  ppt_cincom: {
    type: mongoose.Schema.Types.Mixed,
    default: 'ND',
  },

  // Radiación solar en W/m²
  rad_solar: {
    type: mongoose.Schema.Types.Mixed,
    default: 'ND',
  },

  // Evapotranspiración en 5 minutos (mm)
  evt_cincom: {
    type: mongoose.Schema.Types.Mixed,
    default: 'ND',
  },
});


//Método para convertir el registro a un formato limpio para la API

ClimateRecordSchema.methods.toAPIResponse = function() {
  return {
    fecha: this.fecha,
    temp: this.temp,
    vel_viento: this.vel_viento,
    dir_viento: this.dir_viento,
    dir_rosa: this.dir_rosa,
    presion: this.presion,
    humedad: this.humedad,
    ppt_cincom: this.ppt_cincom,
    rad_solar: this.rad_solar,
    evt_cincom: this.evt_cincom,
  };
};

const ClimateRecord = mongoose.model('ClimateRecord', ClimateRecordSchema);

export default ClimateRecord;
