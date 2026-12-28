import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { ServiceManager } from "./ServiceManager.js";

const DEFAULT_DATA_PATH = fileURLToPath(
  new URL("../data/bookings.json", import.meta.url)
);

export default class BookingManager {
  constructor({ path = DEFAULT_DATA_PATH, serviceManager = new ServiceManager() } = {}) {
    this.path = path;
    this.serviceManager = serviceManager;
  }

  async #readBookings() {
    try {
      const content = await fs.readFile(this.path, "utf-8");
      const parsed = JSON.parse(content);

      if (!Array.isArray(parsed)) {
        throw new Error("El archivo bookings.json no contiene un arreglo válido.");
      }

      return parsed;
    } catch (error) {
      if (error.code === "ENOENT") {
        return [];
      }
      throw error;
    }
  }

  async #writeBookings(bookings) {
    await fs.writeFile(this.path, `${JSON.stringify(bookings, null, 2)}\n`, "utf-8");
  }

  async createBooking(bookingData) {
    const bookings = await this.#readBookings();
    const maxId = bookings.reduce(
      (max, booking) => (typeof booking.id === "number" && booking.id > max ? booking.id : max),
      0
    );

    const newBooking = {
      id: maxId + 1,
      clientName: bookingData.clientName,
      clientEmail: bookingData.clientEmail,
      date: bookingData.date,
      time: bookingData.time,
      status: "pending",
      services: []
    };

    bookings.push(newBooking);
    await this.#writeBookings(bookings);
    return newBooking;
  }

  async getBookingById(id) {
    const bookings = await this.#readBookings();
    return bookings.find((booking) => booking.id === Number(id)) ?? null;
  }

  async addServiceToBooking(bookingId, serviceId) {
    const normalizedBookingId = Number(bookingId);
    const normalizedServiceId = Number(serviceId);

    const service = await this.serviceManager.getServiceById(normalizedServiceId);
    if (!service) {
      return { status: "service_not_found" };
    }

    const bookings = await this.#readBookings();
    const bookingIndex = bookings.findIndex((booking) => booking.id === normalizedBookingId);

    if (bookingIndex === -1) {
      return { status: "booking_not_found" };
    }

    const booking = bookings[bookingIndex];
    if (!Array.isArray(booking.services)) {
      booking.services = [];
    }

    const existingItem = booking.services.find(
      (item) => item.service === normalizedServiceId
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      booking.services.push({
        service: normalizedServiceId,
        quantity: 1
      });
    }

    await this.#writeBookings(bookings);
    return { status: "ok", booking };
  }
}

