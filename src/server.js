import http from "node:http";
import { Server } from "socket.io";
import app from "./app.js";
import { envConfig } from "./config/env.config.js";
import { connectDatabase } from "./config/database.config.js";

const startServer = async () => {
  try {
    await connectDatabase();
    console.log("Conectado a MongoDB Atlas correctamente.");

    const httpServer = http.createServer(app);
    const io = new Server(httpServer);
    app.set("io", io);

    io.on("connection", (socket) => {
      console.log(`Cliente Socket.io conectado: ${socket.id}`);
    });

    httpServer.listen(envConfig.port, () => {
      console.log(`Servidor corriendo en http://localhost:${envConfig.port} (${envConfig.nodeEnv})`);
    });
  } catch (error) {
    console.error("Error al conectar con MongoDB Atlas:", error.message);
    process.exit(1);
  }
};

startServer();
