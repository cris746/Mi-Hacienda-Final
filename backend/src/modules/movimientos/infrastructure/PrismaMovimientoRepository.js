const IMovimientoRepository = require('../domain/IMovimientoRepository');
const prisma = require('../../../shared/infrastructure/persistence/prisma');

class PrismaMovimientoRepository extends IMovimientoRepository {
  async saveParcela(parcelaData) {
    return await prisma.parcela.create({
      data: parcelaData
    });
  }

  async findParcelaById(id) {
    return await prisma.parcela.findUnique({
      where: { id: parseInt(id) }
    });
  }

  async findAnimalById(id) {
    return await prisma.animal.findUnique({
      where: { id: parseInt(id) }
    });
  }

  async findAllParcelas(includeInactive = false) {
    const where = includeInactive ? {} : { estado: true };
    return await prisma.parcela.findMany({
      where,
      orderBy: { nombre: 'asc' }
    });
  }

  async findParcelaByName(nombre) {
    return await prisma.parcela.findFirst({
      where: {
        nombre: {
          equals: nombre,
          mode: 'insensitive'
        }
      }
    });
  }

  async updateParcela(id, data) {
    return await prisma.parcela.update({
      where: { id: parseInt(id) },
      data
    });
  }

  async saveMovimiento(movimientoData) {
    return await prisma.movimiento.create({
      data: {
        animalId: parseInt(movimientoData.animalId),
        parcelaId: parseInt(movimientoData.parcelaId),
        fechaIngreso: movimientoData.fechaIngreso || new Date(),
        observacion: movimientoData.observacion || null
      },
      include: {
        animal: true,
        parcela: true
      }
    });
  }

  async findActiveMovimientoByAnimal(animalId) {
    return await prisma.movimiento.findFirst({
      where: {
        animalId: parseInt(animalId),
        fechaSalida: null
      }
    });
  }

  async findHistoryByAnimal(animalId) {
    return await prisma.movimiento.findMany({
      where: {
        animalId: parseInt(animalId)
      },
      include: {
        parcela: true,
        animal: {
          select: { nombre: true, nroArete: true }
        }
      },
      orderBy: {
        fechaIngreso: 'desc'
      }
    });
  }

    async transferirAnimal(animalId, nuevaParcelaId, fechaIngreso, observacion) {
    const animalIdNumber = Number(animalId);
    const nuevaParcelaIdNumber = Number(nuevaParcelaId);
    const fechaMovimiento = fechaIngreso ? new Date(fechaIngreso) : new Date();
    const observacionLimpia = observacion?.trim() || null;

    if (!Number.isInteger(animalIdNumber) || animalIdNumber <= 0) {
      throw new Error('El ID del animal debe ser válido.');
    }

    if (!Number.isInteger(nuevaParcelaIdNumber) || nuevaParcelaIdNumber <= 0) {
      throw new Error('La parcela de destino debe ser válida.');
    }

    if (Number.isNaN(fechaMovimiento.getTime())) {
      throw new Error('La fecha de ingreso no es válida.');
    }

    return await prisma.$transaction(async (tx) => {
      const animales = await tx.$queryRaw`
        SELECT *
        FROM "Animal"
        WHERE id = ${animalIdNumber}
        FOR UPDATE
      `;

      const animal = animales[0];

      if (!animal) {
        throw new Error('Animal no encontrado.');
      }

      if (animal.vendido) {
        throw new Error('No se puede mover un animal vendido.');
      }

      if (animal.estado === false) {
        throw new Error('No se puede mover un animal inactivo.');
      }

      const parcelaDestino = await tx.parcela.findUnique({
        where: {
          id: nuevaParcelaIdNumber
        }
      });

      if (!parcelaDestino) {
        throw new Error('Parcela de destino no encontrada.');
      }

      if (parcelaDestino.estado === false) {
        throw new Error('La parcela de destino está inactiva.');
      }

      const movimientosActivos = await tx.$queryRaw`
        SELECT *
        FROM "Movimiento"
        WHERE "animalId" = ${animalIdNumber}
        AND "fechaSalida" IS NULL
        FOR UPDATE
      `;

      if (movimientosActivos.length > 1) {
        throw new Error('El animal tiene más de una ubicación activa. Corrige su historial antes de transferirlo.');
      }

      const movimientoActivo = movimientosActivos[0] || null;

      if (movimientoActivo && movimientoActivo.parcelaId === nuevaParcelaIdNumber) {
        throw new Error('El animal ya se encuentra en esa parcela.');
      }

      if (movimientoActivo) {
        await tx.movimiento.update({
          where: {
            id: movimientoActivo.id
          },
          data: {
            fechaSalida: fechaMovimiento
          }
        });
      }

      return await tx.movimiento.create({
        data: {
          animalId: animalIdNumber,
          parcelaId: nuevaParcelaIdNumber,
          fechaIngreso: fechaMovimiento,
          observacion: observacionLimpia
        },
        include: {
          animal: true,
          parcela: true
        }
      });
    });
  }

  async getAnimalsWithLocation() {
    return await prisma.animal.findMany({
      where: {
        estado: true,
        vendido: false
      },
      include: {
        raza: true,
        categoria: true,
        movimientos: {
          where: { fechaSalida: null },
          include: { parcela: true },
          take: 1
        }
      },
      orderBy: { nombre: 'asc' }
    });
  }
}

module.exports = PrismaMovimientoRepository;
