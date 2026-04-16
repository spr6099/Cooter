import express from "express";
import {
  createEvent,
  deleteEvent,
  deleteEventImage,
  deleteImagesByCategory,
  fetchEvent,
  fetchSingleEvent,
  getAllEventImages,
  updateEvent,
  updateEventStatus,
} from "../controller/eventController.js";
import { upload } from "../middlewares/multer.js";
import { verifyToken } from "../middlewares/verifyToken.js";

const router = express.Router();

router.post("/", verifyToken, upload.array("images", 10), createEvent);
router.get("/", verifyToken, fetchEvent);

// ✅ PUT
router.delete("/deleteImagebycategory", verifyToken, deleteImagesByCategory);
router.put("/:id/update", verifyToken, upload.array("images"), updateEvent);
router.patch("/:id/status", verifyToken, updateEventStatus);

router.delete("/:id/delete", verifyToken, deleteEvent);

// ✅ STATIC ROUTES FIRST
router.get("/images", verifyToken, getAllEventImages);
router.delete("/image", verifyToken, deleteEventImage);

// ✅ DYNAMIC ROUTE LAST
router.get("/:id", verifyToken, fetchSingleEvent);

export default router;
