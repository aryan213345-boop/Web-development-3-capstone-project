import express from "express";
import { getCollectionReport } from "../controllers/reportController.js";
import { protect, allowRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/collection", protect, allowRoles("theatreAdmin", "superAdmin"), getCollectionReport);

export default router;
