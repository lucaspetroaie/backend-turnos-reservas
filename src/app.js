import express from "express";
import { ServiceManager } from "./managers/ServiceManager.js";

const app = express();
const serviceManager = new ServiceManager();

app.use(express.json());

function parsePositiveIntId(rawId) {
  if (!/^\d+$/.test(rawId)) return null;
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function handleRouteError(error, res, next, fallbackMessage) {
  if (error?.statusCode === 400 || error?.name === "ValidationError") {
    return res.status(400).json({
      status: "error",
      message: error.message || fallbackMessage,
    });
  }
  return next(error);
}

// GET /api/services?category=...&available=true|false
app.get("/api/services", async (req, res, next) => {
  try {
    const { category, available } = req.query;
    let parsedAvailable;

    if (available !== undefined) {
      if (available === "true") parsedAvailable = true;
      else if (available === "false") parsedAvailable = false;
      else {
        return res.status(400).json({
          status: "error",
          message: "El parámetro 'available' debe ser 'true' o 'false'.",
        });
      }
    }

    let services = await serviceManager.getServices();

    if (category !== undefined) {
      const normalized = String(category).trim().toLowerCase();
      if (!normalized) {
        return res.status(400).json({
          status: "error",
          message: "El parámetro 'category' no puede estar vacío.",
        });
      }
      services = services.filter(
        (s) => String(s.category).toLowerCase() === normalized
      );
    }

    if (parsedAvailable !== undefined) {
      services = services.filter((s) => s.available === parsedAvailable);
    }

    return res.status(200).json({ status: "success", payload: services });
  } catch (error) {
    return next(error);
  }
});

// GET /api/services/:sid
app.get("/api/services/:sid", async (req, res, next) => {
  try {
    const sid = parsePositiveIntId(req.params.sid);
    if (!sid) {
      return res.status(400).json({
        status: "error",
        message: "Identificador de servicio inválido.",
      });
    }

    const service = await serviceManager.getServiceById(sid);
    if (!service) {
      return res.status(404).json({
        status: "error",
        message: "Servicio no encontrado",
      });
    }

    return res.status(200).json({ status: "success", payload: service });
  } catch (error) {
    return next(error);
  }
});

// POST /api/services
app.post("/api/services", async (req, res, next) => {
  try {
    const created = await serviceManager.addService(req.body);
    return res.status(201).json({
      status: "success",
      payload: created,
      message: "Servicio creado correctamente.",
    });
  } catch (error) {
    return handleRouteError(error, res, next, "Datos del servicio inválidos.");
  }
});

// PUT /api/services/:sid
app.put("/api/services/:sid", async (req, res, next) => {
  try {
    const sid = parsePositiveIntId(req.params.sid);
    if (!sid) {
      return res.status(400).json({
        status: "error",
        message: "Identificador de servicio inválido.",
      });
    }

    const updated = await serviceManager.updateService(sid, req.body);
    if (!updated) {
      return res.status(404).json({
        status: "error",
        message: "Servicio no encontrado",
      });
    }

    return res.status(200).json({
      status: "success",
      payload: updated,
      message: "Servicio actualizado correctamente.",
    });
  } catch (error) {
    return handleRouteError(
      error,
      res,
      next,
      "Datos de actualización inválidos."
    );
  }
});

// DELETE /api/services/:sid
app.delete("/api/services/:sid", async (req, res, next) => {
  try {
    const sid = parsePositiveIntId(req.params.sid);
    if (!sid) {
      return res.status(400).json({
        status: "error",
        message: "Identificador de servicio inválido.",
      });
    }

    const deleted = await serviceManager.deleteService(sid);
    if (!deleted) {
      return res.status(404).json({
        status: "error",
        message: "Servicio no encontrado",
      });
    }

    return res.status(200).json({
      status: "success",
      payload: deleted,
      message: "Servicio eliminado correctamente.",
    });
  } catch (error) {
    return next(error);
  }
});

// Middleware global 500
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({
    status: "error",
    message: "Error interno del servidor",
  });
});

export default app;
