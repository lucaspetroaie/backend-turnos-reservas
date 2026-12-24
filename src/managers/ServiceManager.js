const REQUIRED_FIELDS = [
  "name",
  "description",
  "duration",
  "price",
  "category",
  "available",
];

export class ServiceManager {
  constructor() {
    this.services = [];
    this.nextId = 1;
  }

  getServices() {
    return this.services;
  }

  getServiceById(id) {
    const numericId = Number(id);
    const service = this.services.find((item) => item.id === numericId);
    return service ?? null;
  }

  addService(serviceData) {
    if (!serviceData || typeof serviceData !== "object") {
      throw new Error("Los datos del servicio son obligatorios.");
    }

    if ("id" in serviceData) {
      throw new Error("No se debe enviar el campo 'id'; se genera automaticamente.");
    }

    const missingFields = REQUIRED_FIELDS.filter((field) => {
      if (field === "available") {
        return typeof serviceData.available !== "boolean";
      }
      const value = serviceData[field];
      return value === undefined || value === null || String(value).trim() === "";
    });

    if (missingFields.length > 0) {
      throw new Error(
        `Servicio incompleto. Faltan o son invalidos: ${missingFields.join(", ")}`
      );
    }

    const duration = Number(serviceData.duration);
    const price = Number(serviceData.price);

    if (!Number.isFinite(duration) || duration <= 0) {
      throw new Error("El campo 'duration' debe ser un numero mayor que 0.");
    }

    if (!Number.isFinite(price) || price < 0) {
      throw new Error("El campo 'price' debe ser un numero mayor o igual que 0.");
    }

    const newService = {
      id: this.nextId++,
      name: serviceData.name.trim(),
      description: serviceData.description.trim(),
      duration,
      price,
      category: serviceData.category.trim(),
      available: serviceData.available,
    };

    this.services.push(newService);
    return newService;
  }

  updateService(id, updatedData) {
    const numericId = Number(id);
    const index = this.services.findIndex((item) => item.id === numericId);

    if (index === -1) {
      return null;
    }

    if (!updatedData || typeof updatedData !== "object") {
      throw new Error("Los datos de actualizacion son obligatorios.");
    }

    const current = this.services[index];
    const { id: _ignoredId, ...safeUpdates } = updatedData;

    if (safeUpdates.duration !== undefined) {
      const duration = Number(safeUpdates.duration);
      if (!Number.isFinite(duration) || duration <= 0) {
        throw new Error("El campo 'duration' debe ser un numero mayor que 0.");
      }
      safeUpdates.duration = duration;
    }

    if (safeUpdates.price !== undefined) {
      const price = Number(safeUpdates.price);
      if (!Number.isFinite(price) || price < 0) {
        throw new Error("El campo 'price' debe ser un numero mayor o igual que 0.");
      }
      safeUpdates.price = price;
    }

    if (
      safeUpdates.available !== undefined &&
      typeof safeUpdates.available !== "boolean"
    ) {
      throw new Error("El campo 'available' debe ser booleano.");
    }

    const updatedService = {
      ...current,
      ...safeUpdates,
      id: current.id,
    };

    this.services[index] = updatedService;
    return updatedService;
  }

  deleteService(id) {
    const numericId = Number(id);
    const index = this.services.findIndex((item) => item.id === numericId);

    if (index === -1) {
      return null;
    }

    const [deleted] = this.services.splice(index, 1);
    return deleted;
  }
}
