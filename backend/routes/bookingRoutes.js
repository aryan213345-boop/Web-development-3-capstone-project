import express from "express";
import { createBooking, getMyBookings, cancelBooking } from "../controllers/bookingController.js";
import { protect, allowRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, allowRoles("user"), createBooking);
router.get("/mine", protect, allowRoles("user"), getMyBookings);
router.put("/:id/cancel", protect, allowRoles("user"), cancelBooking);

export default router;
