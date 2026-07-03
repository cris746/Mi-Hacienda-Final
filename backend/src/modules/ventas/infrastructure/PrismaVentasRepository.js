const IVentasRepository = require('../domain/IVentasRepository');
const prisma = require('../../../shared/infrastructure/persistence/prisma');

class PrismaVentasRepository extends IVentasRepository {
  async saveCliente(data) {
    return await prisma.cliente.create({ data });
  }

  async findAllClientes() {
    return await prisma.cliente.findMany({
      orderBy: { nombre: 'asc' }
    });
  }

  async findClienteById(id) {
    return await prisma.cliente.findUnique({
      where: { id: parseInt(id) }
    });
  }

  async updateCliente(id, data) {
    return await prisma.cliente.update({
      where: { id: parseInt(id) },
      data
    });
  }

  async changeClienteStatus(id, status) {
    return await prisma.cliente.update({
      where: { id: parseInt(id) },
      data: { estado: status }
    });
  }

  async saveVenta(data) {
    const { clienteId, detalles, numeroFactura, observacion } = data;

    const clienteIdNumber = Number(clienteId);
    const observacionLimpia = observacion?.trim() || null;
    const numeroFacturaLimpio = numeroFactura?.trim() || null;

    if (!Number.isInteger(clienteIdNumber) || clienteIdNumber <= 0) {
      throw new Error('El cliente de la venta es obligatorio.');
    }

    if (!Array.isArray(detalles) || detalles.length === 0) {
      throw new Error('La venta debe tener al menos un detalle.');
    }

    const animalIds = detalles.map((detalle) => {
      const animalIdNumber = Number(detalle.animalId);

      if (!Number.isInteger(animalIdNumber) || animalIdNumber <= 0) {
        throw new Error('Cada detalle debe tener un animal válido.');
      }

      return animalIdNumber;
    });

    const animalIdsUnicos = [...new Set(animalIds)];

    if (animalIdsUnicos.length !== animalIds.length) {
      throw new Error('No puedes vender el mismo animal dos veces en la misma venta.');
    }

    return await prisma.$transaction(async (tx) => {
      const cliente = await tx.cliente.findUnique({
        where: {
          id: clienteIdNumber
        }
      });

      if (!cliente) {
        throw new Error('Cliente no encontrado.');
      }

      if (cliente.estado === false) {
        throw new Error('El cliente está inactivo.');
      }

      const idsOrdenados = [...animalIdsUnicos].sort((a, b) => a - b);
      const animalesBloqueados = [];
      const movimientosActivosMap = new Map();

      for (const animalId of idsOrdenados) {
        const animales = await tx.$queryRaw`
          SELECT *
          FROM "Animal"
          WHERE id = ${animalId}
          FOR UPDATE
        `;

        const animal = animales[0];

        if (!animal) {
          throw new Error(`Animal con ID ${animalId} no encontrado.`);
        }

        if (animal.vendido) {
          throw new Error(`El animal con arete ${animal.nroArete} ya fue vendido.`);
        }

        if (animal.estado === false) {
          throw new Error(`El animal con arete ${animal.nroArete} está inactivo y no puede venderse.`);
        }

        const movimientos = await tx.$queryRaw`
          SELECT *
          FROM "Movimiento"
          WHERE "animalId" = ${animalId}
          AND "fechaSalida" IS NULL
          FOR UPDATE
        `;

        if (!movimientos || movimientos.length === 0) {
          throw new Error(
            `El animal con arete ${animal.nroArete} no tiene ubicación activa. No puede venderse porque no está asignado físicamente a una parcela.`
          );
        }

        if (movimientos.length > 1) {
          throw new Error(
            `El animal con arete ${animal.nroArete} tiene más de una ubicación activa. Corrige su historial antes de vender.`
          );
        }

        animalesBloqueados.push(animal);
        movimientosActivosMap.set(animal.id, movimientos[0]);
      }

      const animalesMap = new Map(
        animalesBloqueados.map((animal) => [animal.id, animal])
      );

      const detallesProcesados = detalles.map((detalle) => {
        const animalIdNumber = Number(detalle.animalId);
        const animal = animalesMap.get(animalIdNumber);

        const cantidadNumber =
          detalle.cantidad !== undefined && detalle.cantidad !== ''
            ? Number(detalle.cantidad)
            : 1;

        const pesoVentaNumber =
          detalle.pesoVenta !== undefined && detalle.pesoVenta !== ''
            ? Number(detalle.pesoVenta)
            : null;

        const precioKgNumber =
          detalle.precioKg !== undefined && detalle.precioKg !== ''
            ? Number(detalle.precioKg)
            : null;

        const precioNumber =
          detalle.precio !== undefined && detalle.precio !== ''
            ? Number(detalle.precio)
            : null;

        if (Number.isNaN(cantidadNumber) || cantidadNumber <= 0) {
          throw new Error(`La cantidad para el animal ${animal.nroArete} debe ser válida.`);
        }

        if (
          pesoVentaNumber !== null &&
          (Number.isNaN(pesoVentaNumber) || pesoVentaNumber <= 0)
        ) {
          throw new Error(`El peso de venta del animal ${animal.nroArete} debe ser válido.`);
        }

        if (
          precioKgNumber !== null &&
          (Number.isNaN(precioKgNumber) || precioKgNumber <= 0)
        ) {
          throw new Error(`El precio por kilo del animal ${animal.nroArete} debe ser válido.`);
        }

        if (
          precioNumber !== null &&
          (Number.isNaN(precioNumber) || precioNumber <= 0)
        ) {
          throw new Error(`El precio del animal ${animal.nroArete} debe ser válido.`);
        }

        let subtotalCalculado;

        if (pesoVentaNumber !== null && precioKgNumber !== null) {
          subtotalCalculado = pesoVentaNumber * precioKgNumber;
        } else if (precioNumber !== null) {
          subtotalCalculado = cantidadNumber * precioNumber;
        } else {
          throw new Error(`Debe registrar precio de venta para el animal ${animal.nroArete}.`);
        }

        const precioCompraAnimal =
          animal.precioCompra !== null && animal.precioCompra !== undefined
            ? Number(animal.precioCompra)
            : null;

        const gananciaAnimal =
          precioCompraAnimal !== null
            ? subtotalCalculado - precioCompraAnimal
            : null;

        return {
          animalId: animalIdNumber,
          cantidad: cantidadNumber,
          precio: precioNumber !== null ? precioNumber : precioKgNumber,
          subtotal: subtotalCalculado,
          pesoVenta: pesoVentaNumber,
          precioKg: precioKgNumber,
          precioCompraAnimal,
          gananciaAnimal
        };
      });

      const totalCalculado = detallesProcesados.reduce((total, detalle) => {
        return total + detalle.subtotal;
      }, 0);

      if (totalCalculado <= 0) {
        throw new Error('El total de la venta debe ser mayor a 0.');
      }

      const fechaSalidaVenta = new Date();

      for (const detalle of detallesProcesados) {
        const movimientoActivo = movimientosActivosMap.get(detalle.animalId);

        await tx.movimiento.update({
          where: {
            id: movimientoActivo.id
          },
          data: {
            fechaSalida: fechaSalidaVenta
          }
        });
console.log('Movimiento cerrado correctamente:', movimientoActivo.id);
        await tx.animal.update({
          where: {
            id: detalle.animalId
          },
          data: {
            vendido: true,
            estado: false,
            peso: detalle.pesoVenta !== null ? detalle.pesoVenta : undefined
          }
        });
      }

      return await tx.venta.create({
        data: {
          total: totalCalculado,
          numeroFactura: numeroFacturaLimpio,
          observacion: observacionLimpia,
          cliente: {
            connect: {
              id: clienteIdNumber
            }
          },
          detalles: {
            create: detallesProcesados.map((detalle) => ({
              cantidad: detalle.cantidad,
              precio: detalle.precio,
              subtotal: detalle.subtotal,
              pesoVenta: detalle.pesoVenta,
              precioKg: detalle.precioKg,
              precioCompraAnimal: detalle.precioCompraAnimal,
              gananciaAnimal: detalle.gananciaAnimal,
              animalId: detalle.animalId
            }))
          }
        },
        include: {
          cliente: true,
          detalles: {
            include: {
              animal: {
                select: {
                  nombre: true,
                  nroArete: true
                }
              }
            }
          }
        }
      });
    });
  }

