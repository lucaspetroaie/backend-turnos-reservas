export default class BookingsService {
  constructor(bookingsRepository, servicesRepository) {
    this.bookingsRepository = bookingsRepository;
    this.servicesRepository = servicesRepository;
  }

  async createBooking(data) {
    const payload = {
      clientName: data.clientName.trim(),
      clientEmail: data.clientEmail.trim().toLowerCase(),
      date: data.date.trim(),
      time: data.time.trim(),
      status: "pending",
      services: []
    };
    return this.bookingsRepository.create(payload);
  }

  async getBookingById(id) {
    return this.bookingsRepository.getById(id);
  }

  async addServiceToBooking(bookingId, serviceId) {
    const normalizedBookingId = Number(bookingId);
    const normalizedServiceId = Number(serviceId);

    const service = await this.servicesRepository.getById(normalizedServiceId);
    if (!service) {
      return { status: "service_not_found" };
    }

    const booking = await this.bookingsRepository.getById(normalizedBookingId);
    if (!booking) {
      return { status: "booking_not_found" };
    }

    const currentServices = Array.isArray(booking.services)
      ? booking.services.map((item) => ({ ...item }))
      : [];

    const existing = currentServices.find(
      (item) => Number(item.service) === normalizedServiceId
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      currentServices.push({
        service: normalizedServiceId,
        quantity: 1
      });
    }

    const updatedBooking = await this.bookingsRepository.update(normalizedBookingId, {
      ...booking,
      services: currentServices
    });

    return { status: "ok", booking: updatedBooking };
  }
}
