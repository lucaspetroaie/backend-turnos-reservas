import app from "./app.js";
import { envConfig } from "./config/env.config.js";
import { connectDatabase } from "./config/database.config.js";

const startServer = async () => {
  try {
    await connectDatabase();
    console.log("Conectado a MongoDB Atlas correctamente.");

    app.listen(envConfig.port, () => {
      console.log(`Servidor corriendo en http://localhost:${envConfig.port} (${envConfig.nodeEnv})`);
    });
  } catch (error) {
    console.error("Error al conectar con MongoDB Atlas:", error.message);
    process.exit(1);
  }
};

startServer();
