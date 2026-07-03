import React from 'react';
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import { usePublicConfig } from '../../layouts/PublicLayout';

const Contacto = () => {
  const config = usePublicConfig();

  return (
    <div className="bg-gray-50 min-h-[80vh] py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-10 md:p-12 text-center border-b border-gray-100">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{config.contactoTitulo}</h1>
            <p className="text-lg text-gray-600 whitespace-pre-wrap">
              {config.contactoTexto}
            </p>
          </div>
          
          <div className="p-10 md:p-12">
            <div className="space-y-8 max-w-sm mx-auto">
              
              {config.telefono && (
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center flex-shrink-0">
                    <Phone className="text-primary-600" size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Teléfono</p>
                    <p className="text-lg font-bold text-gray-900">{config.telefono}</p>
                  </div>
                </div>
              )}

              {config.whatsapp && (
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center flex-shrink-0">
                    <MessageCircle className="text-green-600" size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">WhatsApp</p>
                    <p className="text-lg font-bold text-gray-900">{config.whatsapp}</p>
                  </div>
                </div>
              )}

              {config.correo && (
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center flex-shrink-0">
                    <Mail className="text-primary-600" size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Correo</p>
                    <p className="text-lg font-bold text-gray-900">{config.correo}</p>
                  </div>
                </div>
              )}

              {config.ubicacion && (
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center flex-shrink-0">
                    <MapPin className="text-primary-600" size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Ubicación</p>
                    <p className="text-lg font-bold text-gray-900">{config.ubicacion}</p>
                  </div>
                </div>
              )}
            </div>

            {config.whatsapp && (
              <div className="mt-12 text-center">
                <a 
                  href={`https://wa.me/${config.whatsapp}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors shadow-sm"
                >
                  <MessageCircle size={24} />
                  <span>Contactar por WhatsApp</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contacto;
