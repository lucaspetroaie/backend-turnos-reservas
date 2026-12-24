import dotenv from "dotenv";

dotenv.config();

const REQUIRED_ENV_VARS = ["PORT", "NODE_ENV"];
const ALLOWED_ENVIRONMENTS = ["development", "test", "production"];

const missingVars = REQUIRED_ENV_VARS.filter(
  (key) => !process.env[key] || process.env[key].trim() === ""
);

if (missingVars.length > 0) {
  throw new Error(
    `[env.config] Faltan variables de entorno requeridas: ${missingVars.join(", ")}`
  );
}

const port = Number(process.env.PORT);
if (!Number.isInteger(port) || port <= 0) {
  throw new Error(
    `[env.config] PORT debe ser un numero entero positivo. Valor recibido: "${process.env.PORT}"`
  );
}

const nodeEnv = process.env.NODE_ENV.trim();
if (!ALLOWED_ENVIRONMENTS.includes(nodeEnv)) {
  throw new Error(
    `[env.config] NODE_ENV invalido ("${nodeEnv}"). Valores permitidos: ${ALLOWED_ENVIRONMENTS.join(", ")}`
  );
}

export const envConfig = Object.freeze({
  port,
  nodeEnv,
});
