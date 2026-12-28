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

const handleMongooseError = (error, res, next) => {
  if (error?.statusCode === 404) {
    return res.status(404).json({ status: "error", error: error.message });
  }
  if (error?.name === "CastError" || error?.name === "ValidationError") {
    return res.status(400).json({ status: "error", error: error.message });
  }
  return next(error);
};

export const createBooking = async (req, res, next) => {
  try {
    const { clientName, clientEmail, date, time } = req.body;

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
    return handleMongooseError(error, res, next);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const { bid } = req.params;

    const booking = await bookingsService.getBookingById(bid);
    if (!booking) {
      return res.status(404).json({
        status: "error",
        error: `Reserva con ID ${bid} no encontrada.`
      });
    }

    return res.status(200).json({ status: "success", payload: booking });
  } catch (error) {
    return handleMongooseError(error, res, next);
  }
};

export const addServiceToBooking = async (req, res, next) => {
  try {
    const { bid, sid } = req.params;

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
    return handleMongooseError(error, res, next);
  }
};
