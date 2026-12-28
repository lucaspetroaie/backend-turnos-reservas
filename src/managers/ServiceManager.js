import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";

const DEFAULT_FILE_PATH = fileURLToPath(
  new URL("../data/services.json", import.meta.url)
);

const REQUIRED_FIELDS = [
  "name",
  "description",
  "duration",
  "price",
  "category",
  "available",
];

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
    this.statusCode = 400;
  }
}

export class ServiceManager {
  constructor(filePath = DEFAULT_FILE_PATH) {
    this.filePath = filePath;
  }

  async #readServices() {
    try {
      const content = await fs.readFile(this.filePath, "utf-8");
      const parsed = JSON.parse(content);

      if (!Array.isArray(parsed)) {
        throw new Error(
          "El archivo de servicios no contiene un arreglo JSON válido."
        );
      }

      return parsed;
    } catch (error) {
      if (error?.code === "ENOENT") {
        return [];
      }

      if (error instanceof SyntaxError) {
        throw new Error(
          `JSON inválido en ${this.filePath}: ${error.message}`
        );
      }

      throw error;
    }
  }

  async #writeServices(services) {
    const serialized = `${JSON.stringify(services, null, 2)}\n`;
    await fs.writeFile(this.filePath, serialized, "utf-8");
  }

  #validateCreateData(serviceData) {
    if (
      !serviceData ||
      typeof serviceData !== "object" ||
      Array.isArray(serviceData)
    ) {
      throw new ValidationError("Los datos del servicio son obligatorios.");
    }

    if ("id" in serviceData) {
      throw new ValidationError(
        "No se debe enviar el campo 'id'; se genera automáticamente."
      );
    }

    const missingFields = REQUIRED_FIELDS.filter((field) => {
      if (field === "available") {
        return typeof serviceData.available !== "boolean";
      }
      const value = serviceData[field];
      return (
        value === undefined || value === null || String(value).trim() === ""
      );
    });

    if (missingFields.length > 0) {
      throw new ValidationError(
        `Servicio incompleto. Faltan o son inválidos: ${missingFields.join(", ")}`
      );
    }

    const duration = Number(serviceData.duration);
    const price = Number(serviceData.price);

    if (!Number.isFinite(duration) || duration <= 0) {
      throw new ValidationError(
        "El campo 'duration' debe ser un número mayor que 0."
      );
    }

    if (!Number.isFinite(price) || price < 0) {
      throw new ValidationError(
        "El campo 'price' debe ser un número mayor o igual que 0."
      );
    }

    return {
      name: String(serviceData.name).trim(),
      description: String(serviceData.description).trim(),
      duration,
      price,
      category: String(serviceData.category).trim().toLowerCase(),
      available: serviceData.available,
    };
  }

  #validateUpdateData(updatedData) {
    if (
      !updatedData ||
      typeof updatedData !== "object" ||
      Array.isArray(updatedData)
    ) {
      throw new ValidationError("Los datos de actualización son obligatorios.");
    }

    if ("id" in updatedData) {
      throw new ValidationError(
        "No se puede modificar el identificador 'id' del servicio."
      );
    }

    const patch = {};

    if (updatedData.name !== undefined) {
      if (String(updatedData.name).trim() === "") {
        throw new ValidationError("El campo 'name' no puede estar vacío.");
      }
      patch.name = String(updatedData.name).trim();
    }

    if (updatedData.description !== undefined) {
      if (String(updatedData.description).trim() === "") {
        throw new ValidationError(
          "El campo 'description' no puede estar vacío."
        );
      }
      patch.description = String(updatedData.description).trim();
    }

    if (updatedData.duration !== undefined) {
      const duration = Number(updatedData.duration);
      if (!Number.isFinite(duration) || duration <= 0) {
        throw new ValidationError(
          "El campo 'duration' debe ser un número mayor que 0."
        );
      }
      patch.duration = duration;
    }

    if (updatedData.price !== undefined) {
      const price = Number(updatedData.price);
      if (!Number.isFinite(price) || price < 0) {
        throw new ValidationError(
          "El campo 'price' debe ser un número mayor o igual que 0."
        );
      }
      patch.price = price;
    }

    if (updatedData.category !== undefined) {
      if (String(updatedData.category).trim() === "") {
        throw new ValidationError("El campo 'category' no puede estar vacío.");
      }
      patch.category = String(updatedData.category).trim().toLowerCase();
    }

    if (updatedData.available !== undefined) {
      if (typeof updatedData.available !== "boolean") {
        throw new ValidationError("El campo 'available' debe ser booleano.");
      }
      patch.available = updatedData.available;
    }

    return patch;
  }

  async getServices() {
    return this.#readServices();
  }

  async getServiceById(id) {
    const services = await this.#readServices();
    const numericId = Number(id);
    return services.find((item) => item.id === numericId) ?? null;
  }

  async addService(serviceData) {
    const validated = this.#validateCreateData(serviceData);
    const services = await this.#readServices();

    const maxId = services.reduce(
      (max, item) => Math.max(max, Number(item.id) || 0),
      0
    );

    const newService = {
      id: maxId + 1,
      ...validated,
    };

    services.push(newService);
    await this.#writeServices(services);
    return newService;
  }

  async updateService(id, updatedData) {
    const patch = this.#validateUpdateData(updatedData);
    const services = await this.#readServices();
    const numericId = Number(id);

    const index = services.findIndex((item) => item.id === numericId);
    if (index === -1) {
      return null;
    }

    const current = services[index];
    const updatedService = {
      ...current,
      ...patch,
      id: current.id,
    };

    services[index] = updatedService;
    await this.#writeServices(services);
    return updatedService;
  }

  async deleteService(id) {
    const services = await this.#readServices();
    const numericId = Number(id);

    const index = services.findIndex((item) => item.id === numericId);
    if (index === -1) {
      return null;
    }

    const [deleted] = services.splice(index, 1);
    await this.#writeServices(services);
    return deleted;
  }
}
