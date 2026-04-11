/**
 * Componente Statistics
 * 
 * Muestra las estadísticas del proceso de homogenización
 */

import { FiFileText, FiActivity, FiClock, FiAlertTriangle, FiTrash2 } from 'react-icons/fi';

function Statistics({ estadisticas, onClear }) {
  if (!estadisticas) return null;

  const stats = [
    {
      label: 'Registros Originales',
      value: estadisticas.totalRegistrosOriginales || 0,
      icon: FiFileText,
      color: 'text-blue-600 bg-blue-100',
    },
    {
      label: 'Registros Procesados',
      value: estadisticas.totalRegistrosProcesados || 0,
      icon: FiActivity,
      color: 'text-green-600 bg-green-100',
    },
    {
      label: 'Interpolados',
      value: estadisticas.registrosInterpolados || 0,
      icon: FiActivity,
      color: 'text-purple-600 bg-purple-100',
    },
    {
      label: 'No Disponibles (ND)',
      value: estadisticas.registrosND || 0,
      icon: FiAlertTriangle,
      color: 'text-red-600 bg-red-100',
    },
    {
      label: 'Tiempo de Proceso',
      value: `${estadisticas.tiempoProcesamiento || 0} ms`,
      icon: FiClock,
      color: 'text-gray-600 bg-gray-100',
    },
  ];

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Estadísticas del Procesamiento
        </h3>
        <button
          onClick={onClear}
          className="btn btn-secondary text-sm flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <FiTrash2 className="w-4 h-4" />
          Limpiar Datos
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="p-4 rounded-lg bg-gray-50 border border-gray-100">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${stat.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Statistics;
