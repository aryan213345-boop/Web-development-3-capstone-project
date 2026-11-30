import express from "express";
import {
  getMovies,
  getMovie,
  createMovie,
  updateMovie,
  deleteMovie
} from "../controllers/movieController.js";
import { protect, allowRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getMovies);
router.get("/:id", getMovie);
router.post("/", protect, allowRoles("superAdmin"), createMovie);
router.put("/:id", protect, allowRoles("superAdmin"), updateMovie);
router.delete("/:id", protect, allowRoles("superAdmin"), deleteMovie);

export default router;
