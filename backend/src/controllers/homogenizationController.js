import homogenizationService from "../services/homogenizationService.js";
import HomogenizationHistory from "../models/HomogenizationHistory.js";

export const homogenizar = (req, res) => {
  const { nombreEstacion, datos } = req.body;
  
  const historial = homogenizationService.procesarYRegistrar(nombreEstacion, datos);

  res.status(200).json({
    success: true,
   message: "Datos homognizados correctamente",
    registro: historial
});
};

export const obtenerHistorial = (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;

  const resultado = HomogenizationHistory.getHistorialPaginado(page, limit);
  res.status(200).json({ success: true, ...resultado });
}

export const obtenerRegistroPorId = (req, res) => {
  const registro = HomogenizationHistory.findById(req.params.id);
  if (!registro) {
    res.status(404);
    throw new Error("Registro no encontrado");
  }
  res.status(200).json({ success: true, registro });
};

export const eliminarRegistro = (req, res) => {
  const registro = HomogenizationHistory.findByIdAndDelete(req.params.id);
  if (!registro) {
    res.status(404);
    throw new Error("Registro no encontrado");
  }
  res.status(200).json({ success: true, message: "Registro eliminado" });
};
