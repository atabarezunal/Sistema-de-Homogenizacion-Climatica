/**
 * Componente RulesExplanation
 * 
 * Explica las reglas de interpolación del sistema
 */

import { FiInfo, FiCheckCircle, FiXCircle, FiArrowRight } from 'react-icons/fi';

function RulesExplanation() {
  const reglas = [
    {
      datoAnterior: '< 5 min',
      datoSiguiente: '< 5 min',
      accion: 'Interpolación lineal',
      color: 'bg-blue-50 border-blue-200 text-blue-800',
      descripcion: 'Se calcula un valor intermedio usando la fórmula de interpolación lineal entre los dos puntos.',
    },
    {
      datoAnterior: '< 2.5 min',
      datoSiguiente: '> 5 min',
      accion: 'Tomar dato anterior',
      color: 'bg-green-50 border-green-200 text-green-800',
      descripcion: 'El dato anterior está muy cerca, se usa directamente ese valor.',
    },
    {
      datoAnterior: '> 5 min',
      datoSiguiente: '< 2.5 min',
      accion: 'Tomar dato siguiente',
      color: 'bg-yellow-50 border-yellow-200 text-yellow-800',
      descripcion: 'El dato siguiente está muy cerca, se usa directamente ese valor.',
    },
    {
      datoAnterior: '> 2.5 min',
      datoSiguiente: '> 5 min',
      accion: 'Colocar ND',
      color: 'bg-red-50 border-red-200 text-red-800',
      descripcion: 'No hay datos suficientemente cercanos, se marca como No Disponible.',
    },
    {
      datoAnterior: '> 5 min',
      datoSiguiente: '> 2.5 min',
      accion: 'Colocar ND',
      color: 'bg-red-50 border-red-200 text-red-800',
      descripcion: 'No hay datos suficientemente cercanos, se marca como No Disponible.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Introducción */}
      <div className="card p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
            <FiInfo className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              Reglas de Interpolación
            </h2>
            <p className="text-gray-600 leading-relaxed">
              El sistema de homogenización convierte datos climáticos con timestamps irregulares 
              a intervalos exactos de 5 minutos. Para cada timestamp objetivo, se buscan los datos 
              más cercanos en los intervalos anterior y siguiente, y se aplica la regla correspondiente 
              según la distancia temporal de cada dato.
            </p>
          </div>
        </div>
      </div>

      {/* Tabla de reglas */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Tabla de Decisión</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="table-header">
              <tr>
                <th className="px-4 py-3">Dato Anterior</th>
                <th className="px-4 py-3">Dato Siguiente</th>
                <th className="px-4 py-3">Acción</th>
              </tr>
            </thead>
            <tbody>
              {reglas.map((regla, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-center">
                    <span className="font-mono text-sm">{regla.datoAnterior}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="font-mono text-sm">{regla.datoSiguiente}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${regla.color}`}>
                      {regla.accion}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fórmula de interpolación */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Fórmula de Interpolación Lineal
        </h3>
        
        <div className="bg-gray-900 rounded-lg p-6 text-center">
          <code className="text-lg text-green-400 font-mono">
            f(t) = v1 + (v2 - v1) × (t - t1) / (t2 - t1)
          </code>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Variables</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li><strong>t:</strong> Fecha objetivo (timestamp cincominutal)</li>
              <li><strong>t1:</strong> Fecha del dato anterior</li>
              <li><strong>t2:</strong> Fecha del dato siguiente</li>
              <li><strong>v1:</strong> Valor del dato anterior</li>
              <li><strong>v2:</strong> Valor del dato siguiente</li>
              <li><strong>f(t):</strong> Valor interpolado</li>
            </ul>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Ejemplo</h4>
            <p className="text-sm text-gray-600 mb-3">
              Para obtener la temperatura a las 19:40:00:
            </p>
            <ul className="space-y-1 text-sm text-gray-600 font-mono">
              <li>t1 = 19:36:21, v1 = 16.17°C</li>
              <li>t2 = 19:42:24, v2 = 16.11°C</li>
              <li>t = 19:40:00</li>
              <li className="text-green-600 font-semibold">f(t) = 16.13°C</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Ejemplo visual del proceso */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Ejemplo del Proceso
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700">19:45:00</p>
              <p className="text-xs text-gray-500">
                Dato a 19:44:29 (31 seg antes) - Sin dato después
              </p>
            </div>
            <FiArrowRight className="w-5 h-5 text-gray-400" />
            <div className="flex items-center gap-2">
              <FiCheckCircle className="w-5 h-5 text-green-500" />
              <span className="text-sm text-green-700">Usa dato anterior (menor a 2.5 min)</span>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700">20:00:00</p>
              <p className="text-xs text-gray-500">
                Sin datos válidos en el intervalo
              </p>
            </div>
            <FiArrowRight className="w-5 h-5 text-gray-400" />
            <div className="flex items-center gap-2">
              <FiXCircle className="w-5 h-5 text-red-500" />
              <span className="text-sm text-red-700">Marca como ND (No Disponible)</span>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700">19:40:00</p>
              <p className="text-xs text-gray-500">
                Datos a 19:36:21 y 19:42:24
              </p>
            </div>
            <FiArrowRight className="w-5 h-5 text-gray-400" />
            <div className="flex items-center gap-2">
              <FiCheckCircle className="w-5 h-5 text-blue-500" />
              <span className="text-sm text-blue-700">Interpolación lineal</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RulesExplanation;
