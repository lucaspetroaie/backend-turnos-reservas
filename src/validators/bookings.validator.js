import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const bookingIdParamSchema = z.object({
  bid: z.string().regex(objectIdRegex, "El ID de la reserva no es un ObjectId valido.")
});

export const bookingServiceParamsSchema = z.object({
  bid: z.string().regex(objectIdRegex, "El ID de la reserva no es un ObjectId valido."),
  sid: z.string().regex(objectIdRegex, "El ID del servicio no es un ObjectId valido.")
});

export const createBookingBodySchema = z.object({
  clientName: z.string().trim().min(1, "El nombre del cliente es obligatorio."),
  clientEmail: z.string().trim().email("El correo electronico no es valido."),
  date: z.string().trim().regex(dateRegex, "La fecha debe tener formato YYYY-MM-DD."),
  time: z.string().trim().regex(timeRegex, "La hora debe tener formato HH:mm.")
});
