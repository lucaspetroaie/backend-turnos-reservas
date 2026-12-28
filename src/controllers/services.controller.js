import mongoose from "mongoose";
import ServicesDAO from "../dao/services.dao.js";
import ServicesRepository from "../repositories/services.repository.js";
import ServicesService from "../services/services.service.js";

const servicesDAO = new ServicesDAO();
const servicesRepository = new ServicesRepository(servicesDAO);
const servicesService = new ServicesService(servicesRepository);

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const handleMongooseError = (error, res, next) => {
  if (error?.name === "CastError" || error?.name === "ValidationError") {
    return res.status(400).json({ status: "error", error: error.message });
  }
  return next(error);
};

const emitServicesUpdated = (req, action, serviceId) => {
  const io = req.app.get("io");
  if (io) {
    io.emit("servicesUpdated", { action, serviceId });
  }
};

export const getServices = async (req, res, next) => {
  try {
    const { category, available } = req.query;
    const filters = {};
    if (category !== undefined) filters.category = category;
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
    return handleMongooseError(error, res, next);
  }
};

export const getServiceById = async (req, res, next) => {
  try {
    const { sid } = req.params;
    if (!isValidObjectId(sid)) {
      return res.status(400).json({
        status: "error",
        error: "El ID del servicio no es un ObjectId valido."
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
    return handleMongooseError(error, res, next);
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
        error: "Datos de servicio invalidos."
      });
    }
    const created = await servicesService.createService({
      name, description, duration, price, category, available
    });
    emitServicesUpdated(req, "created", created._id);
    return res.status(201).json({
      status: "success",
      payload: created,
      message: "Servicio creado correctamente."
    });
  } catch (error) {
    return handleMongooseError(error, res, next);
  }
};

export const updateService = async (req, res, next) => {
  try {
    const { sid } = req.params;
    if (!isValidObjectId(sid)) {
      return res.status(400).json({
        status: "error",
        error: "El ID del servicio no es un ObjectId valido."
      });
    }
    const body = { ...(req.body ?? {}) };
    delete body._id;
    delete body.id;
    if (Object.keys(body).length === 0) {
      return res.status(400).json({
        status: "error",
        error: "Debes enviar al menos un campo valido para actualizar."
      });
    }
    const updated = await servicesService.updateService(sid, body);
    if (!updated) {
      return res.status(404).json({
        status: "error",
        error: `Servicio con ID ${sid} no encontrado.`
      });
    }
    emitServicesUpdated(req, "updated", updated._id);
    return res.status(200).json({
      status: "success",
      payload: updated,
      message: "Servicio actualizado correctamente."
    });
  } catch (error) {
    return handleMongooseError(error, res, next);
  }
};

export const deleteService = async (req, res, next) => {
  try {
    const { sid } = req.params;
    if (!isValidObjectId(sid)) {
      return res.status(400).json({
        status: "error",
        error: "El ID del servicio no es un ObjectId valido."
      });
    }
    const deleted = await servicesService.deleteService(sid);
    if (!deleted) {
      return res.status(404).json({
        status: "error",
        error: `Servicio con ID ${sid} no encontrado.`
      });
    }
    emitServicesUpdated(req, "deleted", deleted._id);
    return res.status(200).json({
      status: "success",
      payload: deleted,
      message: "Servicio eliminado correctamente."
    });
  } catch (error) {
    return handleMongooseError(error, res, next);
  }
};
