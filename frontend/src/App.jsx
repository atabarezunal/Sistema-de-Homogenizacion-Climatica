/**
 * Componente principal de la aplicación
 * 
 * Sistema de Homogenización Climática
 * Permite cargar datos, procesarlos y visualizar resultados
 */

import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import Header from './components/Header';
import FileUploader from './components/FileUploader';
import DataTable from './components/DataTable';
import TemperatureChart from './components/TemperatureChart';
import HistoryPanel from './components/HistoryPanel';
import Statistics from './components/Statistics';
import RulesExplanation from './components/RulesExplanation';

function App() {
  // Estado principal de la aplicación
  const [datosOriginales, setDatosOriginales] = useState([]);
  const [datosProcesados, setDatosProcesados] = useState([]);
  const [estadisticas, setEstadisticas] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'history' | 'rules'

  /**
   * Maneja los datos procesados después de la homogenización
   */
  const handleDataProcessed = (resultado) => {
    setDatosOriginales(resultado.datosOriginales || []);
    setDatosProcesados(resultado.datosProcesados || []);
    setEstadisticas(resultado.estadisticas || null);
  };

  /**
   * Limpia todos los datos
   */
  const handleClearData = () => {
    setDatosOriginales([]);
    setDatosProcesados([]);
    setEstadisticas(null);
  };

  /**
   * Carga datos desde el historial
   */
  const handleLoadFromHistory = (registro) => {
    setDatosOriginales(registro.datosOriginales || []);
    setDatosProcesados(registro.datosProcesados || []);
    setEstadisticas(registro.estadisticas || null);
    setActiveTab('upload');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sistema de notificaciones */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#ffffff',
            color: '#1e293b',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#ffffff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#ffffff',
            },
          },
        }}
      />

      {/* Header */}
      <Header />

      {/* Contenido principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navegación por tabs */}
        <div className="flex gap-1 mb-6 bg-white rounded-lg p-1 shadow-sm border border-gray-200">
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex-1 px-4 py-2.5 rounded-md font-medium text-sm transition-colors ${
              activeTab === 'upload'
                ? 'bg-primary-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Procesar Datos
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 px-4 py-2.5 rounded-md font-medium text-sm transition-colors ${
              activeTab === 'history'
                ? 'bg-primary-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Historial
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`flex-1 px-4 py-2.5 rounded-md font-medium text-sm transition-colors ${
              activeTab === 'rules'
                ? 'bg-primary-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Reglas de Interpolación
          </button>
        </div>

        {/* Tab: Procesar Datos */}
        {activeTab === 'upload' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Cargador de archivos */}
            <FileUploader
              onDataProcessed={handleDataProcessed}
              onProcessingChange={setIsProcessing}
              isProcessing={isProcessing}
            />

            {/* Mostrar resultados si hay datos */}
            {(datosOriginales.length > 0 || datosProcesados.length > 0) && (
              <>
                {/* Estadísticas */}
                {estadisticas && (
                  <Statistics
                    estadisticas={estadisticas}
                    onClear={handleClearData}
                  />
                )}

                {/* Gráfica de temperatura */}
                {datosProcesados.length > 0 && (
                  <TemperatureChart
                    datosOriginales={datosOriginales}
                    datosProcesados={datosProcesados}
                  />
                )}

                {/* Tablas comparativas */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  <DataTable
                    titulo="Datos Originales (No Cincominutales)"
                    datos={datosOriginales}
                    tipo="original"
                  />
                  <DataTable
                    titulo="Datos Procesados (Cincominutales)"
                    datos={datosProcesados}
                    tipo="procesado"
                  />
                </div>
              </>
            )}
          </div>
        )}

        {/* Tab: Historial */}
        {activeTab === 'history' && (
          <div className="animate-fadeIn">
            <HistoryPanel onLoadData={handleLoadFromHistory} />
          </div>
        )}

        {/* Tab: Reglas */}
        {activeTab === 'rules' && (
          <div className="animate-fadeIn">
            <RulesExplanation />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500">
            Sistema de Homogenización Climática - Prueba Técnica SIMAC
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
