import ServicesDAO from "../dao/services.dao.js";
import ServicesRepository from "../repositories/services.repository.js";
import ServicesService from "../services/services.service.js";

const servicesDAO = new ServicesDAO();
const servicesRepository = new ServicesRepository(servicesDAO);
const servicesService = new ServicesService(servicesRepository);

const parsePositiveId = (value) => {
  if (!/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

export const getServices = async (req, res, next) => {
  try {
    const { category, available } = req.query;
    const filters = {};

    if (category !== undefined) {
      filters.category = category;
    }

    if (available !== undefined) {
      if (available !== "true" && available !== "false") {
        return res.status(400).json({
          status: "error",
          error: "El query param 'available' debe ser 'true' o 'false'."
        });
      }
      filters.available = available === "true";
    }

    const services = await servicesService.getServices(filters);
    return res.status(200).json({ status: "success", payload: services });
  } catch (error) {
    return next(error);
  }
};

export const getServiceById = async (req, res, next) => {
  try {
    const sid = parsePositiveId(req.params.sid);
    if (!sid) {
      return res.status(400).json({
        status: "error",
        error: "El ID del servicio debe ser un número entero positivo."
      });
    }

    const service = await servicesService.getServiceById(sid);
    if (!service) {
      return res.status(404).json({
        status: "error",
        error: `Servicio con ID ${sid} no encontrado.`
      });
    }

    return res.status(200).json({ status: "success", payload: service });
  } catch (error) {
    return next(error);
  }
};

export const createService = async (req, res, next) => {
  try {
    const { name, description, duration, price, category, available } = req.body ?? {};

    if (
      typeof name !== "string" || !name.trim() ||
      typeof description !== "string" || !description.trim() ||
      typeof category !== "string" || !category.trim() ||
      typeof duration !== "number" || Number.isNaN(duration) || duration <= 0 ||
      typeof price !== "number" || Number.isNaN(price) || price < 0
    ) {
      return res.status(400).json({
        status: "error",
        error: "Datos de servicio inválidos. Revisá name, description, category, duration y price."
      });
    }

    const created = await servicesService.createService({
      name,
      description,
      duration,
      price,
      category,
      available
    });

    return res.status(201).json({
      status: "success",
      payload: created,
      message: "Servicio creado correctamente."
    });
  } catch (error) {
    return next(error);
  }
};

export const updateService = async (req, res, next) => {
  try {
    const sid = parsePositiveId(req.params.sid);
    if (!sid) {
      return res.status(400).json({
        status: "error",
        error: "El ID del servicio debe ser un número entero positivo."
      });
    }

    const body = { ...(req.body ?? {}) };
    delete body.id;

    if (Object.keys(body).length === 0) {
      return res.status(400).json({
        status: "error",
        error: "Debés enviar al menos un campo válido para actualizar."
      });
    }

    if (body.duration !== undefined && (typeof body.duration !== "number" || body.duration <= 0)) {
      return res.status(400).json({
        status: "error",
        error: "La duración debe ser un número positivo."
      });
    }

    if (body.price !== undefined && (typeof body.price !== "number" || body.price < 0)) {
      return res.status(400).json({
        status: "error",
        error: "El precio debe ser un número mayor o igual a 0."
      });
    }

    const updated = await servicesService.updateService(sid, body);
    if (!updated) {
      return res.status(404).json({
        status: "error",
        error: `Servicio con ID ${sid} no encontrado.`
      });
    }

    return res.status(200).json({
      status: "success",
      payload: updated,
      message: "Servicio actualizado correctamente."
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteService = async (req, res, next) => {
  try {
    const sid = parsePositiveId(req.params.sid);
    if (!sid) {
      return res.status(400).json({
        status: "error",
        error: "El ID del servicio debe ser un número entero positivo."
      });
    }

    const deleted = await servicesService.deleteService(sid);
    if (!deleted) {
      return res.status(404).json({
        status: "error",
        error: `Servicio con ID ${sid} no encontrado.`
      });
    }

    return res.status(200).json({
      status: "success",
      payload: deleted,
      message: "Servicio eliminado correctamente."
    });
  } catch (error) {
    return next(error);
  }
};
