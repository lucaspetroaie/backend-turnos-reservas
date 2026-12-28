import { Router } from "express";
import { validate } from "../middlewares/validate.middleware.js";
import {
  bookingIdParamSchema,
  bookingServiceParamsSchema,
  createBookingBodySchema
} from "../validators/bookings.validator.js";
import {
  createBooking,
  getBookingById,
  addServiceToBooking
} from "../controllers/bookings.controller.js";

const router = Router();

router.post("/", validate({ body: createBookingBodySchema }), createBooking);
router.get("/:bid", validate({ params: bookingIdParamSchema }), getBookingById);
router.post(
  "/:bid/services/:sid",
  validate({ params: bookingServiceParamsSchema }),
  addServiceToBooking
);

export default router;
