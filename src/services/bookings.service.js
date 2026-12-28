import mongoose from "mongoose";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const normalizeServiceId = (value) => {
  if (!value) return null;
  if (typeof value === "object") {
    return value._id ? String(value._id) : null;
  }
  return String(value);
};

export class BookingsService {
  constructor(bookingsRepository, servicesRepository) {
    this.bookingsRepository = bookingsRepository;
    this.servicesRepository = servicesRepository;
  }

  async getAllBookings() {
    return this.bookingsRepository.getAll();
  }

  async getBookingById(bookingId) {
    if (!isValidObjectId(bookingId)) {
      const error = new Error("El ID de la reserva no es un ObjectId válido.");
      error.statusCode = 400;
      throw error;
    }

    const booking = await this.bookingsRepository.getById(bookingId);
    if (!booking) {
      const error = new Error("Reserva no encontrada.");
      error.statusCode = 404;
      throw error;
    }

    return booking;
  }

  async createBooking(bookingData) {
    return this.bookingsRepository.create(bookingData);
  }

  async updateBooking(bookingId, bookingData) {
    await this.getBookingById(bookingId);
    return this.bookingsRepository.update(bookingId, bookingData);
  }

  async deleteBooking(bookingId) {
    await this.getBookingById(bookingId);
    return this.bookingsRepository.delete(bookingId);
  }

  async addServiceToBooking(bookingId, serviceId) {
    if (!isValidObjectId(bookingId) || !isValidObjectId(serviceId)) {
      const error = new Error("Los IDs de reserva (bid) y servicio (sid) deben ser ObjectId válidos.");
      error.statusCode = 400;
      throw error;
    }

    const booking = await this.bookingsRepository.getById(bookingId);
    if (!booking) {
      const error = new Error("Reserva no encontrada.");
      error.statusCode = 404;
      throw error;
    }

    const service = await this.servicesRepository.getById(serviceId);
    if (!service) {
      const error = new Error("Servicio no encontrado.");
      error.statusCode = 404;
      throw error;
    }

    const targetServiceId = String(service._id ?? serviceId);
    const servicesList = (Array.isArray(booking.services) ? booking.services : [])
      .map((item) => {
        const sid = normalizeServiceId(item?.service);
        if (!sid || !isValidObjectId(sid)) return null;
        return {
          service: sid,
          quantity: Math.max(1, Number(item?.quantity) || 1),
        };
      })
      .filter(Boolean);

    const existingItem = servicesList.find((item) => item.service === targetServiceId);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      servicesList.push({
        service: targetServiceId,
        quantity: 1,
      });
    }

    return this.bookingsRepository.update(bookingId, { services: servicesList });
  }

  async removeServiceFromBooking(bookingId, serviceId) {
    if (!isValidObjectId(bookingId) || !isValidObjectId(serviceId)) {
      const error = new Error("Los IDs de reserva (bid) y servicio (sid) deben ser ObjectId válidos.");
      error.statusCode = 400;
      throw error;
    }

    const booking = await this.bookingsRepository.getById(bookingId);
    if (!booking) {
      const error = new Error("Reserva no encontrada.");
      error.statusCode = 404;
      throw error;
    }

    const targetServiceId = String(service._id ?? serviceId);
    const filteredServices = (Array.isArray(booking.services) ? booking.services : [])
      .map((item) => {
        const sid = normalizeServiceId(item?.service);
        if (!sid || !isValidObjectId(sid)) return null;
        return {
          service: sid,
          quantity: Math.max(1, Number(item?.quantity) || 1),
        };
      })
      .filter((item) => item && item.service !== targetServiceId);

    return this.bookingsRepository.update(bookingId, { services: filteredServices });
  }
}

export default BookingsService;