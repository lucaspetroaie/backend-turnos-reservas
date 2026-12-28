import BookingsDAO from "../dao/bookings.dao.js";
import ServicesDAO from "../dao/services.dao.js";
import BookingsRepository from "../repositories/bookings.repository.js";
import ServicesRepository from "../repositories/services.repository.js";
import BookingsService from "../services/bookings.service.js";

const bookingsDAO = new BookingsDAO();
const servicesDAO = new ServicesDAO();

const bookingsRepository = new BookingsRepository(bookingsDAO);
const servicesRepository = new ServicesRepository(servicesDAO);

const bookingsService = new BookingsService(bookingsRepository, servicesRepository);

const parsePositiveId = (value) => {
  if (!/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const isValidEmail = (email) =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const createBooking = async (req, res, next) => {
  try {
    const { clientName, clientEmail, date, time } = req.body ?? {};

    if (
      typeof clientName !== "string" || !clientName.trim() ||
      !isValidEmail(clientEmail) ||
      typeof date !== "string" || !date.trim() ||
      typeof time !== "string" || !time.trim()
    ) {
      return res.status(400).json({
        status: "error",
        error: "Datos de reserva inválidos. Revisá clientName, clientEmail, date y time."
      });
    }

    const booking = await bookingsService.createBooking({
      clientName,
      clientEmail,
      date,
      time
    });

    return res.status(201).json({
      status: "success",
      payload: booking,
      message: "Reserva creada correctamente."
    });
  } catch (error) {
    return next(error);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const bid = parsePositiveId(req.params.bid);
    if (!bid) {
      return res.status(400).json({
        status: "error",
        error: "El ID de la reserva debe ser un número entero positivo."
      });
    }

    const booking = await bookingsService.getBookingById(bid);
    if (!booking) {
      return res.status(404).json({
        status: "error",
        error: `Reserva con ID ${bid} no encontrada.`
      });
    }

    return res.status(200).json({ status: "success", payload: booking });
  } catch (error) {
    return next(error);
  }
};

export const addServiceToBooking = async (req, res, next) => {
  try {
    const bid = parsePositiveId(req.params.bid);
    const sid = parsePositiveId(req.params.sid);

    if (!bid || !sid) {
      return res.status(400).json({
        status: "error",
        error: "Los IDs de reserva (bid) y servicio (sid) deben ser números enteros positivos."
      });
    }

    const result = await bookingsService.addServiceToBooking(bid, sid);

    if (result.status === "service_not_found") {
      return res.status(404).json({
        status: "error",
        error: `Servicio con ID ${sid} no encontrado.`
      });
    }

    if (result.status === "booking_not_found") {
      return res.status(404).json({
        status: "error",
        error: `Reserva con ID ${bid} no encontrada.`
      });
    }

    return res.status(200).json({
      status: "success",
      payload: result.booking,
      message: "Servicio asociado a la reserva correctamente."
    });
  } catch (error) {
    return next(error);
  }
};
