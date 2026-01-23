import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { getMyWishlist, addToWishlist, removeFromWishlist } from "../controllers/wishlist.controller.js";

const router = express.Router();

router.get("/", authenticate, getMyWishlist);
router.post("/add", authenticate, addToWishlist);
router.post("/remove", authenticate, removeFromWishlist);

export default router;
