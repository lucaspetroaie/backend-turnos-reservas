import mongoose from "mongoose";
import { envConfig } from "./env.config.js";

export const connectDatabase = async () => {
  if (!envConfig.mongoUri) {
    throw new Error("Falta configurar la variable de entorno MONGO_URI.");
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(envConfig.mongoUri);
};
