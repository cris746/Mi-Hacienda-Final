import React, { useState, useEffect } from 'react';
import { Save, Loader2, Globe, Phone, Mail, MapPin } from 'lucide-react';
import api from '../../api/axios';

const PaginaPublicaTab = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    nombreSitio: '',
    telefono: '',
    whatsapp: '',
    correo: '',
    ubicacion: '',
    contactoTitulo: '',
    contactoTexto: '',
    nosotrosTitulo: '',
    nosotrosTexto: '',
    footerTexto: '',
    nosotrosCards: [
      { titulo: '', descripcion: '' },
      { titulo: '', descripcion: '' },
      { titulo: '', descripcion: '' },
      { titulo: '', descripcion: '' }
    ]
  });

  useEffect(() => {
    cargarConfiguracion();
  }, []);

  const cargarConfiguracion = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/configuracion/publica');
      setFormData({
        nombreSitio: data.nombreSitio || '',
        telefono: data.telefono || '',
        whatsapp: data.whatsapp || '',
        correo: data.correo || '',
        ubicacion: data.ubicacion || '',
        contactoTitulo: data.contactoTitulo || '',
        contactoTexto: data.contactoTexto || '',
        nosotrosTitulo: data.nosotrosTitulo || '',
        nosotrosTexto: data.nosotrosTexto || '',
        footerTexto: data.footerTexto || '',
        nosotrosCards: data.nosotrosCards && data.nosotrosCards.length === 4 
          ? data.nosotrosCards 
          : [
              { titulo: '', descripcion: '' },
              { titulo: '', descripcion: '' },
              { titulo: '', descripcion: '' },
              { titulo: '', descripcion: '' }
            ]
      });
      setError('');
    } catch (err) {
      setError('Error al cargar la configuración.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCardChange = (index, field, value) => {
    const newCards = [...formData.nosotrosCards];
    newCards[index] = { ...newCards[index], [field]: value };
    setFormData(prev => ({ ...prev, nosotrosCards: newCards }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      setSuccess('');
      
      await api.put('/configuracion/publica', formData);
      setSuccess('Configuración guardada exitosamente.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar la configuración.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-48">
        <Loader2 className="animate-spin text-primary-600" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-900">Configuración de Página Pública</h3>
        <p className="text-sm text-gray-500">
          Modifique la información que se muestra a los visitantes en la página web pública.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-50 text-green-700 rounded-lg text-sm">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* GENERAL */}
        <section className="bg-gray-50 p-5 rounded-lg border border-gray-100">
          <h4 className="text-md font-semibold text-gray-800 mb-4 flex items-center">
            <Globe size={18} className="mr-2 text-primary-600" /> General
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Sitio *</label>
              <input
                type="text"
                name="nombreSitio"
                required
                value={formData.nombreSitio}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 p-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Texto del Footer</label>
              <input
                type="text"
                name="footerTexto"
                value={formData.footerTexto}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 p-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
        </section>

        {/* CONTACTO */}
        <section className="bg-gray-50 p-5 rounded-lg border border-gray-100">
          <h4 className="text-md font-semibold text-gray-800 mb-4 flex items-center">
            <Phone size={18} className="mr-2 text-primary-600" /> Información de Contacto
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Título de Contacto</label>
              <input
                type="text"
                name="contactoTitulo"
                value={formData.contactoTitulo}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 p-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Texto de Contacto</label>
              <textarea
                name="contactoTexto"
                rows="2"
                value={formData.contactoTexto}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 p-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono Fijo</label>
              <input
                type="text"
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 p-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp (Sólo números, ej: 591...)</label>
              <input
                type="text"
                name="whatsapp"
                pattern="[0-9]*"
                title="Solo números"
                value={formData.whatsapp}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 p-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
              <input
                type="email"
                name="correo"
                value={formData.correo}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 p-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
              <input
                type="text"
                name="ubicacion"
                value={formData.ubicacion}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 p-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
        </section>

        {/* NOSOTROS */}
        <section className="bg-gray-50 p-5 rounded-lg border border-gray-100">
          <h4 className="text-md font-semibold text-gray-800 mb-4 flex items-center">
            <Mail size={18} className="mr-2 text-primary-600" /> Sección Nosotros
          </h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Título de Nosotros</label>
              <input
                type="text"
                name="nosotrosTitulo"
                value={formData.nosotrosTitulo}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 p-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Texto Principal</label>
              <textarea
                name="nosotrosTexto"
                rows="3"
                value={formData.nosotrosTexto}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 p-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            
            <div className="pt-2">
              <label className="block text-sm font-medium text-gray-700 mb-3">Tarjetas Informativas (Debe haber 4)</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.nosotrosCards.map((card, idx) => (
                  <div key={idx} className="bg-white p-3 rounded border border-gray-200 shadow-sm">
                    <p className="text-xs font-semibold text-gray-500 mb-2">Tarjeta {idx + 1}</p>
                    <input
                      type="text"
                      placeholder="Título"
                      required
                      value={card.titulo}
                      onChange={(e) => handleCardChange(idx, 'titulo', e.target.value)}
                      className="w-full rounded border border-gray-300 p-1.5 text-sm mb-2 focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <textarea
                      placeholder="Descripción"
                      required
                      rows="2"
                      value={card.descripcion}
                      onChange={(e) => handleCardChange(idx, 'descripcion', e.target.value)}
                      className="w-full rounded border border-gray-300 p-1.5 text-sm focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="flex justify-end pt-4 border-t border-gray-200">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 focus:ring-4 focus:ring-primary-100 transition-colors disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            ) : (
              <Save className="w-5 h-5 mr-2" />
            )}
            Guardar Cambios
          </button>
        </div>

      </form>
    </div>
  );
};

export default PaginaPublicaTab;
