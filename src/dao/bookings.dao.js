import { BookingModel } from "./models/booking.model.js";

export default class BookingsDAO {
  async create(data) {
    const doc = await BookingModel.create(data);
    return doc.toObject();
  }

  async getById(id) {
    return BookingModel.findById(id).lean();
  }

  async update(id, data) {
    return BookingModel.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true
    }).lean();
  }
}
