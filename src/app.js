import express from "express";
import { ServiceManager } from "./managers/ServiceManager.js";

const app = express();

// Instancia compartida en memoria para todas las peticiones
const serviceManager = new ServiceManager();

app.use(express.json());

function parsePositiveIntId(rawId) {
  if (!/^\d+$/.test(rawId)) return null;
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// GET /api/services?category=...&available=true|false
app.get("/api/services", (req, res, next) => {
  try {
    const { category, available } = req.query;
    let parsedAvailable;

    if (available !== undefined) {
      if (available === "true") {
        parsedAvailable = true;
      } else if (available === "false") {
        parsedAvailable = false;
      } else {
        return res.status(400).json({
          status: "error",
          message: "El parámetro 'available' debe ser 'true' o 'false'.",
        });
      }
    }

    let services = serviceManager.getServices();

    if (category !== undefined) {
      const normalizedCategory = String(category).trim().toLowerCase();
      if (!normalizedCategory) {
        return res.status(400).json({
          status: "error",
          message: "El parámetro 'category' no puede estar vacío.",
        });
      }
      services = services.filter(
        (service) => String(service.category).toLowerCase() === normalizedCategory
      );
    }

    if (parsedAvailable !== undefined) {
      services = services.filter((service) => service.available === parsedAvailable);
    }

    return res.status(200).json({
      status: "success",
      payload: services,
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/services/:sid
app.get("/api/services/:sid", (req, res, next) => {
  try {
    const sid = parsePositiveIntId(req.params.sid);
    if (!sid) {
      return res.status(400).json({
        status: "error",
        message: "Identificador de servicio inválido.",
      });
    }

    const service = serviceManager.getServiceById(sid);
    if (!service) {
      return res.status(404).json({
        status: "error",
        message: "Servicio no encontrado",
      });
    }

    return res.status(200).json({
      status: "success",
      payload: service,
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/services
app.post("/api/services", (req, res, next) => {
  try {
    const created = serviceManager.addService(req.body);
    return res.status(201).json({
      status: "success",
      payload: created,
      message: "Servicio creado correctamente.",
    });
  } catch (error) {
    return res.status(400).json({
      status: "error",
      message: error.message || "Datos del servicio inválidos.",
    });
  }
});

// PUT /api/services/:sid
app.put("/api/services/:sid", (req, res, next) => {
  try {
    const sid = parsePositiveIntId(req.params.sid);
    if (!sid) {
      return res.status(400).json({
        status: "error",
        message: "Identificador de servicio inválido.",
      });
    }

    const existing = serviceManager.getServiceById(sid);
    if (!existing) {
      return res.status(404).json({
        status: "error",
        message: "Servicio no encontrado",
      });
    }

    const body = req.body ?? {};
    if ("id" in body) {
      return res.status(400).json({
        status: "error",
        message: "No se puede modificar el identificador 'id' del servicio.",
      });
    }

    const updated = serviceManager.updateService(sid, body);
    return res.status(200).json({
      status: "success",
      payload: updated,
      message: "Servicio actualizado correctamente.",
    });
  } catch (error) {
    return res.status(400).json({
      status: "error",
      message: error.message || "Datos de actualización inválidos.",
    });
  }
});

// DELETE /api/services/:sid
app.delete("/api/services/:sid", (req, res, next) => {
  try {
    const sid = parsePositiveIntId(req.params.sid);
    if (!sid) {
      return res.status(400).json({
        status: "error",
        message: "Identificador de servicio inválido.",
      });
    }

    const deleted = serviceManager.deleteService(sid);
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

// Middleware 500
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({
    status: "error",
    message: "Error interno del servidor",
  });
});

export default app;