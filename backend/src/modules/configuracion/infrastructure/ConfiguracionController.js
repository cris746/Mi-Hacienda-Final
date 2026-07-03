const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class ConfiguracionController {
  constructor() {
    this.backupsDir = path.join(__dirname, '../../../../..', 'database_backups');
  }

  async listarBackups(req, res) {
    try {
      if (!fs.existsSync(this.backupsDir)) {
        return res.status(200).json({ data: [] });
      }

      const files = fs.readdirSync(this.backupsDir);
      const backups = [];

      for (const file of files) {
        if (file.endsWith('.backup')) {
          const filePath = path.join(this.backupsDir, file);
          const stats = fs.statSync(filePath);
          backups.push({
            nombre: file,
            tamano: stats.size,
            fecha: stats.mtime,
            extension: '.backup'
          });
        }
      }

      backups.sort((a, b) => b.fecha - a.fecha);
      res.status(200).json({ data: backups });
    } catch (error) {
      console.error('[ConfiguracionController] Error listando backups:', error);
      res.status(500).json({ error: 'Error al listar los backups' });
    }
  }

  async crearBackup(req, res) {
    try {
      const dbUrl = process.env.DATABASE_URL;
      if (!dbUrl) {
        return res.status(500).json({ error: 'DATABASE_URL no definida' });
      }

      const parsedUrl = new URL(dbUrl);
      const host = parsedUrl.hostname;
      const port = parsedUrl.port || '5432';
      const username = parsedUrl.username;
      const password = parsedUrl.password;
      const database = parsedUrl.pathname.replace('/', '');

      const date = new Date();
      const pad = (n) => n.toString().padStart(2, '0');
      const yyyy = date.getFullYear();
      const mm = pad(date.getMonth() + 1);
      const dd = pad(date.getDate());
      const hh = pad(date.getHours());
      const min = pad(date.getMinutes());
      const fileName = `Mi_Hacienda_${yyyy}-${mm}-${dd}_${hh}-${min}.backup`;
      
      const filePath = path.join(this.backupsDir, fileName);

      const envVars = { ...process.env };
      if (password) {
        envVars.PGPASSWORD = password;
      }

      const pgDumpPath = "C:\\Program Files\\PostgreSQL\\17\\bin\\pg_dump.exe";
      const args = [
        '-h', host,
        '-p', port,
        '-U', username,
        '-F', 'c',
        '-f', filePath,
        database
      ];

      execFile(pgDumpPath, args, { env: envVars }, (error, stdout, stderr) => {
        if (error) {
          console.error('[ConfiguracionController] Error en pg_dump:', error);
          return res.status(500).json({ error: 'Error al generar el backup' });
        }
        
        if (fs.existsSync(filePath)) {
           const stats = fs.statSync(filePath);
           if (stats.size > 0) {
              return res.status(200).json({ message: 'Backup creado exitosamente', nombre: fileName });
           } else {
              return res.status(500).json({ error: 'El archivo de backup generado esta vacio (0 KB)' });
           }
        } else {
           return res.status(500).json({ error: 'El archivo de backup no se creo' });
        }
      });
    } catch (error) {
      console.error('[ConfiguracionController] Error en crearBackup:', error);
      res.status(500).json({ error: 'Error inesperado al generar el backup' });
    }
  }

  async descargarBackup(req, res) {
    try {
      const nombre = req.params.nombre;
      
      if (!nombre || typeof nombre !== 'string') {
        return res.status(400).json({ error: 'Nombre de archivo invalido' });
      }
      
      if (!nombre.endsWith('.backup')) {
        return res.status(400).json({ error: 'Solo se permiten archivos .backup' });
      }
      
      if (nombre.includes('/') || nombre.includes('\\') || nombre.includes('..')) {
        return res.status(400).json({ error: 'Ruta invalida' });
      }
      
      const regex = /^[a-zA-Z0-9_.-]+$/;
      if (!regex.test(nombre)) {
        return res.status(400).json({ error: 'Caracteres no permitidos en el nombre' });
      }

      const filePath = path.join(this.backupsDir, nombre);
      
      const resolvedPath = path.resolve(filePath);
      const expectedDir = path.resolve(this.backupsDir);
      
      if (!resolvedPath.startsWith(expectedDir)) {
         return res.status(403).json({ error: 'Acceso denegado' });
      }

      if (!fs.existsSync(resolvedPath)) {
        return res.status(404).json({ error: 'Archivo no encontrado' });
      }

      res.download(resolvedPath);
    } catch (error) {
      console.error('[ConfiguracionController] Error descargando backup:', error);
      res.status(500).json({ error: 'Error al descargar el archivo' });
    }
  }

  async getConfiguracionPublica(req, res) {
    try {
      let config = await prisma.configuracionPublica.findFirst();

      if (!config) {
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

        config = await prisma.configuracionPublica.create({
          data: {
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
          }
        });
      }

      res.status(200).json(config);
    } catch (error) {
      console.error('[ConfiguracionController] Error obteniendo configuracion publica:', error);
      res.status(500).json({ error: 'Error al obtener la configuracion publica' });
    }
  }

  async updateConfiguracionPublica(req, res) {
    try {
      const {
        nombreSitio,
        telefono,
        whatsapp,
        correo,
        ubicacion,
        contactoTitulo,
        contactoTexto,
        nosotrosTitulo,
        nosotrosTexto,
        nosotrosCards,
        footerTexto
      } = req.body;

      if (!nombreSitio || nombreSitio.trim() === '') {
        return res.status(400).json({ error: 'El nombre del sitio es obligatorio' });
      }

      if (correo && correo.trim() !== '') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(correo)) {
          return res.status(400).json({ error: 'Formato de correo electrónico inválido' });
        }
      }

      if (whatsapp && whatsapp.trim() !== '') {
        const wpRegex = /^[0-9]+$/;
        if (!wpRegex.test(whatsapp)) {
          return res.status(400).json({ error: 'El número de WhatsApp solo debe contener números' });
        }
      }

      if (nosotrosCards) {
        if (!Array.isArray(nosotrosCards) || nosotrosCards.length !== 4) {
          return res.status(400).json({ error: 'Se requieren exactamente 4 tarjetas informativas' });
        }
        for (const card of nosotrosCards) {
          if (!card.titulo || !card.descripcion) {
             return res.status(400).json({ error: 'Cada tarjeta debe tener título y descripción' });
          }
        }
      }

      let config = await prisma.configuracionPublica.findFirst();

      if (!config) {
        config = await prisma.configuracionPublica.create({ data: { nombreSitio } });
      }

      const updated = await prisma.configuracionPublica.update({
        where: { id: config.id },
        data: {
          nombreSitio,
          telefono,
          whatsapp,
          correo,
          ubicacion,
          contactoTitulo,
          contactoTexto,
          nosotrosTitulo,
          nosotrosTexto,
          nosotrosCards,
          footerTexto
        }
      });

      res.status(200).json({ message: 'Configuración actualizada exitosamente', data: updated });
    } catch (error) {
      console.error('[ConfiguracionController] Error actualizando configuracion publica:', error);
      res.status(500).json({ error: 'Error al actualizar la configuracion publica' });
    }
  }
}

module.exports = ConfiguracionController;
