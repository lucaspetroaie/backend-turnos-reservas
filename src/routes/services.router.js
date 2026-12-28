import { Router } from "express";
import { validate } from "../middlewares/validate.middleware.js";
import {
  servicesQuerySchema,
  serviceIdParamSchema,
  createServiceBodySchema,
  updateServiceBodySchema
} from "../validators/services.validator.js";
import {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService
} from "../controllers/services.controller.js";

const router = Router();

router.get("/", validate({ query: servicesQuerySchema }), getServices);
router.get("/:sid", validate({ params: serviceIdParamSchema }), getServiceById);
router.post("/", validate({ body: createServiceBodySchema }), createService);
router.put(
  "/:sid",
  validate({ params: serviceIdParamSchema, body: updateServiceBodySchema }),
  updateService
);
router.delete("/:sid", validate({ params: serviceIdParamSchema }), deleteService);

export default router;
