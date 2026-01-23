import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { createAddress, getMyAddresses, deleteAddress } from "../controllers/address.controller.js";

const router = express.Router();

router.get("/", authenticate, getMyAddresses);
router.post("/", authenticate, createAddress);
router.delete("/:id", authenticate, deleteAddress);

export default router;
