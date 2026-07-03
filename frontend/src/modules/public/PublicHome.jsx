import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import AnimalCardPublic from './AnimalCardPublic';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { usePublicConfig } from '../../layouts/PublicLayout';

const PublicHome = () => {
  const [animales, setAnimales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const config = usePublicConfig();

  useEffect(() => {
    const fetchAnimales = async () => {
      try {
        const res = await api.get('/public/animales');
        setAnimales(res.data);
      } catch (err) {
        setError('No se pudieron cargar los animales disponibles.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnimales();
  }, []);

  return (
    <div className="bg-white min-h-[80vh]">
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Ganado Disponible</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Consulta nuestro catálogo de animales disponibles para compra o información. 
            Comunícate directamente con la administración mediante WhatsApp.
          </p>
        </div>

        {loading ? (
          <div className="py-20">
            <LoadingSpinner text="Cargando catálogo..." />
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-500 font-bold">{error}</div>
        ) : animales.length === 0 ? (
          <div className="py-20 max-w-lg mx-auto">
            <EmptyState
              title="No hay ganado publicado"
              message="Actualmente no tenemos animales publicados en nuestro catálogo público. Vuelve a revisar más adelante."
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {animales.map((animal) => (
              <AnimalCardPublic key={animal.id} animal={animal} whatsapp={config?.whatsapp} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default PublicHome;
