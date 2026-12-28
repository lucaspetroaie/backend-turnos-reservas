import { ServiceModel } from "./models/service.model.js";

export default class ServicesDAO {
  async getAll(filter = {}) {
    return ServiceModel.find(filter).lean();
  }

  async findPaginated({ filter = {}, sort = { price: 1 }, skip = 0, limit = 10 } = {}) {
    const [items, total] = await Promise.all([
      ServiceModel.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      ServiceModel.countDocuments(filter)
    ]);
    return { items, total };
  }

  async getById(id) {
    return ServiceModel.findById(id).lean();
  }

  async create(data) {
    const doc = await ServiceModel.create(data);
    return doc.toObject();
  }

  async update(id, data) {
    return ServiceModel.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true
    }).lean();
  }

  async delete(id) {
    return ServiceModel.findByIdAndDelete(id).lean();
  }
}
