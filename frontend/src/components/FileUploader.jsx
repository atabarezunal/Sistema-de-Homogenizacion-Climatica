/**
 * Componente FileUploader
 * 
 * Permite cargar archivos JSON con datos climáticos usando drag & drop
 * o selección de archivo. Envia los datos al backend para procesamiento.
 */

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUploadCloud, FiFile, FiX, FiLoader, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { homogenizarDatos } from '../services/climateService';

function FileUploader({ onDataProcessed, onProcessingChange, isProcessing }) {
  const [nombreEstacion, setNombreEstacion] = useState('');
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null);
  const [datosPreview, setDatosPreview] = useState(null);

  /**
   * Procesa el archivo JSON cargado
   */
  const procesarArchivo = useCallback((file) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const contenido = JSON.parse(e.target.result);
        
        // Validar estructura del JSON
        let datos;
        if (Array.isArray(contenido)) {
          datos = contenido;
        } else if (contenido.datos && Array.isArray(contenido.datos)) {
          datos = contenido.datos;
          if (contenido.nombreEstacion) {
            setNombreEstacion(contenido.nombreEstacion);
          }
        } else {
          throw new Error('El archivo debe contener un array de datos o un objeto con propiedad "datos"');
        }

        if (datos.length === 0) {
          throw new Error('El archivo no contiene datos');
        }

        // Validar que cada registro tenga fecha
        const sinFecha = datos.find(d => !d.fecha);
        if (sinFecha) {
          throw new Error('Todos los registros deben tener un campo "fecha"');
        }

        setArchivoSeleccionado(file);
        setDatosPreview(datos);
        toast.success(`Archivo cargado: ${datos.length} registros encontrados`);

      } catch (error) {
        console.error('Error al procesar archivo:', error);
        toast.error(error.message || 'Error al leer el archivo JSON');
        setArchivoSeleccionado(null);
        setDatosPreview(null);
      }
    };

    reader.onerror = () => {
      toast.error('Error al leer el archivo');
    };

    reader.readAsText(file);
  }, []);

  /**
   * Configuración de react-dropzone
   */
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/json': ['.json'],
    },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        procesarArchivo(acceptedFiles[0]);
      }
    },
    onDropRejected: () => {
      toast.error('Solo se permiten archivos JSON');
    },
  });

  /**
   * Envía los datos al backend para homogenización
   */
  const handleProcesar = async () => {
    if (!datosPreview || datosPreview.length === 0) {
      toast.error('No hay datos para procesar');
      return;
    }

    onProcessingChange(true);

    try {
      const resultado = await homogenizarDatos({
        nombreEstacion: nombreEstacion || 'Estación sin nombre',
        datos: datosPreview,
      });

      if (resultado.success) {
        toast.success('Datos homogenizados correctamente');
        onDataProcessed(resultado);
      } else {
        toast.error(resultado.error || 'Error al procesar los datos');
      }

    } catch (error) {
      console.error('Error:', error);
      toast.error(error.message || 'Error de conexión con el servidor');
    } finally {
      onProcessingChange(false);
    }
  };

  /**
   * Limpia el archivo seleccionado
   */
  const handleLimpiar = () => {
    setArchivoSeleccionado(null);
    setDatosPreview(null);
    setNombreEstacion('');
  };

  return (
    <div className="card p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Cargar Archivo de Datos
      </h2>

      {/* Input para nombre de estación */}
      <div className="mb-4">
        <label htmlFor="nombreEstacion" className="block text-sm font-medium text-gray-700 mb-1">
          Nombre de la Estación (opcional)
        </label>
        <input
          type="text"
          id="nombreEstacion"
          value={nombreEstacion}
          onChange={(e) => setNombreEstacion(e.target.value)}
          placeholder="Ej: Estación Meteorológica Norte"
          className="input"
        />
      </div>

      {/* Área de drag & drop */}
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
          ${isDragActive 
            ? 'border-primary-500 bg-primary-50' 
            : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
          }
          ${archivoSeleccionado ? 'border-green-500 bg-green-50' : ''}
        `}
      >
        <input {...getInputProps()} />

        {archivoSeleccionado ? (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mb-3">
              <FiCheck className="w-6 h-6 text-green-600" />
            </div>
            <p className="text-sm font-medium text-gray-900">{archivoSeleccionado.name}</p>
            <p className="text-xs text-gray-500 mt-1">
              {datosPreview?.length} registros encontrados
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleLimpiar();
              }}
              className="mt-3 text-sm text-red-600 hover:text-red-700 flex items-center gap-1"
            >
              <FiX className="w-4 h-4" /> Quitar archivo
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center mb-3">
              <FiUploadCloud className="w-6 h-6 text-primary-600" />
            </div>
            <p className="text-sm font-medium text-gray-900">
              {isDragActive ? 'Suelta el archivo aquí' : 'Arrastra un archivo JSON o haz clic para seleccionar'}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Solo archivos .json con datos climáticos
            </p>
          </div>
        )}
      </div>

      {/* Preview de datos */}
      {datosPreview && datosPreview.length > 0 && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            Vista previa (primeros 3 registros):
          </h3>
          <div className="overflow-x-auto">
            <pre className="text-xs text-gray-600 font-mono">
              {JSON.stringify(datosPreview.slice(0, 3), null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* Botón de procesar */}
      {datosPreview && (
        <button
          onClick={handleProcesar}
          disabled={isProcessing}
          className={`
            mt-4 w-full btn btn-primary flex items-center justify-center gap-2
            ${isProcessing ? 'opacity-75 cursor-not-allowed' : ''}
          `}
        >
          {isProcessing ? (
            <>
              <FiLoader className="w-4 h-4 animate-spin" />
              Procesando...
            </>
          ) : (
            <>
              <FiFile className="w-4 h-4" />
              Homogenizar Datos
            </>
          )}
        </button>
      )}
    </div>
  );
}

export default FileUploader;
