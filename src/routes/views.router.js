import { Router } from "express";
import ViewsController from "../controllers/views.controller.js";

const router = Router();
const viewsController = new ViewsController();

router.get("/services", viewsController.renderServices);
router.get("/availability", viewsController.renderAvailability);

export default router;
