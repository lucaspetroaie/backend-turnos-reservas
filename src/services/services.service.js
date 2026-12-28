export default class ServicesService {
  constructor(servicesRepository) {
    this.servicesRepository = servicesRepository;
  }

  async getServices(options = {}) {
    const {
      category,
      available,
      page = 1,
      limit = 10,
      sortBy = "price",
      order = "asc"
    } = options;

    const filter = {};
    if (category !== undefined && String(category).trim() !== "") {
      const escaped = String(category).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.category = new RegExp(`^${escaped}$`, "i");
    }
    if (available !== undefined) {
      filter.available = available === true || available === "true";
    }

    const validSortFields = new Set(["price", "duration"]);
    const sortField = validSortFields.has(sortBy) ? sortBy : "price";
    const sortDirection = order === "desc" ? -1 : 1;
    const sort = { [sortField]: sortDirection };

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
    const skip = (safePage - 1) * safeLimit;

    const { items, total } = await this.servicesRepository.findPaginated({
      filter,
      sort,
      skip,
      limit: safeLimit
    });

    const totalPages = total === 0 ? 0 : Math.ceil(total / safeLimit);

    return {
      items,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages,
      hasPrevPage: safePage > 1 && totalPages > 0,
      hasNextPage: safePage < totalPages
    };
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
    delete patch._id;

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
