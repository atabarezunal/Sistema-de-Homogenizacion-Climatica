/**
 * Componente Header
 * 
 * Encabezado principal de la aplicación con título y descripción
 */

import { FiCloud, FiActivity } from 'react-icons/fi';

function Header() {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center gap-4">
          {/* Logo/Icono */}
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary-100 text-primary-600">
            <FiCloud className="w-6 h-6" />
          </div>

          {/* Título y descripción */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              Sistema de Homogenización Climática
              <FiActivity className="w-5 h-5 text-primary-500" />
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Convierte datos meteorológicos irregulares a intervalos de 5 minutos mediante interpolación lineal
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
