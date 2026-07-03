-- AlterTable
ALTER TABLE "Animal" ADD COLUMN     "descripcionPublica" TEXT,
ADD COLUMN     "fotoUrl" TEXT,
ADD COLUMN     "precioPublico" DECIMAL(12,2),
ADD COLUMN     "publicarWeb" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "telefonoConsulta" TEXT;
