import { homogenizarDatos, parsearFecha } from "./interpolationService.js";
import HomogenizationHistory from "../models/HomogenizationHistory.js";

const procesarYRegistrar = async (nombreEstacion, datosRaw) => {
  // Parsear fechas antes de procesar
  const datosParseados = datosRaw.map((d) => ({
    ...d,
    fecha: parsearFecha(d.fecha),
  }));

  try {
    const resultado = homogenizarDatos(datosParseados);

    const historial = new HomogenizationHistory({
      nombreEstacion: nombreEstacion || "Estación sin nombre",
      datosOriginales: datosParseados,
      datosProcesados: resultado.datosProcesados,
      estadisticas: resultado.estadisticas,
      estado: "completado",
    });

    await historial.save();
    return historial;
  } catch (error) {
    // Guardar error en la DB
    const historialError = new HomogenizationHistory({
      nombreEstacion: nombreEstacion || "Estación sin nombre",
      datosOriginales: datosParseados,
      estado: "error",
      mensajeError: error.message,
    });
    await historialError.save();
    throw error;
  }
};

export default { procesarYRegistrar };
