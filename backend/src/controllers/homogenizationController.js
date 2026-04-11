import { asyncHandler } from "../middlewares/errorMiddleware.js";
import homogenizationService from "../services/homogenizationService.js";
import HomogenizationHistory from "../models/HomogenizationHistory.js";

export const homogenizar = asyncHandler(async (req, res) => {
  const { nombreEstacion, datos } = req.body;
  
  const historial = await homogenizationService.procesarYRegistrar(nombreEstacion, datos);

  res.status(200).json({
    success: true,
    message: "Datos homogenizados correctamente",
    registro: historial
  });
});

export const obtenerHistorial = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;

  const resultado = await HomogenizationHistory.getHistorialPaginado(page, limit);
  res.status(200).json({ success: true, ...resultado });
});

export const obtenerRegistroPorId = asyncHandler(async (req, res) => {
  const registro = await HomogenizationHistory.findById(req.params.id);
  if (!registro) {
    res.status(404);
    throw new Error("Registro no encontrado");
  }
  res.status(200).json({ success: true, registro });
});

export const eliminarRegistro = asyncHandler(async (req, res) => {
  const registro = await HomogenizationHistory.findByIdAndDelete(req.params.id);
  if (!registro) {
    res.status(404);
    throw new Error("Registro no encontrado");
  }
  res.status(200).json({ success: true, message: "Registro eliminado" });
});
