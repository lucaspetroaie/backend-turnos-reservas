import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const serviceIdParamSchema = z.object({
  sid: z.string().regex(objectIdRegex, "El ID del servicio no es un ObjectId valido.")
});

export const servicesQuerySchema = z.object({
  category: z.string().trim().min(1).optional(),
  available: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sortBy: z.enum(["price", "duration"]).default("price"),
  order: z.enum(["asc", "desc"]).default("asc")
});

export const createServiceBodySchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio."),
  description: z.string().trim().min(1, "La descripcion es obligatoria."),
  duration: z.number().finite().positive("La duracion debe ser mayor que 0."),
  price: z.number().finite().min(0, "El precio no puede ser negativo."),
  category: z.string().trim().min(1, "La categoria es obligatoria."),
  available: z.boolean().optional().default(true)
});

export const updateServiceBodySchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    description: z.string().trim().min(1).optional(),
    duration: z.number().finite().positive().optional(),
    price: z.number().finite().min(0).optional(),
    category: z.string().trim().min(1).optional(),
    available: z.boolean().optional()
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Debes enviar al menos un campo valido para actualizar."
  });
