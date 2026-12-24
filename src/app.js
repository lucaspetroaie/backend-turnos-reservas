import { envConfig } from "./config/env.config.js";
import { ServiceManager } from "./managers/ServiceManager.js";

export const appContext = {
  env: envConfig,
  serviceManager: new ServiceManager(),
};
