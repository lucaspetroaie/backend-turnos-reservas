import express from "express";
import servicesRouter from "./routes/services.router.js";
import bookingsRouter from "./routes/bookings.router.js";

const app = express();

app.use(express.json());

app.use("/api/services", servicesRouter);
app.use("/api/bookings", bookingsRouter);

app.use((req, res) => {
  return res.status(404).json({
    status: "error",
    error: "Ruta no encontrada."
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  return res.status(500).json({
    status: "error",
    error: "Error interno del servidor."
  });
});

export default app;
