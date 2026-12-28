import BookingManager from "../managers/BookingManager.js";

const bookingManager = new BookingManager();

const parsePositiveId = (value) => {
  if (!/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const isValidEmail = (email) =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const createBookingController = async (req, res, next) => {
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

    const booking = await bookingManager.createBooking({
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim().toLowerCase(),
      date: date.trim(),
      time: time.trim()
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

export const getBookingByIdController = async (req, res, next) => {
  try {
    const bid = parsePositiveId(req.params.bid);
    if (!bid) {
      return res.status(400).json({
        status: "error",
        error: "El ID de la reserva debe ser un número entero positivo."
      });
    }

    const booking = await bookingManager.getBookingById(bid);
    if (!booking) {
      return res.status(404).json({
        status: "error",
        error: `Reserva con ID ${bid} no encontrada.`
      });
    }

    return res.status(200).json({
      status: "success",
      payload: booking
    });
  } catch (error) {
    return next(error);
  }
};

export const addServiceToBookingController = async (req, res, next) => {
  try {
    const bid = parsePositiveId(req.params.bid);
    const sid = parsePositiveId(req.params.sid);

    if (!bid || !sid) {
      return res.status(400).json({
        status: "error",
        error: "Los IDs de reserva (bid) y servicio (sid) deben ser números enteros positivos."
      });
    }

    const result = await bookingManager.addServiceToBooking(bid, sid);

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
