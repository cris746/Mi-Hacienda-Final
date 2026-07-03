import React, { createContext, useState, useEffect, useContext } from 'react';
import { Outlet } from 'react-router-dom';
import PublicNavbar from '../modules/public/PublicNavbar';
import api from '../api/axios';

// Create context for public configuration
export const PublicConfigContext = createContext(null);

export const usePublicConfig = () => {
  const context = useContext(PublicConfigContext);
  if (!context) {
    throw new Error('usePublicConfig debe usarse dentro de PublicLayout');
  }
  return context;
};

const PublicLayout = () => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const { data } = await api.get('/public/configuracion');
        setConfig(data);
      } catch (error) {
        console.error('Error fetching public config:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Cargando...</div>;
  }

  // Fallback defaults in case API fails or has no data
  const safeConfig = config || {
    nombreSitio: "Mi Hacienda",
    telefono: "70000000",
    whatsapp: "59170000000",
    correo: "contacto@mihacienda.com",
    ubicacion: "Bolivia",
    contactoTitulo: "Contacto",
    contactoTexto: "Para mayor información sobre el sistema o los animales disponibles, comuníquese con la administración.",
    nosotrosTitulo: "Sobre Mi Hacienda",
    nosotrosTexto: "Mi Hacienda es un sistema web diseñado para facilitar la administración ganadera, permitiendo registrar animales, controlar tratamientos sanitarios, gestionar inventario, compras, ventas, usuarios y reportes desde una plataforma organizada y fácil de usar.",
    footerTexto: "© " + new Date().getFullYear() + " Mi Hacienda. Todos los derechos reservados.",
    nosotrosCards: [
      { titulo: "Organización", descripcion: "Mantenga el registro detallado de cada animal, su genética, procedencia y ubicación física en la propiedad." },
      { titulo: "Control", descripcion: "Supervise los inventarios de alimentos, tratamientos médicos, categorías de ganado y movimientos diarios." },
      { titulo: "Seguridad", descripcion: "El sistema permite gestionar permisos por roles para proteger la información comercial y productiva." },
      { titulo: "Informes", descripcion: "Analiza compras, ventas y estado general de la hacienda para optimizar la toma de decisiones." }
    ]
  };

  return (
    <PublicConfigContext.Provider value={safeConfig}>
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <PublicNavbar />
        <main className="flex-grow">
          <Outlet />
        </main>
        <footer className="bg-white border-t border-gray-200 mt-12 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-500 text-sm">
            {safeConfig.footerTexto}
          </div>
        </footer>
      </div>
    </PublicConfigContext.Provider>
  );
};

export default PublicLayout;
