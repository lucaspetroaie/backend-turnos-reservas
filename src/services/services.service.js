export default class ServicesService {
  constructor(servicesRepository) {
    this.servicesRepository = servicesRepository;
  }

  async getServices({ category, available } = {}) {
    let services = await this.servicesRepository.getAll();

    if (category !== undefined) {
      const normalized = String(category).trim().toLowerCase();
      services = services.filter(
        (service) => String(service.category).toLowerCase() === normalized
      );
    }

    if (available !== undefined) {
      const isAvailable = Boolean(available);
      services = services.filter(
        (service) => Boolean(service.available) === isAvailable
      );
    }

    return services;
  }

  async getServiceById(id) {
    return this.servicesRepository.getById(id);
  }

  async createService(data) {
    const payload = {
      name: data.name.trim(),
      description: data.description.trim(),
      duration: data.duration,
      price: data.price,
      category: data.category.trim(),
      available: data.available === undefined ? true : Boolean(data.available)
    };
    return this.servicesRepository.create(payload);
  }

  async updateService(id, data) {
    const patch = { ...data };
    delete patch.id;

    if (typeof patch.name === "string") patch.name = patch.name.trim();
    if (typeof patch.description === "string") patch.description = patch.description.trim();
    if (typeof patch.category === "string") patch.category = patch.category.trim();
    if (patch.available !== undefined) patch.available = Boolean(patch.available);

    return this.servicesRepository.update(id, patch);
  }

  async deleteService(id) {
    return this.servicesRepository.delete(id);
  }
}
