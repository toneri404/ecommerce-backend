import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { createReview, getReviewsByProduct, deleteReview } from "../controllers/review.controller.js";

const router = express.Router();

// public
router.get("/product/:productId", getReviewsByProduct);

// auth
router.post("/", authenticate, createReview);
router.delete("/:id", authenticate, deleteReview);

export default router;
