import express from "express";
import {
  getShows,
  getMyShows,
  getShow,
  createShow,
  updateShow,
  deleteShow
} from "../controllers/showController.js";
import { protect, allowRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getShows);
router.get("/mine", protect, allowRoles("theatreAdmin", "superAdmin"), getMyShows);
router.get("/:id", getShow);
router.post("/", protect, allowRoles("theatreAdmin"), createShow);
router.put("/:id", protect, allowRoles("theatreAdmin", "superAdmin"), updateShow);
router.delete("/:id", protect, allowRoles("theatreAdmin", "superAdmin"), deleteShow);

export default router;
