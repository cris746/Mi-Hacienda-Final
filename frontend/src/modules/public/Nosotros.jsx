import React from 'react';
import { Shield, BookOpen, BarChart, Server } from 'lucide-react';
import { usePublicConfig } from '../../layouts/PublicLayout';

const Nosotros = () => {
  const config = usePublicConfig();

  // Mapeamos los iconos dinámicamente según la posición o podemos usar uno fijo.
  const icons = [
    <BookOpen className="text-primary-600" size={28} />,
    <Server className="text-primary-600" size={28} />,
    <Shield className="text-primary-600" size={28} />,
    <BarChart className="text-primary-600" size={28} />
  ];

  return (
    <div className="bg-white min-h-[80vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">{config.nosotrosTitulo}</h1>
          <p className="text-xl text-gray-600 leading-relaxed whitespace-pre-wrap">
            {config.nosotrosTexto}
          </p>
        </div>

        {config.nosotrosCards && config.nosotrosCards.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {config.nosotrosCards.map((card, idx) => (
              <div key={idx} className="bg-gray-50 rounded-2xl p-8 border border-gray-100 hover:shadow-md transition-shadow">
                <div className="mb-4">
                  {icons[idx % icons.length]}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{card.titulo}</h3>
                <p className="text-gray-600">{card.descripcion}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Nosotros;
