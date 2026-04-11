/**
 * Componente DataTable
 * 
 * Muestra una tabla con los datos climáticos (originales o procesados).
 * Incluye colores para identificar el método de interpolación usado.
 */

import { useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiDownload } from 'react-icons/fi';

// Mapeo de colores según el método de interpolación
const COLORES_METODO = {
  interpolacion: 'bg-blue-50 text-blue-800',
  dato_anterior: 'bg-green-50 text-green-800',
  dato_siguiente: 'bg-yellow-50 text-yellow-800',
  nd: 'bg-red-50 text-red-800',
  original: 'bg-gray-50 text-gray-800',
};

const ETIQUETAS_METODO = {
  interpolacion: 'Interpolado',
  dato_anterior: 'Dato anterior',
  dato_siguiente: 'Dato siguiente',
  nd: 'No disponible',
  original: 'Original',
};

function DataTable({ titulo, datos, tipo }) {
  const [paginaActual, setPaginaActual] = useState(1);
  const registrosPorPagina = 10;

  // Calcular paginación
  const totalPaginas = Math.ceil(datos.length / registrosPorPagina);
  const indiceInicio = (paginaActual - 1) * registrosPorPagina;
  const indiceFin = indiceInicio + registrosPorPagina;
  const datosPaginados = datos.slice(indiceInicio, indiceFin);

  /**
   * Formatea una fecha para mostrar
   */
  const formatearFecha = (fecha) => {
    if (!fecha) return 'N/A';
    const d = new Date(fecha);
    return d.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  /**
   * Formatea un valor numérico o ND
   */
  const formatearValor = (valor) => {
    if (valor === 'ND' || valor === undefined || valor === null) {
      return <span className="text-red-500 font-medium">ND</span>;
    }
    if (typeof valor === 'number') {
      return valor.toFixed(2);
    }
    return valor;
  };

  /**
   * Descarga los datos como CSV
   */
  const descargarCSV = () => {
    const headers = ['Fecha', 'Temp', 'Vel Viento', 'Dir Viento', 'Dir Rosa', 'Presión', 'Humedad', 'Ppt 5min', 'Rad Solar', 'Evt 5min'];
    
    const filas = datos.map(d => [
      formatearFecha(d.fecha),
      d.temp,
      d.vel_viento,
      d.dir_viento,
      d.dir_rosa,
      d.presion,
      d.humedad,
      d.ppt_cincom,
      d.rad_solar,
      d.evt_cincom,
    ].join(','));

    const csv = [headers.join(','), ...filas].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `datos_${tipo}_${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!datos || datos.length === 0) {
    return (
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{titulo}</h3>
        <p className="text-gray-500 text-center py-8">No hay datos para mostrar</p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{titulo}</h3>
          <p className="text-sm text-gray-500">{datos.length} registros</p>
        </div>
        <button
          onClick={descargarCSV}
          className="btn btn-secondary text-sm flex items-center gap-2"
        >
          <FiDownload className="w-4 h-4" />
          Descargar CSV
        </button>
      </div>

      {/* Leyenda de colores (solo para datos procesados) */}
      {tipo === 'procesado' && (
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200 flex flex-wrap gap-3">
          <span className="text-xs font-medium text-gray-600">Método:</span>
          {Object.entries(ETIQUETAS_METODO).map(([key, label]) => (
            <span key={key} className={`text-xs px-2 py-0.5 rounded ${COLORES_METODO[key]}`}>
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead className="table-header">
            <tr>
              <th className="px-4 py-3">Fecha/Hora</th>
              <th className="px-4 py-3">Temp (°C)</th>
              <th className="px-4 py-3">Vel. Viento</th>
              <th className="px-4 py-3">Dir. Viento</th>
              <th className="px-4 py-3">Rosa</th>
              <th className="px-4 py-3">Presión</th>
              <th className="px-4 py-3">Humedad (%)</th>
              <th className="px-4 py-3">Ppt 5min</th>
              <th className="px-4 py-3">Rad. Solar</th>
              <th className="px-4 py-3">Evt 5min</th>
              {tipo === 'procesado' && <th className="px-4 py-3">Método</th>}
            </tr>
          </thead>
          <tbody>
            {datosPaginados.map((dato, index) => (
              <tr
                key={index}
                className={`hover:bg-gray-50 transition-colors ${
                  tipo === 'procesado' && dato.metodoAplicado
                    ? COLORES_METODO[dato.metodoAplicado]
                    : ''
                }`}
              >
                <td className="table-cell font-mono text-xs">
                  {formatearFecha(dato.fecha)}
                </td>
                <td className="table-cell">{formatearValor(dato.temp)}</td>
                <td className="table-cell">{formatearValor(dato.vel_viento)}</td>
                <td className="table-cell">{formatearValor(dato.dir_viento)}</td>
                <td className="table-cell">{dato.dir_rosa || 'N/A'}</td>
                <td className="table-cell">{formatearValor(dato.presion)}</td>
                <td className="table-cell">{formatearValor(dato.humedad)}</td>
                <td className="table-cell">{formatearValor(dato.ppt_cincom)}</td>
                <td className="table-cell">{formatearValor(dato.rad_solar)}</td>
                <td className="table-cell">{formatearValor(dato.evt_cincom)}</td>
                {tipo === 'procesado' && (
                  <td className="table-cell">
                    <span className={`text-xs px-2 py-0.5 rounded ${COLORES_METODO[dato.metodoAplicado] || ''}`}>
                      {ETIQUETAS_METODO[dato.metodoAplicado] || '-'}
                    </span>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      {totalPaginas > 1 && (
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Mostrando {indiceInicio + 1} - {Math.min(indiceFin, datos.length)} de {datos.length}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPaginaActual(p => Math.max(1, p - 1))}
              disabled={paginaActual === 1}
              className="btn btn-secondary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-gray-600">
              Página {paginaActual} de {totalPaginas}
            </span>
            <button
              onClick={() => setPaginaActual(p => Math.min(totalPaginas, p + 1))}
              disabled={paginaActual === totalPaginas}
              className="btn btn-secondary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
