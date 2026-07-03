-- CreateTable
CREATE TABLE "ConfiguracionPublica" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "nombreSitio" TEXT NOT NULL DEFAULT 'Mi Hacienda',
    "telefono" TEXT,
    "whatsapp" TEXT,
    "correo" TEXT,
    "ubicacion" TEXT,
    "contactoTitulo" TEXT DEFAULT 'Contacto',
    "contactoTexto" TEXT,
    "nosotrosTitulo" TEXT DEFAULT 'Sobre Mi Hacienda',
    "nosotrosTexto" TEXT,
    "nosotrosCards" JSONB,
    "footerTexto" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConfiguracionPublica_pkey" PRIMARY KEY ("id")
);
