/**
 * Componente HistoryPanel
 * 
 * Muestra el historial de homogenizaciones realizadas
 * Permite cargar y eliminar registros
 */

import { useState, useEffect } from 'react';
import { FiClock, FiTrash2, FiEye, FiRefreshCw, FiChevronLeft, FiChevronRight, FiLoader } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { obtenerHistorial, obtenerRegistroPorId, eliminarRegistro } from '../services/climateService';

function HistoryPanel({ onLoadData }) {
  const [historial, setHistorial] = useState([]);
  const [paginacion, setPaginacion] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingId, setLoadingId] = useState(null);

  /**
   * Carga el historial desde el backend
   */
  const cargarHistorial = async (page = 1) => {
    setIsLoading(true);
    try {
      const resultado = await obtenerHistorial(page, 10);
      if (resultado.success) {
        setHistorial(resultado.registros || []);
        setPaginacion(resultado.paginacion || null);
      } else {
        toast.error('Error al cargar el historial');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.message || 'Error de conexión');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Carga un registro específico para visualización
   */
  const handleVerRegistro = async (id) => {
    setLoadingId(id);
    try {
      const resultado = await obtenerRegistroPorId(id);
      if (resultado.success) {
        onLoadData(resultado.registro);
        toast.success('Datos cargados correctamente');
      } else {
        toast.error('Error al cargar el registro');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.message || 'Error de conexión');
    } finally {
      setLoadingId(null);
    }
  };

  /**
   * Elimina un registro del historial
   */
  const handleEliminar = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este registro?')) return;

    try {
      const resultado = await eliminarRegistro(id);
      if (resultado.success) {
        toast.success('Registro eliminado');
        cargarHistorial(paginacion?.paginaActual || 1);
      } else {
        toast.error('Error al eliminar el registro');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.message || 'Error de conexión');
    }
  };

  /**
   * Formatea una fecha para mostrar
   */
  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Cargar historial al montar
  useEffect(() => {
    cargarHistorial();
  }, []);

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
            <FiClock className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Historial de Homogenizaciones
            </h3>
            <p className="text-sm text-gray-500">
              {paginacion?.totalRegistros || 0} registros en total
            </p>
          </div>
        </div>
        <button
          onClick={() => cargarHistorial(paginacion?.paginaActual || 1)}
          className="btn btn-secondary text-sm flex items-center gap-2"
          disabled={isLoading}
        >
          <FiRefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      {/* Contenido */}
      {isLoading ? (
        <div className="p-12 text-center">
          <FiLoader className="w-8 h-8 text-primary-500 animate-spin mx-auto" />
          <p className="text-gray-500 mt-3">Cargando historial...</p>
        </div>
      ) : historial.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <FiClock className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500">No hay registros en el historial</p>
          <p className="text-sm text-gray-400 mt-1">
            Los datos procesados aparecerán aquí
          </p>
        </div>
      ) : (
        <>
          {/* Lista de registros */}
          <div className="divide-y divide-gray-100">
            {historial.map((registro) => (
              <div
                key={registro._id}
                className="p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-gray-900 truncate">
                      {registro.nombreEstacion || 'Estación sin nombre'}
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatearFecha(registro.fechaProcesamiento)}
                    </p>
                    {registro.estadisticas && (
                      <div className="flex gap-3 mt-2">
                        <span className="text-xs text-gray-400">
                          Originales: {registro.estadisticas.totalRegistrosOriginales}
                        </span>
                        <span className="text-xs text-gray-400">
                          Procesados: {registro.estadisticas.totalRegistrosProcesados}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    {/* Estado */}
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        registro.estado === 'completado'
                          ? 'bg-green-100 text-green-800'
                          : registro.estado === 'error'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {registro.estado}
                    </span>

                    {/* Botones de acción */}
                    <button
                      onClick={() => handleVerRegistro(registro._id)}
                      disabled={loadingId === registro._id}
                      className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      title="Ver datos"
                    >
                      {loadingId === registro._id ? (
                        <FiLoader className="w-4 h-4 animate-spin" />
                      ) : (
                        <FiEye className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleEliminar(registro._id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Eliminar"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Paginación */}
          {paginacion && paginacion.totalPaginas > 1 && (
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Página {paginacion.paginaActual} de {paginacion.totalPaginas}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => cargarHistorial(paginacion.paginaActual - 1)}
                  disabled={paginacion.paginaActual === 1}
                  className="btn btn-secondary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FiChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => cargarHistorial(paginacion.paginaActual + 1)}
                  disabled={paginacion.paginaActual === paginacion.totalPaginas}
                  className="btn btn-secondary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FiChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default HistoryPanel;
