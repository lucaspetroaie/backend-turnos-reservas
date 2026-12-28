export default class ServicesRepository {
  constructor(dao) {
    this.dao = dao;
  }

  async getAll(filter = {}) {
    return this.dao.getAll(filter);
  }

  async findPaginated(queryOptions) {
    return this.dao.findPaginated(queryOptions);
  }

  async getById(id) {
    return this.dao.getById(id);
  }

  async create(data) {
    return this.dao.create(data);
  }

  async update(id, data) {
    return this.dao.update(id, data);
  }

  async delete(id) {
    return this.dao.delete(id);
  }
}
