import React from 'react';
import { MessageCircle } from 'lucide-react';

import { SERVER_BASE_URL } from '../../api/axios';

const AnimalCardPublic = ({ animal, whatsapp }) => {
  const normalizarWhatsapp = (numero) => {
    if (!numero) return '59170000000';
    return String(numero).replace(/\D/g, '');
  };

  const crearLinkWhatsapp = () => {
    const numero = normalizarWhatsapp(whatsapp);
    const identificador = `${animal.nombre || 'Animal'}${animal.nroArete ? ` (${animal.nroArete})` : ''}`;
    const mensaje = `Hola, estoy interesado en el animal ${identificador}. Quisiera más información.`;
    return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
  };

  const getImageUrl = (url) => {
    if (!url) return 'https://placehold.co/600x400/eee/999?text=Sin+Foto';
    if (url.startsWith('http')) return url;
    return `${SERVER_BASE_URL}${url}`;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-100 flex flex-col h-full">
      <div className="h-48 w-full bg-gray-200 relative overflow-hidden">
        <img 
          src={getImageUrl(animal.fotoUrl)} 
          alt={animal.nombre} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-gray-700 shadow-sm">
          {animal.categoria?.nombre || 'General'}
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-1">
          <h3 className="text-lg font-bold text-gray-900">{animal.nombre}</h3>
          <span className="text-sm font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded">#{animal.nroArete}</span>
        </div>
        <p className="text-sm font-medium text-gray-500 mb-3">
          Raza: {animal.raza?.nombre || 'N/A'} • Sexo: {animal.sexo}
        </p>
        
        <p className="text-gray-600 text-sm flex-grow mb-4">
          {animal.descripcionPublica || 'No hay descripción disponible.'}
        </p>

        {animal.precioPublico && (
          <div className="mb-4">
            <span className="text-xs text-gray-500 block">Precio Referencial</span>
            <span className="font-bold text-emerald-600 text-lg">Bs. {Number(animal.precioPublico).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
          </div>
        )}
        
        <a 
          href={crearLinkWhatsapp()} 
          target="_blank" 
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center space-x-2 bg-green-500 hover:bg-green-600 text-white py-2.5 rounded-xl font-medium transition-colors shadow-sm"
        >
          <MessageCircle size={18} />
          <span>Consultar por WhatsApp</span>
        </a>
      </div>
    </div>
  );
};

export default AnimalCardPublic;
