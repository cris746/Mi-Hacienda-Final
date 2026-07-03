import React, { useState, useEffect } from 'react';
import { Database, Download, Plus, Clock, HardDrive, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';

const BackupsTab = () => {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const fetchBackups = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/configuracion/backups');
      setBackups(res.data.data);
    } catch (err) {
      console.error(err);
      setError('Error al cargar la lista de backups');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, []);

  const handleCrearBackup = async () => {
    try {
      setCreating(true);
      setError(null);
      setSuccess(null);
      
      const res = await api.post('/configuracion/backups/crear');
      
      setSuccess(res.data.message || 'Backup creado exitosamente');
      await fetchBackups();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Error al generar el backup');
    } finally {
      setCreating(false);
    }
  };

  const handleDescargar = (nombre) => {
    api.get(`/configuracion/backups/descargar/${encodeURIComponent(nombre)}`, { responseType: 'blob' })
      .then(response => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', nombre);
        document.body.appendChild(link);
        link.click();
        link.remove();
      })
      .catch(err => {
        console.error(err);
        setError('Error al descargar el backup');
      });
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg border border-gray-200">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Backups Locales</h3>
          <p className="text-sm text-gray-500">Gestiona las copias de seguridad de la base de datos Mi_Hacienda.</p>
        </div>
        <button
          onClick={handleCrearBackup}
          disabled={creating}
          className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-70"
        >
          {creating ? (
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
          ) : (
            <Plus size={18} />
          )}
          <span>{creating ? 'Generando...' : 'Crear backup ahora'}</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start space-x-3">
          <AlertCircle size={20} className="mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-medium">Ocurrió un error</h4>
            <p className="text-sm mt-1">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center space-x-3">
          <CheckCircle2 size={20} className="flex-shrink-0" />
          <span className="font-medium">{success}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      ) : backups.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200 border-dashed">
          <Database className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No hay backups</h3>
          <p className="mt-1 text-sm text-gray-500">Comienza creando uno nuevo con el botón superior.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Archivo
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tamaño
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {backups.map((backup) => (
                <tr key={backup.nombre} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Database className="flex-shrink-0 h-5 w-5 text-gray-400 mr-3" />
                      <div className="text-sm font-medium text-gray-900">{backup.nombre}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="flex-shrink-0 h-4 w-4 mr-1.5 text-gray-400" />
                      {new Date(backup.fecha).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-500">
                      <HardDrive className="flex-shrink-0 h-4 w-4 mr-1.5 text-gray-400" />
                      {formatSize(backup.tamano)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleDescargar(backup.nombre)}
                      className="text-primary-600 hover:text-primary-900 inline-flex items-center"
                    >
                      <Download size={16} className="mr-1" />
                      Descargar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default BackupsTab;
