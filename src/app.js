import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { engine } from "express-handlebars";
import servicesRouter from "./routes/services.router.js";
import bookingsRouter from "./routes/bookings.router.js";
import viewsRouter from "./routes/views.router.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.engine(
  "handlebars",
  engine({
    layoutsDir: path.join(__dirname, "views/layouts"),
    defaultLayout: "main",
    runtimeOptions: {
      allowProtoPropertiesByDefault: true,
      allowProtoMethodsByDefault: true
    }
  })
);
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

app.use("/views", viewsRouter);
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
