import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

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
  date: z.string().trim().min(1, "La fecha es obligatoria."),
  time: z.string().trim().min(1, "La hora es obligatoria.")
});
