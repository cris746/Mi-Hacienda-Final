import React, { useState } from 'react';
import { Settings, Database, Server, Shield, Globe } from 'lucide-react';
import BackupsTab from './BackupsTab';
import PaginaPublicaTab from './PaginaPublicaTab';

const Configuracion = () => {
  const [activeTab, setActiveTab] = useState('backups');

  const tabs = [
    { id: 'general', label: 'General', icon: <Settings size={18} /> },
    { id: 'backups', label: 'Backups', icon: <Database size={18} /> },
    { id: 'sistema', label: 'Sistema', icon: <Server size={18} /> },
    { id: 'seguridad', label: 'Seguridad', icon: <Shield size={18} /> },
    { id: 'publica', label: 'Página Pública', icon: <Globe size={18} /> },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Configuración del Sistema</h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex border-b border-gray-200 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600 bg-primary-50/30'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'backups' && <BackupsTab />}
          {activeTab === 'publica' && <PaginaPublicaTab />}
          {activeTab !== 'backups' && activeTab !== 'publica' && (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <Settings size={48} className="mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-1">Módulo en construcción</h3>
              <p>Las opciones de configuración {tabs.find(t => t.id === activeTab)?.label.toLowerCase()} estarán disponibles próximamente.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Configuracion;