  async findAllVentas() {
    return await prisma.venta.findMany({
      include: {
        cliente: true,
        detalles: {
          include: {
            animal: {
              select: {
                id: true,
                nombre: true,
                nroArete: true,
                peso: true
              }
            }
          }
        }
      },
      orderBy: { fecha: 'desc' }
    });
  }

  async findVentaById(id) {
    return await prisma.venta.findUnique({
      where: { id: parseInt(id) },
      include: {
        cliente: true,
        detalles: {
          include: {
            animal: {
              select: { nombre: true, nroArete: true }
            }
          }
        }
      }
    });
  }

  async findAnimalById(id) {
    return await prisma.animal.findUnique({
      where: { id: parseInt(id) }
    });
  }
  async anularVenta(id, motivoAnulacion, parcelaReingresoId) {
    const ventaIdNumber = Number(id);
    const parcelaReingresoIdNumber = Number(parcelaReingresoId);
    const motivo = motivoAnulacion?.trim();

    if (!Number.isInteger(ventaIdNumber) || ventaIdNumber <= 0) {
      throw new Error('El ID de la venta debe ser válido.');
    }

    if (!motivo || motivo.length < 20) {
      throw new Error('La anulación requiere un motivo detallado de al menos 20 caracteres.');
    }

    if (!Number.isInteger(parcelaReingresoIdNumber) || parcelaReingresoIdNumber <= 0) {
      throw new Error('Debe seleccionar una parcela de reingreso para los animales.');
    }

    return await prisma.$transaction(async (tx) => {
      const ventasBloqueadas = await tx.$queryRaw`
        SELECT *
        FROM "Venta"
        WHERE id = ${ventaIdNumber}
        FOR UPDATE
      `;

      const ventaBloqueada = ventasBloqueadas[0];

      if (!ventaBloqueada) {
        throw new Error('Venta no encontrada.');
      }

      if (ventaBloqueada.estado === false) {
        throw new Error('La venta ya se encuentra anulada.');
      }

      const venta = await tx.venta.findUnique({
        where: { id: ventaIdNumber },
        include: { detalles: true }
      });

      if (!venta.detalles || venta.detalles.length === 0) {
        throw new Error('La venta no tiene detalles.');
      }

      const parcelas = await tx.$queryRaw`
        SELECT *
        FROM "Parcela"
        WHERE id = ${parcelaReingresoIdNumber}
        FOR UPDATE
      `;

      const parcelaReingreso = parcelas[0];

      if (!parcelaReingreso) {
        throw new Error('Parcela de reingreso no encontrada.');
      }

      if (parcelaReingreso.estado === false) {
        throw new Error('La parcela de reingreso está inactiva.');
      }

      const animalIds = venta.detalles
        .filter((detalle) => detalle.animalId)
        .map((detalle) => Number(detalle.animalId));

      const animalIdsUnicos = [...new Set(animalIds)].sort((a, b) => a - b);

      if (animalIdsUnicos.length === 0) {
        throw new Error('La venta no tiene animales asociados.');
      }

      const fechaReingreso = new Date();

      for (const animalId of animalIdsUnicos) {
        const animales = await tx.$queryRaw`
          SELECT *
          FROM "Animal"
          WHERE id = ${animalId}
          FOR UPDATE
        `;

        const animal = animales[0];

        if (!animal) {
          throw new Error(`Animal con ID ${animalId} no encontrado.`);
        }

        if (!animal.vendido) {
          throw new Error(`El animal con arete ${animal.nroArete} no figura como vendido.`);
        }

        const movimientosActivos = await tx.$queryRaw`
          SELECT *
          FROM "Movimiento"
          WHERE "animalId" = ${animalId}
          AND "fechaSalida" IS NULL
          FOR UPDATE
        `;

        if (movimientosActivos.length > 1) {
          throw new Error(
            `El animal con arete ${animal.nroArete} tiene más de una ubicación activa. Corrige su historial antes de anular la venta.`
          );
        }

        if (movimientosActivos.length === 1) {
          await tx.movimiento.update({
            where: { id: movimientosActivos[0].id },
            data: { fechaSalida: fechaReingreso }
          });
        }

        await tx.animal.update({
          where: { id: animalId },
          data: {
            vendido: false,
            estado: true
          }
        });

        await tx.movimiento.create({
          data: {
            animalId,
            parcelaId: parcelaReingresoIdNumber,
            fechaIngreso: fechaReingreso,
            observacion: `Reingreso por anulación de venta #${ventaIdNumber}. Motivo: ${motivo}`
          }
        });
      }

      return await tx.venta.update({
        where: { id: ventaIdNumber },
        data: {
          estado: false,
          fechaAnulacion: fechaReingreso,
          motivoAnulacion: motivo
        }
      });
    });
  }
  }

module.exports = PrismaVentasRepository;
