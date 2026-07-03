const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class PublicController {
  async getAnimalesPublicos(req, res) {
    try {
      const animales = await prisma.animal.findMany({
        where: {
          publicarWeb: true,
          estado: true,
          vendido: false
        },
        select: {
          id: true,
          nroArete: true,
          nombre: true,
          sexo: true,
          fotoUrl: true,
          descripcionPublica: true,
          precioPublico: true,
          telefonoConsulta: true,
          raza: {
            select: { nombre: true }
          },
          categoria: {
            select: { nombre: true }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });
      res.json(animales);
    } catch (error) {
      res.status(500).json({ error: 'Error obteniendo animales publicados' });
    }
  }

  async getConfiguracionPublica(req, res) {
    try {
      let config = await prisma.configuracionPublica.findFirst();

      if (!config) {
        // En caso de que no haya configuración, devolver defaults temporales. 
        // El ADMIN al entrar a configuración los creará en base de datos.
        const defaultCards = [
          {
            "titulo": "Organización",
            "descripcion": "Mantenga el registro detallado de cada animal, su genética, procedencia y ubicación física en la propiedad."
          },
          {
            "titulo": "Control",
            "descripcion": "Supervise los inventarios de alimentos, tratamientos médicos, categorías de ganado y movimientos diarios."
          },
          {
            "titulo": "Seguridad",
            "descripcion": "El sistema permite gestionar permisos por roles para proteger la información comercial y productiva."
          },
          {
            "titulo": "Informes",
            "descripcion": "Analiza compras, ventas y estado general de la hacienda para optimizar la toma de decisiones."
          }
        ];

        config = {
          nombreSitio: "Mi Hacienda",
          telefono: "70000000",
          whatsapp: "59170000000",
          correo: "contacto@mihacienda.com",
          ubicacion: "Bolivia",
          contactoTitulo: "Contacto",
          contactoTexto: "Para mayor información sobre el sistema o los animales disponibles, comuníquese con la administración.",
          nosotrosTitulo: "Sobre Mi Hacienda",
          nosotrosTexto: "Mi Hacienda es un sistema web diseñado para facilitar la administración ganadera, permitiendo registrar animales, controlar tratamientos sanitarios, gestionar inventario, compras, ventas, usuarios y reportes desde una plataforma organizada y fácil de usar.",
          nosotrosCards: defaultCards,
          footerTexto: "© 2026 Mi Hacienda. Todos los derechos reservados."
        };
      }

      res.status(200).json(config);
    } catch (error) {
      console.error('[PublicController] Error obteniendo configuracion publica:', error);
      res.status(500).json({ error: 'Error obteniendo configuracion publica' });
    }
  }
}

module.exports = PublicController;
