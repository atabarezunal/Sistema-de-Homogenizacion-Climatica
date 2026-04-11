/**
 * Componente TemperatureChart
 * 
 * Gráfica comparativa de temperatura usando Chart.js
 * Muestra datos originales vs datos interpolados
 */

import { useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { FiThermometer, FiWind, FiDroplet, FiSun } from 'react-icons/fi';

// Registrar componentes de Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Configuración de variables disponibles para graficar
const VARIABLES_CONFIG = {
  temp: {
    label: 'Temperatura',
    unidad: '°C',
    icon: FiThermometer,
    colorOriginal: 'rgba(59, 130, 246, 0.8)', // Azul
    colorProcesado: 'rgba(16, 185, 129, 0.8)', // Verde
    bgOriginal: 'rgba(59, 130, 246, 0.1)',
    bgProcesado: 'rgba(16, 185, 129, 0.1)',
  },
  vel_viento: {
    label: 'Velocidad del Viento',
    unidad: 'm/s',
    icon: FiWind,
    colorOriginal: 'rgba(139, 92, 246, 0.8)', // Púrpura
    colorProcesado: 'rgba(245, 158, 11, 0.8)', // Naranja
    bgOriginal: 'rgba(139, 92, 246, 0.1)',
    bgProcesado: 'rgba(245, 158, 11, 0.1)',
  },
  humedad: {
    label: 'Humedad',
    unidad: '%',
    icon: FiDroplet,
    colorOriginal: 'rgba(14, 165, 233, 0.8)', // Cyan
    colorProcesado: 'rgba(236, 72, 153, 0.8)', // Rosa
    bgOriginal: 'rgba(14, 165, 233, 0.1)',
    bgProcesado: 'rgba(236, 72, 153, 0.1)',
  },
  rad_solar: {
    label: 'Radiación Solar',
    unidad: 'W/m²',
    icon: FiSun,
    colorOriginal: 'rgba(251, 191, 36, 0.8)', // Amarillo
    colorProcesado: 'rgba(239, 68, 68, 0.8)', // Rojo
    bgOriginal: 'rgba(251, 191, 36, 0.1)',
    bgProcesado: 'rgba(239, 68, 68, 0.1)',
  },
};

function TemperatureChart({ datosOriginales, datosProcesados }) {
  const [variableSeleccionada, setVariableSeleccionada] = useState('temp');

  const config = VARIABLES_CONFIG[variableSeleccionada];

  /**
   * Formatea una fecha para las etiquetas del eje X
   */
  const formatearFecha = (fecha) => {
    const d = new Date(fecha);
    return d.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  /**
   * Prepara los datos para Chart.js
   */
  const chartData = useMemo(() => {
    // Filtrar datos válidos (no ND)
    const originalesValidos = datosOriginales.filter(
      (d) => d[variableSeleccionada] !== 'ND' && d[variableSeleccionada] !== undefined
    );
    const procesadosValidos = datosProcesados.filter(
      (d) => d[variableSeleccionada] !== 'ND' && d[variableSeleccionada] !== undefined
    );

    // Crear etiquetas combinando ambos conjuntos de fechas
    const todasLasFechas = new Set([
      ...originalesValidos.map((d) => new Date(d.fecha).getTime()),
      ...procesadosValidos.map((d) => new Date(d.fecha).getTime()),
    ]);
    const fechasOrdenadas = Array.from(todasLasFechas).sort((a, b) => a - b);

    // Mapear datos originales
    const datosOriginalesMap = new Map(
      originalesValidos.map((d) => [new Date(d.fecha).getTime(), d[variableSeleccionada]])
    );

    // Mapear datos procesados
    const datosProcesadosMap = new Map(
      procesadosValidos.map((d) => [new Date(d.fecha).getTime(), d[variableSeleccionada]])
    );

    return {
      labels: fechasOrdenadas.map((t) => formatearFecha(new Date(t))),
      datasets: [
        {
          label: `${config.label} Original`,
          data: fechasOrdenadas.map((t) => datosOriginalesMap.get(t) ?? null),
          borderColor: config.colorOriginal,
          backgroundColor: config.bgOriginal,
          borderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.1,
          fill: false,
          spanGaps: false,
        },
        {
          label: `${config.label} Interpolada`,
          data: fechasOrdenadas.map((t) => datosProcesadosMap.get(t) ?? null),
          borderColor: config.colorProcesado,
          backgroundColor: config.bgProcesado,
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          tension: 0.3,
          fill: true,
          spanGaps: true,
        },
      ],
    };
  }, [datosOriginales, datosProcesados, variableSeleccionada, config]);

  /**
   * Opciones de configuración del gráfico
   */
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            family: "'Inter', sans-serif",
          },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#1e293b',
        bodyColor: '#475569',
        borderColor: '#e2e8f0',
        borderWidth: 1,
        padding: 12,
        displayColors: true,
        callbacks: {
          label: (context) => {
            const value = context.parsed.y;
            if (value === null) return null;
            return `${context.dataset.label}: ${value.toFixed(2)} ${config.unidad}`;
          },
        },
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Hora',
          font: {
            size: 12,
            weight: '500',
          },
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          maxRotation: 45,
          minRotation: 45,
          font: {
            size: 10,
          },
        },
      },
      y: {
        display: true,
        title: {
          display: true,
          text: `${config.label} (${config.unidad})`,
          font: {
            size: 12,
            weight: '500',
          },
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          font: {
            size: 11,
          },
        },
      },
    },
  };

  const Icon = config.icon;

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
              <Icon className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Gráfica Comparativa
              </h3>
              <p className="text-sm text-gray-500">
                Datos originales vs datos interpolados
              </p>
            </div>
          </div>

          {/* Selector de variable */}
          <div className="flex gap-2 flex-wrap">
            {Object.entries(VARIABLES_CONFIG).map(([key, value]) => {
              const VarIcon = value.icon;
              return (
                <button
                  key={key}
                  onClick={() => setVariableSeleccionada(key)}
                  className={`
                    flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
                    ${variableSeleccionada === key
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }
                  `}
                >
                  <VarIcon className="w-4 h-4" />
                  {value.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Gráfica */}
      <div className="p-6">
        <div className="h-[400px]">
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Leyenda adicional */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <div className="flex flex-wrap gap-6 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: config.colorOriginal }}
            />
            <span>Datos originales (timestamps irregulares)</span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: config.colorProcesado }}
            />
            <span>Datos interpolados (intervalos de 5 min)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TemperatureChart;
