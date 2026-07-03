class AnnulVenta {
  constructor(ventasRepository) {
    this.ventasRepository = ventasRepository;
  }

  async execute(id, motivoAnulacion, parcelaReingresoId) {
    if (!id) {
      throw new Error('ID de la venta es requerido.');
    }

    if (!motivoAnulacion || motivoAnulacion.trim() === '') {
      throw new Error('El motivo de anulación es obligatorio.');
    }

    if (motivoAnulacion.trim().length < 20) {
      throw new Error('La anulación requiere un motivo detallado de al menos 20 caracteres.');
    }

    if (!parcelaReingresoId) {
      throw new Error('Debe seleccionar una parcela de reingreso para los animales.');
    }

    return await this.ventasRepository.anularVenta(
      id,
      motivoAnulacion.trim(),
      parcelaReingresoId
    );
  }
}

module.exports = AnnulVenta;