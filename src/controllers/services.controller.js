import ServicesDAO from "../dao/services.dao.js";
import ServicesRepository from "../repositories/services.repository.js";
import ServicesService from "../services/services.service.js";

const servicesDAO = new ServicesDAO();
const servicesRepository = new ServicesRepository(servicesDAO);
const servicesService = new ServicesService(servicesRepository);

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
    const result = await servicesService.getServices(req.validatedQuery ?? req.query);
    return res.status(200).json({
      status: "success",
      payload: result.items,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage
    });
  } catch (error) {
    return handleMongooseError(error, res, next);
  }
};

export const getServiceById = async (req, res, next) => {
  try {
    const { sid } = req.params;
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
    const created = await servicesService.createService(req.body);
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
    const updated = await servicesService.updateService(sid, req.body);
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


